"""The two small charts of the report: a bar per group and the 80/20 curve. Plain SVG strings."""
from __future__ import annotations

import html


def bars(rows: list[tuple[str, float, float]], width=340) -> str:
    """One bar per group: dark = held (weight-averaged mastery), light = seen."""
    h = 22 * len(rows) + 8
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {h}" style="width:100%">']
    for i, (label, held, seen) in enumerate(rows):
        y = 4 + i * 22
        out.append(f'<text x="0" y="{y + 13}" font-size="11" fill="currentColor">{html.escape(label[:9])}</text>')
        x0, w = 118, width - 160
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w}" height="12" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12))"/>')
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w * seen:.1f}" height="12" rx="3" style="fill:var(--accent,#3b6fd4);opacity:.35"/>')
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w * held:.1f}" height="12" rx="3" style="fill:var(--accent,#3b6fd4)"/>')
        out.append(f'<text x="{width - 2}" y="{y + 13}" font-size="11" text-anchor="end" fill="currentColor">{held * 100:.0f}%</text>')
    out.append("</svg>")
    return "".join(out)


def pareto(curve, held, width=340, height=150) -> str:
    """The cumulative weight against the cumulative cards, the 80% mark, and what is held."""
    pad = 26
    pts = [(0, 0)] + curve
    path = " ".join(f"{pad + x * (width - pad - 6):.1f},{height - pad - y * (height - pad - 6):.1f}" for x, y in pts)
    x80 = next((x for x, y in curve if y >= 0.8), 1.0)
    gx = pad + x80 * (width - pad - 6)
    gy = height - pad - 0.8 * (height - pad - 6)
    hy = height - pad - held * (height - pad - 6)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" style="width:100%">'
            f'<polyline points="{path}" fill="none" stroke-width="2" style="stroke:var(--accent,#3b6fd4)"/>'
            f'<line x1="{pad}" y1="{gy:.1f}" x2="{gx:.1f}" y2="{gy:.1f}" stroke-dasharray="3 3" stroke="currentColor" opacity=".5"/>'
            f'<line x1="{gx:.1f}" y1="{gy:.1f}" x2="{gx:.1f}" y2="{height - pad}" stroke-dasharray="3 3" stroke="currentColor" opacity=".5"/>'
            f'<line x1="{pad}" y1="{hy:.1f}" x2="{width - 6}" y2="{hy:.1f}" stroke-width="1.5" style="stroke:#e0a030"/>'
            f'<text x="{gx + 4:.1f}" y="{gy - 4:.1f}" font-size="10" fill="currentColor">{x80 * 100:.0f}% 的卡覆盖 80% 权重</text>'
            f'<text x="{width - 8}" y="{hy - 4:.1f}" font-size="10" text-anchor="end" style="fill:#e0a030">已掌握 {held * 100:.0f}%</text>'
            f'<text x="{pad}" y="{height - 8}" font-size="10" fill="currentColor">卡片（按重要度排序）→</text></svg>')
