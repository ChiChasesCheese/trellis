"""Fan-out of N API calls: a reusable client, retries with backoff, a concurrency limit, partial results, cancellation."""
from __future__ import annotations

import asyncio
import random
import re
import time
from datetime import timezone
from email.utils import parsedate_to_datetime
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable, TypeVar

T = TypeVar("T")

# ------------------------------------------------------------------ Part 1: client and error classes


@dataclass
class Request:
    method: str
    path: str
    headers: dict[str, str] = field(default_factory=dict)


@dataclass
class Response:
    status: int
    body: str = ""
    headers: dict[str, str] = field(default_factory=dict)  # lower-case names


@dataclass(frozen=True)
class Timeouts:
    connect: float = 3.0
    read: float = 10.0
    total: float = 30.0


class ApiError(Exception):
    retryable = False

    def __init__(self, message: str, status: int | None = None, retry_after: float | None = None):
        super().__init__(message)
        self.status = status
        self.retry_after = retry_after


class ClientError(ApiError):  # 4xx except 429: the request is wrong, repeating it will not help
    pass


class RateLimited(ApiError):  # 429
    retryable = True


class ServerError(ApiError):  # 5xx
    retryable = True


class ApiTimeout(ApiError):
    retryable = True


class ConnectionFailed(ApiError):
    retryable = True


_DELTA = re.compile(r"[0-9]+", re.ASCII)
MAX_RETRY_AFTER = 10 ** 9  # seconds; anything above is junk


def parse_retry_after(value: str | None, now: float | None = None) -> float | None:
    """Seconds to wait from a Retry-After header, RFC 9110 forms only: delta-seconds (ASCII digits, nothing else:
    no sign, no decimals, no underscores, no exponent) or an HTTP-date (relative to `now`, epoch seconds; a date in
    the past gives 0.0). Anything else is None."""
    if value is None:
        return None
    v = value.strip()
    if _DELTA.fullmatch(v):
        secs = int(v)
        return float(secs) if secs <= MAX_RETRY_AFTER else None
    try:
        when = parsedate_to_datetime(v)
    except (TypeError, ValueError, IndexError):
        return None
    if when.tzinfo is None:
        return None
    now = time.time() if now is None else now
    return max(0.0, when.astimezone(timezone.utc).timestamp() - now)


def raise_for_status(resp: Response, now: float | None = None) -> Response:
    s = resp.status
    if s < 400:
        return resp
    headers = {k.lower(): v for k, v in resp.headers.items()}  # header names are case-insensitive
    ra = parse_retry_after(headers.get("retry-after"), now)
    if s == 429:
        raise RateLimited("HTTP 429", s, ra)
    if s >= 500:
        raise ServerError(f"HTTP {s}", s, ra)
    raise ClientError(f"HTTP {s}", s)


class ApiClient:
    """One client for the whole run: shared transport, credential from a provider, errors mapped to classes."""

    def __init__(self, transport: Any, auth: Callable[[], str], timeouts: Timeouts = Timeouts(),
                 clock: Callable[[], float] = time.time):
        self._transport = transport
        self._clock = clock
        self._auth = auth
        self.timeouts = timeouts
        self.closed = False

    async def __aenter__(self) -> "ApiClient":
        return self

    async def __aexit__(self, *exc: object) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        if not self.closed:
            self.closed = True
            await self._transport.aclose()

    async def get(self, path: str) -> Response:
        if self.closed:
            raise RuntimeError("client is closed")
        req = Request("GET", path, {"authorization": f"Bearer {self._auth()}"})  # read at call time: tokens rotate
        try:
            resp = await asyncio.wait_for(self._transport.send(req, self.timeouts), self.timeouts.total)
        except (asyncio.TimeoutError, TimeoutError):
            raise ApiTimeout(f"timeout calling {path}") from None
        except ConnectionError as e:
            raise ConnectionFailed(f"connection failed: {e}") from e
        return raise_for_status(resp, self._clock())


# ------------------------------------------------------------------ Part 2: retry


@dataclass(frozen=True)
class RetryPolicy:
    max_attempts: int = 4  # total tries, not retries
    base: float = 0.5
    cap: float = 8.0


