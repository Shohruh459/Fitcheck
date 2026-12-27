// Manken skeleti: gavda FK bilan, qo'l va oyoqlar IK bilan boshqariladi. Birlik: metr. +Z old tomon, +X mankenning chap tomoni.
import * as THREE from 'three';
import male from '../body.json';
import female from '../body_female.json';

const FEMALE = window.FIT_SEX === 'female', body = FEMALE ? female : male;

const V = (a) => new THREE.Vector3(...a);
const D = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const rest = {}; body.bones.forEach((b) => (rest[b.name] = V(b.pos)));
const tips = {}; for (const k in body.tips) tips[k] = V(body.tips[k]);
export const REST = rest;

function basis(d, h) { // d yo'nalish, h unga tik o'q
  const a = d.clone().normalize(), b = h.clone().addScaledVector(a, -h.dot(a)).normalize();
  return new THREE.Matrix4().makeBasis(a, b, new THREE.Vector3().crossVectors(a, b));
}
const rotBetween = (d0, h0, d1, h1) =>
  new THREE.Quaternion().setFromRotationMatrix(basis(d1, h1).multiply(basis(d0, h0).transpose()));
const euler = (r = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D, r[1] * D, r[2] * D, 'YXZ'));

const side = {};
for (const s of ['L', 'R']) {
  const u0 = rest['fore' + s].clone().sub(rest['arm' + s]), f0 = rest['hand' + s].clone().sub(rest['fore' + s]);
  const hd0 = rest['fing1' + s].clone().sub(rest['hand' + s]).normalize();
  const th0 = tips['thumb' + s].clone().sub(rest['hand' + s]); th0.addScaledVector(hd0, -th0.dot(hd0)).normalize();
  const palm0 = new THREE.Vector3().crossVectors(hd0, th0).multiplyScalar(s === 'L' ? 1 : -1);
  const grip0 = hd0.clone().multiplyScalar(0.085).addScaledVector(palm0, 0.032);
  const t0 = rest['shin' + s].clone().sub(rest['thigh' + s]), s0 = rest['foot' + s].clone().sub(rest['shin' + s]);
  side[s] = { u0, f0, hu0: new THREE.Vector3().crossVectors(u0, f0).normalize(), hd0, th0, palm0, grip0, L1: u0.length(), L2: f0.length(),
    t0, s0, hl0: new THREE.Vector3().crossVectors(Z, t0).normalize(), hs0: new THREE.Vector3().crossVectors(Z, s0).normalize(), T1: t0.length(), T2: s0.length() };
}

export function buildBody() {
  const g = new THREE.BufferGeometry(), n = body.count;
  const q = new Uint16Array(bytes(body.pos).buffer), pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pos[i] = body.min[i % 3] + (q[i] / 65535) * (body.max[i % 3] - body.min[i % 3]);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(body.index).buffer), 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(bytes(body.skinIndex), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(bytes(body.skinWeight), 4, true));
  const m = bytes(body.mus);
  const ch = body.channels || 12, ib = new THREE.InterleavedBuffer(m, ch);
  for (let k = 0; k < 3; k++) g.setAttribute('m' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4, true));
  g.setAttribute('m3', ch > 12 ? new THREE.InterleavedBufferAttribute(ib, 4, 12, true) : new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); // ko'ylak, ro'mol
  g.computeVertexNormals();

  const uniforms = { uMus: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uCloth: { value: new THREE.Color(FEMALE ? '#2b3f47' : '#1d2f2a') }, uShoe: { value: new THREE.Color(FEMALE ? '#dfe7e4' : '#0f1917') }, uTop: { value: new THREE.Color('#5f8c94') }, uScarf: { value: new THREE.Color('#2f5560') } };
  const mat = new THREE.MeshStandardMaterial({ color: '#a9b3ad', roughness: 0.72, metalness: 0.02 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 m0;attribute vec4 m1;attribute vec4 m2;attribute vec4 m3;varying vec4 vM0;varying vec4 vM1;varying vec4 vM2;varying vec4 vM3;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM0=m0;vM1=m1;vM2=m2;vM3=m3;');
    const lines = Array.from({ length: 10 }, (_, i) => {
      const c = `vM${Math.floor(i / 4)}.${'xyzw'[i % 4]}`;
      return `{float w=smoothstep(.35,.62,${c})*uMus[${i}].w;base=mix(base,uMus[${i}].rgb,w);gl+=uMus[${i}].rgb*w*.10;}`;
    }).join('\n');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uMus[10];uniform vec3 uCloth;uniform vec3 uShoe;uniform vec3 uTop;uniform vec3 uScarf;varying vec4 vM0;varying vec4 vM1;varying vec4 vM2;varying vec4 vM3;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 base=diffuseColor.rgb;vec3 gl=vec3(0.);
        base=mix(base,uCloth,smoothstep(.45,.55,vM2.z));base=mix(base,uShoe,smoothstep(.45,.55,vM2.w));
        base=mix(base,uTop,smoothstep(.45,.55,vM3.x));base=mix(base,uScarf,smoothstep(.45,.55,vM3.y));
        ${lines}
        diffuseColor.rgb=base;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;');
  };

  const bones = {}, list = [];
  body.bones.forEach((b) => { const o = new THREE.Bone(); o.name = b.name; o.position.copy(rest[b.name]); bones[b.name] = o; list.push(o); });
  const mesh = new THREE.SkinnedMesh(g, mat);
  const root = new THREE.Group(); list.forEach((b) => root.add(b)); // hamma suyak dunyo koordinatasida (ota-bolasiz)
  root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = true;
  return { root, mesh, bones, uniforms };
}

