#!/usr/bin/env python3
"""MakeHuman (CC0) bazasidan yengil 3D manken yasaydi: skelet, vaznlar va mushaklar xaritasi bilan.
Ishlatish: python3 build_body.py <makehuman fayllari papkasi> <chiqish.json>
Kerakli fayllar: base.obj, default.mhskel, default_weights.mhw va *.target (makehumancommunity/makehuman, data/)."""
import base64, json, pathlib, sys
import numpy as np
from scipy import sparse

src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
V, F, g = [], [], None
for l in open(src / "base.obj"):
    if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith("g "): g = l.split()[1]
    elif l.startswith("f ") and g == "body": F.append([int(p.split("/")[0]) - 1 for p in l.split()[1:]])
V = np.array(V)
def target(name, k):
    for l in open(src / name):
        if l.startswith("#") or not l.strip(): continue
        i, x, y, z = l.split(); V[int(i)] += k * np.array([float(x), float(y), float(z)])
target("caucasian-male-young.target", .5); target("asian-male-young.target", .5)
target("universal-male-young-maxmuscle-averageweight.target", .62)
target("male-young-averagemuscle-averageweight-idealproportions.target", .7)

skel = json.load(open(src / "default.mhskel")); W = json.load(open(src / "default_weights.mhw"))["weights"]
J = lambda n: V[skel["joints"][n]].mean(0)
head = lambda b: J(skel["bones"][b]["head"]); tail = lambda b: J(skel["bones"][b]["tail"])

BONES = ["hips", "spine", "chest", "neck", "head"]
PARENT = {"hips": None, "spine": "hips", "chest": "spine", "neck": "chest", "head": "neck"}
for s in "LR":
    for b, p in [("clav", "chest"), ("arm", "clav"), ("fore", "arm"), ("twist", "fore"), ("hand", "twist"), ("fing1", "hand"), ("fing2", "fing1"),
                 ("thigh", "hips"), ("shin", "thigh"), ("foot", "shin"), ("toes", "foot")]:
        BONES.append(b + s); PARENT[b + s] = p + s if p not in ("chest", "hips") else p
def to_bone(n):
    s = n[-1] if n.endswith((".L", ".R")) else ""
    b = n[:-2] if s else n
    if b in ("root", "pelvis"): return "hips"
    if b in ("spine05", "spine04"): return "spine"
    if b in ("spine03", "spine02", "spine01", "breast"): return "chest"
    if b == "clavicle": return "clav" + s
    if b in ("shoulder01", "upperarm01", "upperarm02"): return "arm" + s
    if b == "lowerarm01": return "fore" + s
    if b == "lowerarm02": return "twist" + s
    if b in ("wrist",) or b.startswith("metacarpal") or b.startswith("finger1"): return "hand" + s
    if b.startswith("finger"): return ("fing1" if b.endswith("-1") else "fing2") + s
    if b.startswith("upperleg"): return "thigh" + s
    if b.startswith("lowerleg"): return "shin" + s
    if b == "foot": return "foot" + s
    if b.startswith("toe"): return "toes" + s
    if b in ("neck01", "neck02"): return "neck"
    return "head"
sw = np.zeros((len(V), len(BONES)))
for n, lst in W.items():
    k = BONES.index(to_bone(n))
    for i, w in lst: sw[i, k] += w

pos = {"hips": (head("upperleg01.L") + head("upperleg01.R")) / 2, "spine": head("spine05"), "chest": head("spine03"), "neck": head("neck01"), "head": head("head")}
pos["hips"][1] += .15
for s in "LR":
    m = lambda b: head(f"{b}.{s}")
    pos |= {"clav"+s: m("clavicle"), "arm"+s: m("upperarm01"), "fore"+s: m("lowerarm01"), "twist"+s: m("lowerarm02"), "hand"+s: m("wrist"),
            "fing1"+s: np.mean([m(f"finger{i}-1") for i in (2,3,4,5)], 0), "fing2"+s: np.mean([m(f"finger{i}-2") for i in (2,3,4,5)], 0),
            "thigh"+s: m("upperleg01"), "shin"+s: m("lowerleg01"), "foot"+s: m("foot"), "toes"+s: np.mean([m(f"toe{i}-1") for i in (1,2,3)], 0)}
