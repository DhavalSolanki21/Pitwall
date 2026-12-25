"""Extract exact closed-loop (x, y, dist_m) track geometry from circuit outline PNGs."""
from __future__ import annotations
import json
import math
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

ASSETS_CIRCUITS_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "assets" / "circuits"


def extract_loop_from_png(png_path: Path, length_m: int, num_points: int = 200) -> list[dict[str, float]]:
    """Trace an ordered closed centerline loop from a transparent white-stroke circuit PNG."""
    im = Image.open(png_path).convert("RGBA")
    arr = np.array(im)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 40)
    if len(xs) < 20:
        raise ValueError(f"Insufficient stroke pixels in {png_path}")

    # Bucket pixels onto a 4px grid to form a clean thin point cloud
    cell = 4
    buckets: dict[tuple[int, int], list[tuple[float, float]]] = {}
    for x, y in zip(xs, ys):
        key = (int(x // cell), int(y // cell))
        buckets.setdefault(key, []).append((float(x), float(y)))

    pts = np.array([[sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)] for v in buckets.values()])
    n = len(pts)
    tree = cKDTree(pts)

    # Start at bottom-most / right-most point (or min index) and walk with momentum
    visited = np.zeros(n, dtype=bool)
    curr_idx = int(np.argmax(pts[:, 1] + pts[:, 0] * 0.25))
    ordered = [curr_idx]
    visited[curr_idx] = True
    prev_dir = np.array([1.0, 0.0])

    for _ in range(n - 1):
        dists, idxs = tree.query(pts[curr_idx], k=min(18, n))
        best_idx = None
        best_score = float("inf")
        for d, cand in zip(dists, idxs):
            if visited[cand] or d == 0:
                continue
            vec = pts[cand] - pts[curr_idx]
            norm = np.linalg.norm(vec)
            if norm < 1e-6:
                continue
            cos_sim = float(np.dot(vec / norm, prev_dir))
            # Momentum penalty: prefer close points aligned with current heading
            score = d * (1.35 - 0.35 * cos_sim)
            if d < 28.0 and score < best_score:
                best_score = score
                best_idx = int(cand)

        if best_idx is None:
            # Check if we're near the start to close the loop cleanly
            if len(ordered) > n * 0.65:
                break
            # Otherwise jump to nearest unvisited point
            unvisited = np.where(~visited)[0]
            if len(unvisited) == 0:
                break
            rem_dists = np.linalg.norm(pts[unvisited] - pts[curr_idx], axis=1)
            best_idx = int(unvisited[int(np.argmin(rem_dists))])

        step_vec = pts[best_idx] - pts[curr_idx]
        step_norm = np.linalg.norm(step_vec)
        if step_norm > 1e-6:
            prev_dir = step_vec / step_norm
        ordered.append(best_idx)
        visited[best_idx] = True
        curr_idx = best_idx

    loop = pts[ordered]
    # Smooth slightly with circular moving average (window=3)
    smoothed = np.copy(loop)
    m = len(loop)
    for i in range(m):
        smoothed[i] = 0.25 * loop[(i - 1) % m] + 0.5 * loop[i] + 0.25 * loop[(i + 1) % m]

    # Normalize preserving aspect ratio into [110..890] x [65..535]
    min_x, min_y = smoothed.min(axis=0)
    max_x, max_y = smoothed.max(axis=0)
    span_x = max(1.0, float(max_x - min_x))
    span_y = max(1.0, float(max_y - min_y))
    scale = min(780.0 / span_x, 470.0 / span_y)
    cx_target, cy_target = 500.0, 300.0
    cx_src = (min_x + max_x) * 0.5
    cy_src = (min_y + max_y) * 0.5

    norm_pts = [
        (cx_target + (float(x) - cx_src) * scale, cy_target + (float(y) - cy_src) * scale)
        for x, y in smoothed
    ]

    # Resample uniformly to num_points with dist_m
    closed = norm_pts + [norm_pts[0]]
    seg_lens = [math.hypot(closed[i + 1][0] - closed[i][0], closed[i + 1][1] - closed[i][1]) for i in range(len(norm_pts))]
    total_len = sum(seg_lens) or 1.0
    cum = [0.0]
    for sl in seg_lens:
        cum.append(cum[-1] + sl)

    out: list[dict[str, float]] = []
    for k in range(num_points):
        target = (k / num_points) * total_len
        idx = 0
        while idx < len(seg_lens) - 1 and cum[idx + 1] < target:
            idx += 1
        slen = seg_lens[idx] or 1e-6
        t = (target - cum[idx]) / slen
        px = closed[idx][0] + t * (closed[idx + 1][0] - closed[idx][0])
        py = closed[idx][1] + t * (closed[idx + 1][1] - closed[idx][1])
        out.append({
            "x": round(px, 2),
            "y": round(py, 2),
            "dist_m": round((k / num_points) * length_m, 1),
        })
    return out


if __name__ == "__main__":
    for p in sorted(ASSETS_CIRCUITS_DIR.glob("*.png")):
        pts = extract_loop_from_png(p, 5000, 200)
        print(f"{p.name}: {len(pts)} pts, start=({pts[0]['x']},{pts[0]['y']})")
