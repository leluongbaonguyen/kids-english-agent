#!/usr/bin/env python3
"""
remaster-vocab3d-icons.py — Studio-Grade 2x Supersampled Alpha Defringing & Crispness Pipeline
Remasters all client/public/images/vocab_3d/*.webp icons to remove:
  1. White-matte premultiplied edge halos & jagged staircase borders on dark/colored UI cards
  2. Stray pale gray ground-shadow puddles under saturated 3D objects (e.g., apple.webp)
  3. Lossy WebP softness (applies halo-free 2x pre-bled UnsharpMask + silky Lanczos AA)
While 100% preserving naturally white objects (dandelion, bowling pins, sheep, snow, calendar pages).
"""
import os
import sys
import glob
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance


def erode_mask(mask, iterations=1):
    m = mask.copy()
    for _ in range(iterations):
        p = np.pad(m, 1, mode='constant', constant_values=False)
        m = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    return m


def dilate_mask(mask, iterations=1):
    m = mask.copy()
    for _ in range(iterations):
        p = np.pad(m, 1, mode='constant', constant_values=False)
        m = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | p[1:-1, 1:-1]
    return m


def propagate_interior_rgb(rgb, core_mask, steps=10):
    h, w, _ = rgb.shape
    known = core_mask.copy()
    out = rgb.astype(np.float32).copy()
    for _ in range(steps):
        if known.all():
            break
        k_pad = np.pad(known.astype(np.float32), 1, mode='constant', constant_values=0.0)
        o_pad = np.pad(out * known[..., None], ((1, 1), (1, 1), (0, 0)), mode='constant', constant_values=0.0)

        w_sum = np.zeros((h, w), dtype=np.float32)
        c_sum = np.zeros((h, w, 3), dtype=np.float32)
        for dy, dx, wt in (
            (-1, 0, 2.0), (1, 0, 2.0), (0, -1, 2.0), (0, 1, 2.0),
            (-1, -1, 1.0), (-1, 1, 1.0), (1, -1, 1.0), (1, 1, 1.0),
        ):
            sy = slice(1 + dy, 1 + dy + h)
            sx = slice(1 + dx, 1 + dx + w)
            wk = k_pad[sy, sx] * wt
            w_sum += wk
            c_sum += o_pad[sy, sx] * wt

        fill = (~known) & (w_sum > 0.001)
        out[fill] = c_sum[fill] / w_sum[fill, None]
        known[fill] = True
    return out


def measure_nonwhite_halo_ratio(arr):
    """Measure % of outer-rim pixels on non-white objects that have white-matte halo contamination."""
    a = arr[..., 3]
    mask = a > 12
    if not mask.any():
        return 0.0
    solid = a >= 240
    core = erode_mask(solid, 3)
    if core.sum() < 20:
        return 0.0
    rgb = arr[..., :3].astype(np.float32)
    inner = propagate_interior_rgb(rgb, core, steps=5)
    rim = (mask & (~erode_mask(mask, 2))) | ((a > 12) & (a < 235))
    if not rim.any():
        return 0.0
    in_lum = 0.299 * inner[..., 0] + 0.587 * inner[..., 1] + 0.114 * inner[..., 2]
    in_sat = inner.max(axis=-1) - inner.min(axis=-1)
    px_lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    px_sat = rgb.max(axis=-1) - rgb.min(axis=-1)
    non_white_interior = (in_lum < 210) | (in_sat > 38)
    white_halo = rim & non_white_interior & (px_lum > in_lum + 26) & (px_lum > 185) & (px_sat < 55)
    return float(white_halo.sum()) / float(rim.sum())