tips = {"fingtip"+s: np.mean([tail(f"finger{i}-3.{s}") for i in (2,3,4,5)], 0) for s in "LR"}
tips |= {"thumb"+s: tail(f"finger1-3.{s}") for s in "LR"}

used = np.unique(np.concatenate([np.array(f) for f in F])); remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
P = V[used].copy(); S = sw[used]; T = []
for f in F:
    f = [remap[i] for i in f]; T.append(f[:3])
    if len(f) == 4: T.append([f[0], f[2], f[3]])
T = np.array(T); n = len(P)
e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float)
L = sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A

# birlik: metr, oyoq osti y=0
lo, hi = P[:, 1].min(), P[:, 1].max(); k = 1.76 / (hi - lo)
cx = pos["hips"].copy()
def norm(p): q = (np.asarray(p) - [0, lo, 0]) * k; return q
P = norm(P); pos = {b: norm(p) for b, p in pos.items()}; tips = {b: norm(p) for b, p in tips.items()}

# yuzni silliqlash: neytral manken (aniq odamga o'xshamasin)
fw = np.clip((P[:, 1] - (pos["head"][1] + .01)) / .05, 0, 1)[:, None]
for _ in range(60): P = P * (1 - fw * .6) + (L @ P) * (fw * .6)

ff = np.clip(((pos['footL'][1] + .01) - P[:, 1]) / .02, 0, 1)[:, None]
for _ in range(14): P = P * (1 - ff * .5) + (L @ P) * (ff * .5)

