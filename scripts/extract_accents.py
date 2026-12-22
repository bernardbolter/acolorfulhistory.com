#!/usr/bin/env python3
"""
extract_accents.py: propose an accent colour and one painted shape per painting.

  python extract_accents.py IMAGES_DIR -o painting-accents.json --sheet accents-sheet.jpg

IMAGES_DIR holds one image per painting, named <slug>.jpg / .png / .webp.
Needs: opencv-python-headless, numpy.

Output, keyed by slug:
  accent    hex  most distinctive painted colour (year label, page transition start)
  page      hex  logo colour nearest to the accent (full-screen colour)
  shapeHex  hex  colour of the shape behind the text (always light enough for black text)
  shape     [[x,y]...]  convex outline, 0-1 of the painting's width and height
  review    true when the script is unsure

The script proposes, Bernard decides. Entries with "locked": true in an existing
output file are kept as they are, so hand corrections survive a re-run.
"""
import argparse, json, pathlib
import cv2
import numpy as np

LOGO = ["#E8C15A", "#B8742A", "#D4785A", "#C4907A", "#8BAF62", "#2A4A28", "#A8D6E8", "#4AAED4", "#2A1545"]
INK = "#1A1A1A"
MIN_CONTRAST = 4.5


def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def lab(h): return cv2.cvtColor(np.float32([[[v / 255 for v in rgb(h)]]]), cv2.COLOR_RGB2LAB)[0, 0]
def lum(h):
    c = [v / 255 for v in rgb(h)]
    c = [v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4 for v in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)


def fields(img):
    """Flat painted areas: colour clusters split into connected, low-detail pieces."""
    s = 600 / max(img.shape[:2])
    img = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    h, w = img.shape[:2]
    sm = cv2.bilateralFilter(cv2.medianBlur(img, 5), 9, 28, 9)
    L = cv2.cvtColor(sm.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY).astype(np.float32)
    detail = cv2.blur(np.abs(cv2.Laplacian(g, cv2.CV_32F, ksize=3)), (7, 7))
    cv2.setRNGSeed(7)
    _, lb, _ = cv2.kmeans(L.reshape(-1, 3), 14, None, (3, 40, .5), 3, cv2.KMEANS_PP_CENTERS)
    lb = lb.reshape(h, w)
    k = np.ones((5, 5), np.uint8)
    out = []
    for i in range(14):
        m = cv2.morphologyEx(((lb == i) & (detail < 9)).astype(np.uint8), cv2.MORPH_OPEN, k)
        n, cc, st, _ = cv2.connectedComponentsWithStats(m)
        for j in range(1, n):
            area = st[j, 4] / (w * h)
            if area < .008: continue
            c = max(cv2.findContours((cc == j).astype(np.uint8), 0, 2)[0], key=cv2.contourArea)
            hull = cv2.convexHull(c)
            solid = cv2.contourArea(c) / max(1, cv2.contourArea(hull))
            pts = cv2.approxPolyDP(hull, .018 * cv2.arcLength(hull, True), True)[:, 0]
            col = np.median(img[cc == j], 0)[::-1]
            hx = "#%02X%02X%02X" % tuple(int(v) for v in col)
            _, a, b = lab(hx)
            out.append(dict(hex=hx, area=area, solid=solid, chroma=float(np.hypot(a, b)),
                            sky=bool(st[j, 1] <= 3 and area > .15), w=st[j, 2] / w, h=st[j, 3] / h,
                            pts=[[round(float(x) / w, 4), round(float(y) / h, 4)] for x, y in pts]))
    return out


def propose(img):
    f = fields(img)
    if not f: return dict(accent="#B8B8BC", page="#A8D6E8", shapeHex="#B8B8BC", shape=[[0, 0], [1, .1], [.9, 1], [.1, .9]], review=True)
    sc = lambda q: q["chroma"] * min(q["area"], .09) ** .35 * (.45 if q["sky"] else 1)
    a = max(f, key=sc)
    ok = [q for q in f if contrast(q["hex"], INK) >= MIN_CONTRAST and len(q["pts"]) >= 4 and q["w"] > .1 and q["h"] > .06]
    r = max(ok, key=lambda q: sc(q) * (.4 + q["solid"])) if ok else None
    la = lab(a["hex"])
    page = min(LOGO, key=lambda h: float(np.linalg.norm(lab(h) - la)))
    s = r or a
    return dict(accent=a["hex"], page=page, shapeHex=s["hex"], shape=s["pts"],
                review=bool(r is None or a["chroma"] < 14 or s["sky"]))


def sheet(rows, path):
    H, cells = 240, []
    for slug, img, d in rows:
        w = int(img.shape[1] * H / img.shape[0])
        c = np.full((H + 34, w + 300, 3), 239, np.uint8)
        c[:H, :w] = cv2.resize(img, (w, H), interpolation=cv2.INTER_AREA)
        if d.get("shape") and d.get("shapeHex"):
            p = np.float32(d["shape"]); lo, hi = p.min(0), p.max(0)
            q = ((p - lo) / np.maximum(hi - lo, 1e-6) * [180, 130] + [w + 16, 14]).astype(np.int32)
            cv2.fillPoly(c, [q], rgb(d["shapeHex"])[::-1], cv2.LINE_AA)
        cv2.putText(c, "Title 1899", (w + 40, 100), 0, .7, (26, 26, 26), 1, cv2.LINE_AA)
        for i, k in enumerate(("accent", "page", "shapeHex")):
            x = w + 16 + i * 92
            hex_value = d.get(k)
            if hex_value:
                c[165:200, x:x + 84] = rgb(hex_value)[::-1]
            cv2.putText(c, k.replace("Hex", ""), (x, 218), 0, .42, (60, 60, 60), 1, cv2.LINE_AA)
        cv2.putText(c, slug[:44] + ("   REVIEW" if d["review"] else ""), (4, H + 22), 0, .5,
                    (0, 0, 190) if d["review"] else (40, 40, 40), 1, cv2.LINE_AA)
        cells.append(c)
    W = max(c.shape[1] for c in cells) + 12
    cells = [cv2.copyMakeBorder(c, 6, 6, 6, W - c.shape[1], cv2.BORDER_CONSTANT, value=(255, 255, 255)) for c in cells]
    while len(cells) % 3: cells.append(np.full_like(cells[0], 255))
    cv2.imwrite(path, np.vstack([np.hstack(cells[i:i + 3]) for i in range(0, len(cells), 3)]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("images"); ap.add_argument("-o", default="painting-accents.json"); ap.add_argument("--sheet")
    a = ap.parse_args()
    out = pathlib.Path(a.o); old = json.loads(out.read_text()) if out.exists() else {}
    res, rows = dict(old), []
    for f in sorted(pathlib.Path(a.images).iterdir()):
        if f.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"): continue
        img = cv2.imread(str(f))
        if img is None: print("unreadable:", f.name); continue
        prev = old.get(f.stem) or {}
        keep = bool(prev.get("locked") or ("shape" in prev and prev.get("shape") is None))
        d = prev if keep else propose(img)
        res[f.stem] = d; rows.append((f.stem, img, d))
        print(f.stem, d["accent"], d["page"], d.get("shapeHex"), "REVIEW" if d["review"] else "")
    out.write_text(json.dumps(res, indent=1, sort_keys=True))
    if a.sheet and rows: sheet(rows, a.sheet)


if __name__ == "__main__":
    main()