const mir = (v, s) => (s === 'L' ? V(v) : new THREE.Vector3(-v[0], v[1], v[2]));

/** Bir pozani suyaklarga qo'yadi va nuqtalarni (ushlash joyi, tizza...) qaytaradi. */
export function applyPose(rigB, p) {
  const P = {}, R = {};
  const child = (n, par, q) => { P[n] = rest[n].clone().sub(rest[par]).applyQuaternion(R[par]).add(P[par]); R[n] = q; };
  R.hips = euler(p.hr); P.hips = V(p.h || [0, 0.957, 0]);
  const torso = () => {
    child('spine', 'hips', R.hips.clone().multiply(euler(p.sp)));
    child('chest', 'spine', R.spine.clone().multiply(euler(p.ch)));
    child('neck', 'chest', R.chest.clone().multiply(euler(p.nk)));
    child('head', 'neck', R.neck.clone().multiply(euler(p.hd || p.nk)));
  };
  torso();
  if (p.anchor) { P.hips.add(V(p.anchor.at).sub(P[p.anchor.b])); torso(); }
  const toChest = (v) => v.sub(rest.chest).applyQuaternion(R.chest).add(P.chest);
  const pt = { chest: P.chest.clone(), head: P.head.clone(), hips: P.hips.clone(), Rchest: R.chest.clone(), Rhips: R.hips.clone() };

  for (const s of ['L', 'R']) {
    const S = side[s], a = (s === 'R' && p.armR) || p.arm || {}, sg = s === 'L' ? 1 : -1;
    const own = s === 'R' && p.armR ? (v) => V(v) : (v) => mir(v, s);
    const cl = a.clav || [0, 0]; // [ko'tarilish, oldinga]
    child('clav' + s, 'chest', R.chest.clone().multiply(euler([0, -sg * cl[1], sg * cl[0]])));
    child('arm' + s, 'clav' + s, null);
    const A = P['arm' + s], pole = a.pole ? own(a.pole) : new THREE.Vector3(sg * 0.4, -0.6, -0.7);
    if (a.local) pole.applyQuaternion(R.chest);
    let u, f, W, handR;
    const orient = (fd) => { // qo'l panjasi yo'nalishi
      let hd, th;
      if (a.flat) { hd = own(a.flat[0]).normalize(); const pn = own(a.flat[1]).normalize(); th = new THREE.Vector3().crossVectors(pn, hd).multiplyScalar(sg); }
      else {
        th = a.thumb ? own(a.thumb) : new THREE.Vector3(0, 0, 1);
        if (a.local || a.thumbLocal) th.applyQuaternion(R.chest);
        th.normalize(); hd = fd.clone().normalize(); 
        if (a.free) th.addScaledVector(hd, -th.dot(hd)).normalize(); else hd.addScaledVector(th, -hd.dot(th)).normalize();
      }
      return rotBetween(S.hd0, S.th0, hd, th);
    };
    const solve = (target) => {
      const d = target.clone().sub(A); let L = d.length(); const mx = (S.L1 + S.L2) * 0.995;
      if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < 0.09) { d.setLength(0.09); L = 0.09; }
      const dn = d.clone().normalize(), pp = pole.clone().addScaledVector(dn, -pole.dot(dn)).normalize();
      const c = (S.L1 ** 2 + L * L - S.L2 ** 2) / (2 * S.L1 * L), sn = Math.sqrt(Math.max(0, 1 - c * c));
      u = dn.clone().multiplyScalar(c).addScaledVector(pp, sn).multiplyScalar(S.L1); W = A.clone().add(d); f = W.clone().sub(A).sub(u);
      return new THREE.Vector3().crossVectors(pp, dn).normalize();
    };
    let h;
    if (a.u) {
      u = own(a.u).normalize(); f = own(a.f || a.u).normalize();
      if (a.local) { u.applyQuaternion(R.chest); f.applyQuaternion(R.chest); }
      h = new THREE.Vector3().crossVectors(u, f); if (h.length() < 0.05) h = new THREE.Vector3().crossVectors(pole, u); h.normalize();
      u.multiplyScalar(S.L1); f.multiplyScalar(S.L2); handR = orient(f);
    } else {
      let G = own(a.g || a.w || [0.28, 0.9, 0.05]); if (a.local) toChest(G);
      if (a.w) { h = solve(G); handR = orient(f); }
      else { handR = orient(G.clone().sub(A)); for (let i = 0; i < 5; i++) { h = solve(G.clone().sub(S.grip0.clone().applyQuaternion(handR))); handR = orient(f); } }
    }
    R['arm' + s] = rotBetween(S.u0, S.hu0, u, h); P['fore' + s] = A.clone().add(u);
    R['fore' + s] = rotBetween(S.f0, S.hu0, f, h);
    P['hand' + s] = P['fore' + s].clone().add(f); P['twist' + s] = P['fore' + s].clone().addScaledVector(f, 0.5);
    const thW = S.th0.clone().applyQuaternion(handR), fn = f.clone().normalize();
    const tw = Math.abs(thW.dot(fn)) > 0.95 ? R['fore' + s] : rotBetween(S.f0, S.th0, f, thW);
    R['twist' + s] = R['fore' + s].clone().slerp(tw, 0.7); R['hand' + s] = handR;
    const curl = a.curl ?? (a.flat ? 4 : 62), ax = new THREE.Vector3().crossVectors(S.hd0, S.palm0).normalize();
    child('fing1' + s, 'hand' + s, handR.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ax, curl * D)));
    child('fing2' + s, 'fing1' + s, handR.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ax, curl * 2.3 * D)));
    pt['grip' + s] = P['hand' + s].clone().add(S.grip0.clone().applyQuaternion(handR)); pt['thumb' + s] = thW; pt['wrist' + s] = P['hand' + s].clone();
    pt['elbow' + s] = P['fore' + s].clone(); pt['palm' + s] = S.palm0.clone().applyQuaternion(handR); pt['shoulder' + s] = A.clone();

    // ---- oyoq ----
    const l = (s === 'R' && p.legR) || p.leg || {}, ownL = s === 'R' && p.legR ? (v) => V(v) : (v) => mir(v, s);
    child('thigh' + s, 'hips', null);
    const H = P['thigh' + s], kp = l.pole ? ownL(l.pole) : new THREE.Vector3(sg * 0.12, 0, 1);
    const fr = l.hipFrame ? R.hips.clone() : new THREE.Quaternion();
    if (l.hipFrame) kp.applyQuaternion(R.hips);
    const fy = (l.yaw ?? 8) * sg;
    const footR = fr.clone().multiply(euler([l.pitch || 0, fy, 0]));
    let An;
    if (l.ball) { // oyoq uchi joyida, tovon ko'tariladi
      An = ownL(l.ball).add(rest['foot' + s].clone().sub(rest['toes' + s]).applyQuaternion(footR));
    } else An = ownL(l.a || [0.13, 0.072, 0]);
    let t, sh;
    if (l.t) { t = ownL(l.t).normalize(); sh = ownL(l.s || l.t).normalize(); if (l.hipFrame) { t.applyQuaternion(R.hips); sh.applyQuaternion(R.hips); } t.multiplyScalar(S.T1); sh.multiplyScalar(S.T2); }
    else {
      const d = An.clone().sub(H); let L = d.length(); const mx = (S.T1 + S.T2) * 0.998; if (L > mx) { d.multiplyScalar(mx / L); L = mx; }
      const dn = d.clone().normalize(), pp = kp.clone().addScaledVector(dn, -kp.dot(dn)).normalize();
      const c = Math.min(1, (S.T1 ** 2 + L * L - S.T2 ** 2) / (2 * S.T1 * L)), sn = Math.sqrt(Math.max(0, 1 - c * c));
      t = dn.multiplyScalar(c).addScaledVector(pp, sn).multiplyScalar(S.T1); sh = d.clone().sub(t);
    }
    // tizza faqat bir tomonga bukiladi: o'q bukilishdan olinadi, oyoq deyarli to'g'ri bo'lsa tizza yo'nalishidan
    let hl = new THREE.Vector3().crossVectors(t, sh); if (hl.length() < 0.06 * S.T1 * S.T2) hl = new THREE.Vector3().crossVectors(kp, t); hl.normalize();
    R['thigh' + s] = rotBetween(S.t0, S.hl0, t, hl); P['shin' + s] = H.clone().add(t);
    R['shin' + s] = rotBetween(S.s0, S.hs0, sh, hl); P['foot' + s] = P['shin' + s].clone().add(sh);
    R['foot' + s] = l.follow !== undefined ? R['shin' + s].clone().multiply(euler([l.follow, 0, 0])) : footR;
    child('toes' + s, 'foot' + s, R['foot' + s].clone().multiply(euler([-(l.toe || 0), 0, 0])));
    pt['ankle' + s] = P['foot' + s].clone(); pt['knee' + s] = P['shin' + s].clone(); pt['shinDir' + s] = sh.clone().normalize(); pt['foot' + s] = P['toes' + s].clone();
  }
  for (const n in rigB.bones) { rigB.bones[n].position.copy(P[n]); rigB.bones[n].quaternion.copy(R[n] || R.hips); }
  return pt;
}