def normals(P):
    N = np.zeros_like(P); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for i in range(3): np.add.at(N, T[:, i], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
N = normals(P); Ns = N.copy()
for _ in range(6): Ns = L @ Ns
Ns /= np.linalg.norm(Ns, axis=1, keepdims=True)

# ---- Mushaklar xaritasi ----
MUS = ["chest", "back", "shoulders", "biceps", "triceps", "quads", "hamstrings", "glutes", "calves", "core"]
M = np.zeros((n, len(MUS)))
x, y, z = P.T; ax = np.abs(x); nz = Ns[:, 2]; ny = Ns[:, 1]
st = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
bw = lambda *b: sum(S[:, BONES.index(i)] for i in b)
torso = bw("hips", "spine", "chest", "neck", "clavL", "clavR"); arm = bw("armL", "armR"); fore = bw("foreL", "foreR"); thigh = bw("thighL", "thighR"); shin = bw("shinL", "shinR")
Y = {b: pos[b][1] for b in pos}; shoulderY = Y["armL"]; hipY = Y["thighL"]; kneeY = Y["shinL"]; ankY = Y["footL"]
armax = pos["armL"][0]
along = np.zeros(n)
for s in "LR":
    a, b = pos["arm"+s], pos["fore"+s]; d = b - a; sel = x > 0 if a[0] > 0 else x <= 0
    along[sel] = ((P[sel] - a) @ d) / (d @ d)
nipple = Y["chest"] + (Y["neck"] - Y["chest"]) * .42
M[:, 0] = st(-.05, .25, nz) * st(nipple - .075, nipple - .045, y) * st(shoulderY + .045, shoulderY + .005, y) * st(.004, .02, ax) * (torso + arm * st(.22, .05, along)) * st(armax + .02, armax - .03, ax)
M[:, 1] = st(.05, -.3, nz) * st(Y["spine"] - .02, Y["spine"] + .04, y) * st(Y["neck"] + .07, Y["neck"] + .02, y) * (torso + arm * st(.12, -.02, along))
sh = (arm + bw("clavL", "clavR") * st(armax - .05, armax - .015, ax)) * st(.62, .42, along) * st(armax - .055, armax - .02, ax)
M[:, 2] = sh * st(-.75, -.2, ny)
armN = np.zeros(n); 
for s in "LR":
    a, b = pos["arm"+s], pos["fore"+s]; d = (b - a) / np.linalg.norm(b - a); f = np.array([0, 0, 1.]) - d * d[2]; f /= np.linalg.norm(f)
    sel = (x > 0) == (a[0] > 0); armN[sel] = Ns[sel] @ f
band = st(.38, .55, along) * (arm + fore * st(1.05, .97, along))
M[:, 3] = st(.0, .3, armN) * band * st(1.03, .93, along)
M[:, 4] = st(-.02, -.3, armN) * st(.3, .5, along) * (arm + fore * .3) * st(1.0, .86, along)
tb = st(kneeY + .045, kneeY + .09, y) * st(hipY + .06, hipY - .02, y)
M[:, 5] = st(-.1, .2, nz + .35 * np.sign(x) * Ns[:, 0]) * tb * thigh * st(.03, .06, ax)
M[:, 6] = st(.0, -.3, nz) * st(kneeY + .03, kneeY + .08, y) * st(hipY - .06, hipY - .11, y) * thigh
M[:, 7] = st(.05, -.25, nz) * st(hipY - .11, hipY - .06, y) * st(hipY + .135, hipY + .09, y) * (bw("hips") + thigh) * st(.006, .02, ax)
M[:, 8] = st(.25, -.1, nz) * st(kneeY - .30, kneeY - .22, y) * st(kneeY - .02, kneeY - .06, y) * shin
M[:, 9] = st(-.25, .1, nz) * st(hipY + .035, hipY + .075, y) * st(nipple - .06, nipple - .10, y) * torso
for _ in range(2): M = .5 * M + .5 * (L @ M)
M = np.clip(M, 0, 1)

# kiyim: shorti (qorong'iroq rang)
cloth = st(hipY - .20, hipY - .19, y) * st(hipY + .10, hipY + .09, y) * np.clip(bw("hips") + thigh + bw("spine"), 0, 1) * (1 - np.clip(bw("handL","handR","fing1L","fing1R","fing2L","fing2R","twistL","twistR") * 3, 0, 1))
shoes = st(ankY + .015, ankY + .005, y) * np.clip(bw("footL", "footR", "toesL", "toesR", "shinL", "shinR"), 0, 1)
ext = np.stack([cloth, shoes], 1)

top = np.argsort(-S, 1)[:, :4]; wt = np.take_along_axis(S, top, 1); wt /= wt.sum(1, keepdims=True)
wq = np.round(wt * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
lo3, hi3 = P.min(0), P.max(0)
res = dict(license="MakeHuman base mesh, CC0 1.0", count=n, min=lo3.tolist(), max=hi3.tolist(),
  pos=b64(np.round((P - lo3) / (hi3 - lo3) * 65535).astype("<u2")), index=b64(T.astype("<u2")),
  skinIndex=b64(top.astype("u1")), skinWeight=b64(wq.astype("u1")),
  mus=b64(np.round(np.concatenate([M, ext], 1) * 255).astype("u1")), muscles=MUS,
  bones=[dict(name=b, parent=PARENT[b], pos=np.round(pos[b], 5).tolist()) for b in BONES], tips={k: np.round(v, 5).tolist() for k, v in tips.items()})
json.dump(res, open(out, "w"), separators=(",", ":"))
print("verts", n, "tris", len(T), "KB", len(json.dumps(res)) // 1024)
for b in BONES: print(b, np.round(pos[b], 3))
print({k: np.round(v, 3).tolist() for k, v in tips.items()}, "coverage", dict(zip(MUS, (M > .5).sum(0))))
