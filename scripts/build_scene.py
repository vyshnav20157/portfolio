"""Build public/models/scene.bin, the mesh behind the 3D brain.

    python scripts/build_scene.py <fsaverage5 folder>

Input (not needed to run the site, only to rebuild this one file):
  - fsaverage5 folder: pial/sphere/sulc .gii.gz files, as shipped inside the
    nilearn wheel at nilearn/datasets/data/fsaverage5

The cortex is a real averaged human brain. fsaverage5 is a subdivided
icosahedron, so its first 2562 vertices are themselves a clean, evenly spaced
mesh. Those become the visible nodes, the full surface becomes the dark body.
The cerebellum and brainstem are not part of fsaverage, so they're modelled here.
"""
import base64
import gzip
import json
import struct
import sys
import xml.etree.ElementTree as ET
import zlib
from pathlib import Path

import numpy as np

COARSE, CEREBELLUM_COARSE = 2562, 642
OUT = Path(__file__).resolve().parent.parent / "public" / "models" / "scene.bin"


def read_gii(path):
    root = ET.fromstring(gzip.open(path).read())
    out = []
    for da in root.iter("DataArray"):
        kind = {"NIFTI_TYPE_FLOAT32": "f4", "NIFTI_TYPE_INT32": "i4"}[da.get("DataType")]
        order = "<" if da.get("Endian") == "LittleEndian" else ">"
        shape = [int(da.get(f"Dim{i}")) for i in range(int(da.get("Dimensionality")))]
        enc, text = da.get("Encoding"), da.find("Data").text
        if enc == "ASCII":
            arr = np.array(text.split(), dtype=kind)
        else:
            raw = base64.b64decode(text)
            arr = np.frombuffer(zlib.decompress(raw) if enc.startswith("GZip") else raw, order + kind)
        out.append(arr.reshape(shape).astype(kind))
    return out


def coarse_edges(faces, n):
    """Edges of the level whose vertices are 0..n-1: every vertex added by the
    next subdivision sits on the midpoint of exactly one of them."""
    nbrs = {}
    for f in faces:
        for a in f:
            for b in f:
                if a >= n > b:
                    nbrs.setdefault(int(a), set()).add(int(b))
    return np.array(sorted({tuple(sorted(s)) for s in nbrs.values() if len(s) == 2}))


def coarse_faces(faces, n):
    """Triangles of the coarser level, recovered from the all-new middle faces."""
    owner = {}
    for f in faces:
        for a in f:
            for b in f:
                if a >= n > b:
                    owner.setdefault(int(a), set()).add(int(b))
    return np.array([sorted(set().union(*(owner[int(v)] for v in f))) for f in faces if min(f) >= n])


def cerebellum(dirs):
    """Two lobes with a midline notch and thin horizontal folds. RAS millimetres."""
    centre = np.array([0.0, -62.0, -38.0])
    r = np.zeros(len(dirs))
    for side in (-1, 1):
        c, rad = np.array([side * 21.0, 0, 0]), np.array([30.0, 26.0, 19.0])
        a = ((dirs / rad) ** 2).sum(1)
        b = -2 * (dirs * c / rad**2).sum(1)
        k = (c**2 / rad**2).sum() - 1
        r = np.maximum(r, (-b + np.sqrt(np.maximum(b * b - 4 * a * k, 0))) / (2 * a))
    p = dirs * r[:, None]
    fold = np.sin(p[:, 2] * 1.55 + np.abs(p[:, 0]) * 0.10 + p[:, 1] * 0.12)
    p *= (1 + 0.022 * fold)[:, None]
    return p + centre, fold


