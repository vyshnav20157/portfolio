"""Pick the mesh nodes that the splash neuron grows along.

Run from the repo root:  python scripts/build_splash.py

Prints a base64 string for the atob(...) call in index.html: three bytes per
point (screen x, screen y, depth), as the brain looks from its left side.
"""

import base64
import json
import struct

import numpy as np

raw = open("public/models/scene.bin", "rb").read()
size = struct.unpack("<I", raw[:4])[0]
head = json.loads(raw[4 : 4 + size])
kinds = {"i2": "<i2", "u2": "<u2", "u1": "u1"}
get = lambda k: np.frombuffer(raw, kinds[head["arrays"][k][0]], head["arrays"][k][2], 4 + size + head["arrays"][k][1])

node = get("position").reshape(-1, 3)[get("node")] / 20000.0
view = np.stack([node[:, 2], node[:, 1], -node[:, 0]], 1)
keep = []
for i in np.argsort(-view[:, 2]):  # outermost first, so the far side never shows
    if view[i, 2] < -0.02:
        break
    if all(np.hypot(*(view[i, :2] - view[j, :2])) > 0.082 for j in keep):
        keep.append(i)
print(base64.b64encode(np.clip(np.round(view[keep] * 80) + 128, 0, 255).astype(np.uint8).tobytes()).decode())