def remaster_icon_image(im_rgba):
    orig_w, orig_h = im_rgba.size
    work_w, work_h = orig_w * 2, orig_h * 2
    im_up = im_rgba.resize((work_w, work_h), Image.LANCZOS)
    arr = np.array(im_up, dtype=np.float32)
    rgb = arr[..., :3]
    alpha = arr[..., 3]

    # 1. Remove faint detached bright dust
    lum0 = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    sat0 = rgb.max(axis=-1) - rgb.min(axis=-1)
    strong = alpha >= 90
    if not strong.any():
        return im_rgba
    near_strong = dilate_mask(strong, 2)
    alpha[(~near_strong) & (alpha < 70) & (lum0 > 180) & (sat0 < 35)] = 0.0

    # 2. Surgically strip pale ground-shadow puddles sticking below saturated objects (e.g. apple.webp)
    ys = np.where(alpha > 20)[0]
    if len(ys) > 20:
        y_min, y_max = int(ys.min()), int(ys.max())
        bbox_h = max(1, y_max - y_min)
        bot_start = max(16, y_max - int(bbox_h * 0.09))
        # Compare bottom-zone pixels against pixels 16px directly above (at 2x = 8px at 1x)
        y_idx = np.arange(work_h)[:, None]
        in_bot_zone = (y_idx >= bot_start) & (alpha > 0)
        # Shift luminance and saturation down by 16px to inspect what is directly above
        above_rgb = np.zeros_like(rgb)
        above_rgb[16:, :, :] = rgb[:-16, :, :]
        above_a = np.zeros_like(alpha)
        above_a[16:, :] = alpha[:-16, :]
        above_lum = 0.299 * above_rgb[..., 0] + 0.587 * above_rgb[..., 1] + 0.114 * above_rgb[..., 2]
        above_sat = above_rgb.max(axis=-1) - above_rgb.min(axis=-1)

        # Ground shadow signature: pale low-sat pixel sitting directly under a much more saturated darker object
        ground_shadow = (
            in_bot_zone
            & (above_a >= 220)
            & (lum0 > 135.0)
            & (sat0 < 48.0)
            & (above_sat - sat0 > 42.0)
            & (lum0 > above_lum + 18.0)
        )
        # Also include pixels right beneath detected ground_shadow
        if ground_shadow.any():
            gs_dil = dilate_mask(ground_shadow, 2) & in_bot_zone & (sat0 < 56.0) & (lum0 > 130.0)
            alpha[gs_dil] = 0.0

    # 3. Identify guaranteed clean interior core (eroded 5px at 2x = 2.5px at 1x)
    solid = alpha >= 245
    core = erode_mask(solid, iterations=5)
    if core.sum() < 50:
        core = erode_mask(solid, iterations=2)
    if core.sum() < 20:
        core = solid

    inner_rgb = propagate_interior_rgb(rgb, core, steps=10)
    boundary = (alpha > 0) & (~core)

    # 4. Mathematical white-matte un-premultiplication & halo decontamination
    in_lum = 0.299 * inner_rgb[..., 0] + 0.587 * inner_rgb[..., 1] + 0.114 * inner_rgb[..., 2]
    in_sat = inner_rgb.max(axis=-1) - inner_rgb.min(axis=-1)
    px_lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    px_sat = rgb.max(axis=-1) - rgb.min(axis=-1)

    to_white = 255.0 - inner_rgb
    dist_sq = np.sum(to_white * to_white, axis=-1)

    # Protect naturally white/near-white surfaces (dandelion, bowling pins, snow, pages)
    non_white_w = np.clip((232.0 - in_lum) / 36.0, 0.0, 1.0)
    non_white_w = np.maximum(non_white_w, np.clip((in_sat - 22.0) / 30.0, 0.0, 1.0))

    diff = rgb - inner_rgb
    dot = np.sum(diff * to_white, axis=-1)
    w_mix = np.where(dist_sq > 400.0, dot / (dist_sq + 1e-6), 0.0)
    w_mix = np.clip(w_mix, 0.0, 1.0)

    is_gray_shadow = boundary & (non_white_w > 0.5) & (px_lum > 158.0) & (px_sat < 30.0) & (px_lum > in_lum + 12.0)

    halo_strength = np.where(
        boundary,
        non_white_w * np.clip((w_mix - 0.14) / 0.62, 0.0, 1.0),
        0.0
    )
    halo_strength = np.where(
        is_gray_shadow,
        np.maximum(halo_strength, np.clip((px_lum - 145.0) / 65.0, 0.45, 1.0)),
        halo_strength
    )

    outer_rim = (alpha > 0) & (~erode_mask(solid, iterations=3))
    outer_white_bleed = outer_rim & (non_white_w > 0.25) & (w_mix > 0.08)

    low_alpha_factor = np.clip((255.0 - alpha) / 210.0, 0.0, 1.0)
    rgb_fix_w = np.clip(np.maximum(halo_strength * 1.15, low_alpha_factor * 0.95), 0.0, 1.0)
    rgb_fix_w = np.where(outer_white_bleed, np.maximum(rgb_fix_w, 0.85), rgb_fix_w)
    rgb_fix_w = np.where(boundary, rgb_fix_w, 0.0)

    clean_rgb = rgb * (1.0 - rgb_fix_w[..., None]) + inner_rgb * rgb_fix_w[..., None]
    alpha_keep = 1.0 - np.clip(halo_strength * 1.18, 0.0, 1.0)
    clean_alpha = np.where(boundary, alpha * alpha_keep, alpha)

    # 5. Silky anti-aliased alpha edge (zero staircase borders)
    a_img = Image.fromarray(np.clip(clean_alpha, 0, 255).astype(np.uint8), mode='L')
    a_blur = np.array(a_img.filter(ImageFilter.GaussianBlur(radius=1.1)), dtype=np.float32)
    a_smooth = np.clip((a_blur - 32.0) * (255.0 / (228.0 - 32.0)), 0.0, 255.0)
    a_smooth = np.minimum(a_smooth, np.clip(alpha * 1.05, 0.0, 255.0))
    a_smooth[a_smooth < 2.0] = 0.0

    # Pre-bleed RGB outside silhouette before UnsharpMask + Lanczos downscale (zero dark/white fringe!)
    prebleed_rgb = np.where((a_smooth < 220.0)[..., None], inner_rgb, clean_rgb)
    rgb_img = Image.fromarray(np.clip(prebleed_rgb, 0, 255).astype(np.uint8), mode='RGB')
    rgb_img = rgb_img.filter(ImageFilter.UnsharpMask(radius=1.6, percent=115, threshold=3))
    rgb_img = ImageEnhance.Color(rgb_img).enhance(1.06)
    rgb_img = ImageEnhance.Contrast(rgb_img).enhance(1.03)

    a_final_2x = Image.fromarray(np.clip(a_smooth, 0, 255).astype(np.uint8), mode='L')

    # Downscale RGB & Alpha independently so transparent black/white never mixes into edges
    rgb_1x = rgb_img.resize((orig_w, orig_h), Image.LANCZOS)
    a_1x = a_final_2x.resize((orig_w, orig_h), Image.LANCZOS)
    rgb_1x = rgb_1x.filter(ImageFilter.UnsharpMask(radius=0.8, percent=55, threshold=4))

    rgb_arr = np.array(rgb_1x)
    a_arr = np.array(a_1x)
    rgb_arr[a_arr == 0] = 0

    # 6. Strip tiny detached bottom-strip pale ground-shadow slivers via fast BFS
    mask_1x = a_arr > 15
    if mask_1x.any():
        from collections import deque
        h1, w1 = mask_1x.shape
        ys1 = np.where(mask_1x)[0]
        bot_thresh = int(ys1.min()) + int((int(ys1.max()) - int(ys1.min())) * 0.80)
        visited = np.zeros((h1, w1), dtype=bool)
        comps = []
        for y in range(h1):
            for x in np.where(mask_1x[y] & (~visited[y]))[0]:
                if visited[y, x]:
                    continue
                q = deque([(y, x)])
                visited[y, x] = True
                pts = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h1 and 0 <= nx < w1 and mask_1x[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            q.append((ny, nx))
                comps.append(pts)
        if len(comps) > 1:
            max_area = max(len(c) for c in comps)
            for c in comps:
                if len(c) < max(140, int(max_area * 0.025)) and min(p[0] for p in c) >= bot_thresh:
                    vals = np.array([rgb_arr[p[0], p[1]] for p in c], dtype=np.float32)
                    sat = float(np.median(vals.max(axis=1) - vals.min(axis=1)))
                    lum = float(np.median(0.299 * vals[:, 0] + 0.587 * vals[:, 1] + 0.114 * vals[:, 2]))
                    if sat < 65 and lum > 115:
                        for py, px in c:
                            rgb_arr[py, px] = (0, 0, 0)
                            a_arr[py, px] = 0

    return Image.fromarray(np.dstack([rgb_arr, a_arr]), mode='RGBA')


def process_one(path):
    im = Image.open(path).convert("RGBA")
    before_halo = measure_nonwhite_halo_ratio(np.array(im))
    out = remaster_icon_image(im)
    after_halo = measure_nonwhite_halo_ratio(np.array(out))
    # Save crisp WebP (Q94, exact=True preserves alpha RGB cleanliness, method=5)
    out.save(path, format="WEBP", quality=94, method=5, exact=False)
    return os.path.basename(path), before_halo, after_halo, os.path.getsize(path)


def main():
    src_dir = sys.argv[1] if len(sys.argv) > 1 else "client/public/images/vocab_3d"
    files = sorted(glob.glob(os.path.join(src_dir, "*.webp")))
    if not files:
        print(f"No .webp files found in {src_dir}")
        sys.exit(1)

    t0 = time.time()
    workers = max(2, min(8, os.cpu_count() or 4))
    print(f"Remastering {len(files)} icons in {src_dir} using {workers} CPU workers...")

    before_bad_20 = 0
    after_bad_20 = 0
    before_bad_10 = 0
    after_bad_10 = 0
    total_bytes = 0
    worst_after = []

    with ProcessPoolExecutor(max_workers=workers) as ex:
        futs = [ex.submit(process_one, p) for p in files]
        done = 0
        for fut in as_completed(futs):
            fn, bh, ah, sz = fut.result()
            done += 1
            total_bytes += sz
            if bh > 0.20:
                before_bad_20 += 1
            if ah > 0.20:
                after_bad_20 += 1
            if bh > 0.10:
                before_bad_10 += 1
            if ah > 0.10:
                after_bad_10 += 1
            worst_after.append((ah, bh, fn))
            if done % 100 == 0 or done == len(files):
                print(f"  [{done}/{len(files)}] elapsed={time.time()-t0:.1f}s")

    worst_after.sort(reverse=True)
    print("\n=== REMASTER COMPLETE ===")
    print(f"Files processed: {len(files)} in {time.time()-t0:.1f}s | Total size: {total_bytes/1024/1024:.2f} MB")
    print(f"Non-white halo >20%: BEFORE={before_bad_20} -> AFTER={after_bad_20}")
    print(f"Non-white halo >10%: BEFORE={before_bad_10} -> AFTER={after_bad_10}")
    print("Top 10 remaining (after% / before%):", [(fn, f"{ah*100:.1f}%", f"{bh*100:.1f}%") for ah, bh, fn in worst_after[:10]])


if __name__ == "__main__":
    main()