def brainstem(rings=22, seg=20):
    t = np.linspace(0, 1, rings)
    axis = np.stack([0 * t, -20 - 22 * t, -8 - 74 * t], 1)
    width = 10 + 7.5 * np.exp(-(((t - 0.33) / 0.17) ** 2)) - 4.5 * t
    ang = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    pos = (axis[:, None] + np.stack(
        [np.outer(width, np.cos(ang)), np.outer(width * 0.85, np.sin(ang)), np.zeros((rings, seg))], 2
    )).reshape(-1, 3)
    tri, edge = [], []
    for i in range(rings - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c, d = a + seg, b + seg
            tri += [(a, b, c), (b, d, c)]
    for i in range(0, rings, 2):
        for j in range(0, seg, 2):
            a = i * seg + j
            edge.append((a, i * seg + (j + 2) % seg))
            if i + 2 < rings:
                edge.append((a, a + 2 * seg))
                edge.append((a, (i + 2) * seg + (j + 2) % seg))
    return pos, np.array(tri), np.array(edge)


def lobe_of(p):
    """0 frontal, 1 occipital, 2 temporal, 3 parietal, from rough MNI landmarks."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    fissure = np.interp(y, [-60, -40, 15, 22], [16, 17, -10, -60])
    central = -5 + (z - 10) / 60 * -30
    occipital = y < -70 - 0.18 * (z - 10)
    temporal = (z < fissure) & (x > 14) & (y > -72) & (y < 22)
    return np.where(temporal & ~occipital, 2, np.where(occipital, 1, np.where(y > central, 0, 3)))


def main(folder):
    folder = Path(folder)
    left, faces = read_gii(folder / "pial_left.gii.gz")
    right, faces_r = read_gii(folder / "pial_right.gii.gz")
    sphere = read_gii(folder / "sphere_left.gii.gz")[0]
    dirs = sphere / np.linalg.norm(sphere, axis=1, keepdims=True)
    sulc = [read_gii(folder / f"sulc_{h}.gii.gz")[0].ravel() for h in ("left", "right")]
    same = {tuple(sorted(f)) for f in faces.tolist()} == {tuple(sorted(f)) for f in faces_r.tolist()}
    assert same, "both hemispheres are expected to share one icosahedral topology"

    cb, cb_fold = cerebellum(dirs)
    stem, stem_tri, stem_edge = brainstem()
    pos = np.concatenate([left, right, cb, stem])

    def depth(v, lo, hi):
        return np.clip((v - lo) / (hi - lo), 0, 1)
    shade = np.concatenate([1 - depth(s, *np.percentile(s, [5, 90])) for s in sulc]
                           + [0.35 + 0.4 * depth(cb_fold, -1, 1), np.full(len(stem), 0.45)])

    # Right-handed: x right, y up, front of the brain towards -z.
    centre = np.array([0.0, -20.0, 3.0])
    p = (pos - centre) / 80
    p = np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)

    n = len(left)
    e4 = coarse_edges(faces, COARSE)
    e3 = coarse_edges(coarse_faces(faces, COARSE), CEREBELLUM_COARSE)
    stem_nodes = np.unique(stem_edge)
    nodes = np.concatenate([np.arange(COARSE), n + np.arange(COARSE),
                            2 * n + np.arange(CEREBELLUM_COARSE), 3 * n + stem_nodes])
    where = {int(v): i for i, v in enumerate(nodes)}
    edges = np.concatenate([e4, n + e4, 2 * n + e3, 3 * n + stem_edge])
    edges = np.vectorize(where.get)(edges)

    lobe = np.concatenate([lobe_of(left), lobe_of(right), np.full(n, 4), np.full(len(stem), 5)])

    arrays = {
        "position": np.round(p * 20000).astype("<i2"),
        "shade": np.round(shade * 255).astype("u1"),
        "face": faces.astype("<u2"),
        "stemFace": stem_tri.astype("<u2"),
        "node": nodes.astype("<u2"),
        "edge": edges.astype("<u2"),
        "lobe": lobe.astype("u1"),
    }
    head, body = {"block": n, "arrays": {}}, b""
    for name, a in arrays.items():
        body += b"\0" * (-len(body) % 4)
        head["arrays"][name] = [a.dtype.str[1:], len(body), a.size]
        body += a.tobytes()
    text = json.dumps(head).encode()
    text += b" " * (-len(text) % 4)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(struct.pack("<I", len(text)) + text + body)
    print(f"{len(nodes)} nodes, {len(edges)} edges, {OUT.stat().st_size / 1024:.0f} KB")
    print("bounds", p.min(0).round(2), p.max(0).round(2), "lobes", np.bincount(lobe))
    for nm, v in (("left", left), ("right", right), ("cb", cb), ("stem", stem)):
        print(nm, v.min(0).round(), v.max(0).round())


if __name__ == "__main__":
    main(sys.argv[1])
