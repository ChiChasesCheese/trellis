"""Fan-out of N API calls. Fill in every `raise NotImplementedError`; see problem.md."""
from __future__ import annotations

import asyncio
import random
import time
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable, TypeVar

T = TypeVar("T")

# ------------------------------------------------------------------ data and errors (given)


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


class ClientError(ApiError):  # 4xx except 429
    pass


class RateLimited(ApiError):  # 429
    retryable = True


class ServerError(ApiError):  # 5xx
    retryable = True


class ApiTimeout(ApiError):
    retryable = True


class ConnectionFailed(ApiError):
    retryable = True


# ------------------------------------------------------------------ Part 1


def parse_retry_after(value: str | None, now: float | None = None) -> float | None:
    raise NotImplementedError


def raise_for_status(resp: Response, now: float | None = None) -> Response:
    raise NotImplementedError


class ApiClient:
    def __init__(self, transport: Any, auth: Callable[[], str], timeouts: Timeouts = Timeouts(),
                 clock: Callable[[], float] = time.time):
        self.closed = False  # public: True after aclose()
        raise NotImplementedError

    async def __aenter__(self) -> "ApiClient":
        raise NotImplementedError

    async def __aexit__(self, *exc: object) -> None:
        raise NotImplementedError

    async def aclose(self) -> None:
        raise NotImplementedError

    async def get(self, path: str) -> Response:
        raise NotImplementedError


# ------------------------------------------------------------------ Part 2


@dataclass(frozen=True)
class RetryPolicy:
    max_attempts: int = 4
    base: float = 0.5
    cap: float = 8.0


def backoff_delay(attempt: int, policy: RetryPolicy, rng: random.Random, retry_after: float | None = None) -> float:
    raise NotImplementedError


@dataclass
class Outcome:
    ok: bool
    value: Any = None
    error: BaseException | None = None
    attempts: int = 0
    outcome: str = "ok"
    delays: list[float] = field(default_factory=list)


async def call_with_retry(
    attempt_fn: Callable[[], Awaitable[T]],
    policy: RetryPolicy = RetryPolicy(),
    *,
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    rng: random.Random | None = None,
    deadline: float | None = None,
    clock: Callable[[], float] = time.monotonic,
) -> Outcome:
    raise NotImplementedError


# ------------------------------------------------------------------ Part 3 and 4 (to_async is Part 3)


@dataclass
class ItemResult:
    path: str
    ok: bool
    response: Response | None
    error: BaseException | None
    attempts: int
    outcome: str
    status: int | None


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
    raise NotImplementedError


def to_async(fn: Callable[..., T]) -> Callable[..., Awaitable[T]]:
    raise NotImplementedError