def backoff_delay(attempt: int, policy: RetryPolicy, rng: random.Random, retry_after: float | None = None) -> float:
    """Seconds to wait after failed attempt number `attempt` (1-based): full jitter on min(cap, base * 2**(n-1)),
    but never less than what the server asked for."""
    ceiling = min(policy.cap, policy.base * 2 ** (attempt - 1))
    delay = rng.random() * ceiling
    return max(delay, retry_after) if retry_after is not None else delay


@dataclass
class Outcome:
    ok: bool
    value: Any = None
    error: BaseException | None = None
    attempts: int = 0
    outcome: str = "ok"  # "ok" | "non_retryable" | "gave_up" | "deadline"
    delays: list[float] = field(default_factory=list)  # the waits between attempts, for logs and tests


async def call_with_retry(
    attempt_fn: Callable[[], Awaitable[T]],
    policy: RetryPolicy = RetryPolicy(),
    *,
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    rng: random.Random | None = None,
    deadline: float | None = None,
    clock: Callable[[], float] = time.monotonic,
) -> Outcome:
    """`deadline` is an absolute time on `clock`. The first attempt always happens; after that no sleep and no new
    attempt may run past it: the last error comes back with outcome "deadline"."""
    rng = rng or random.Random()
    out = Outcome(ok=False)
    while True:
        out.attempts += 1
        try:
            out.value = await attempt_fn()
        except ApiError as e:
            out.error = e
            if not e.retryable:
                out.outcome = "non_retryable"
                return out
            if out.attempts >= policy.max_attempts:
                out.outcome = "gave_up"
                return out
            delay = backoff_delay(out.attempts, policy, rng, e.retry_after)
            if deadline is not None and clock() + delay >= deadline:
                out.outcome = "deadline"
                return out
            out.delays.append(delay)
            await sleep(delay)
            if deadline is not None and clock() >= deadline:  # the sleep itself ran long
                out.outcome = "deadline"
                return out
        except Exception as e:  # noqa: BLE001 - unknown failures are never retried, but never kill siblings either
            out.error = e
            out.outcome = "non_retryable"
            return out
        else:
            out.ok, out.error, out.outcome = True, None, "ok"
            return out


# ------------------------------------------------------------------ Part 3: fan out


@dataclass
class ItemResult:
    path: str
    ok: bool
    response: Response | None
    error: BaseException | None
    attempts: int
    outcome: str
    status: int | None  # last HTTP status seen, if any


async def fan_out(
    client: Any,
    paths: list[str],
    *,
    concurrency: int = 4,
    policy: RetryPolicy = RetryPolicy(),
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    rng: random.Random | None = None,
    deadline: float | None = None,
    clock: Callable[[], float] = time.monotonic,
) -> list[ItemResult]:
    """One ItemResult per path, in input order. Failures are data; only cancellation of the caller propagates."""
    if concurrency < 1:
        raise ValueError("concurrency must be >= 1")
    rng = rng or random.Random()
    sem = asyncio.Semaphore(concurrency)
    results: list[ItemResult | None] = [None] * len(paths)

    async def one(i: int, path: str) -> None:
        async def attempt() -> Response:
            async with sem:  # held for the call only: backing off must not block other items
                return await client.get(path)

        out = await call_with_retry(attempt, policy, sleep=sleep, rng=rng, deadline=deadline, clock=clock)
        status = getattr(out.error, "status", None) if not out.ok else out.value.status
        results[i] = ItemResult(path, out.ok, out.value if out.ok else None, out.error, out.attempts, out.outcome, status)

    async with asyncio.TaskGroup() as tg:  # leaving the block by cancellation cancels every child
        for i, p in enumerate(paths):
            tg.create_task(one(i, p))
    return [r for r in results if r is not None]


# ------------------------------------------------------------------ blocking code (Part 3)


def to_async(fn: Callable[..., T]) -> Callable[..., Awaitable[T]]:
    """Wrap a blocking function so the event loop is not blocked: it runs in a worker thread."""

    async def wrapper(*args: Any, **kwargs: Any) -> T:
        return await asyncio.to_thread(fn, *args, **kwargs)

    return wrapper
