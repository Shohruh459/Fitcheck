import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { applyPose, buildBody } from './rig.js';
import { Gear } from './gear.js';
import { MOVES } from './moves.js';

const MUS = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core'];
const post = (o) => { const s = JSON.stringify(o); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else if (window.parent !== window) window.parent.postMessage(s, '*'); };
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
scene.add(new THREE.HemisphereLight('#f2fffb', '#3a4a45', 1.05));
const key = new THREE.DirectionalLight('#fff4e6', 2.6); key.position.set(2.2, 4, 2.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.2, bottom: -1.8, near: 0.5, far: 10 }); scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#cfe4ee', 1.5); rim.position.set(-3, 2.5, -3); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(1.75, 72), new THREE.ShadowMaterial({ opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 72), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.07 })); disc.rotation.x = -Math.PI / 2; disc.position.y = -0.002; scene.add(disc);

const B = buildBody(); scene.add(B.root);
const gear = new Gear(scene);
const ctl = new OrbitControls(cam, renderer.domElement); ctl.enablePan = false; ctl.enableDamping = true; ctl.minPolarAngle = 0.15; ctl.maxPolarAngle = 1.62; ctl.rotateSpeed = 0.8;
let move = null, t = 0, playing = true, speed = 1, last = 0, dist = 4, center = new THREE.Vector3(0, 0.9, 0), idle = null, lastU = -1, spin = false;

const ease = (x) => x * x * (3 - 2 * x);
function phase(time) {
  if (!move) return [0, 0];
  if (move.hold) return [0.5 - 0.5 * Math.cos((time / 3.6) * Math.PI * 2), 0];
  if (move.loop) return [(time / move.loop) % 1, 0];
  const [a, b, c, d] = move.tempo, T = a + b + c + d; let x = time % T; const k = Math.floor(time / T);
  if (x < a) return [ease(x / a), k]; x -= a; if (x < b) return [1, k]; x -= b; if (x < c) return [1 - ease(x / c), k]; return [0, k];
}
function draw(u, k) { const p = applyPose(B, move ? move.pose(u, k) : idlePose(u)); gear.begin(); if (move && move.gear) move.gear(gear, p, u); gear.end(); return p; }
const idlePose = (u) => ({ h: [0, 0.957, 0], ch: [-0.6 * u, 0, 0], arm: { u: [0.3, -1, 0.02], f: [0.2, -1, 0.16], thumb: [-0.35, 0, 1], free: true, curl: 20, clav: [0.8 * u, 0] }, leg: { a: [0.14, 0.072, 0] } });

function frame() {
  const box = new THREE.Box3();
  for (const u of [0, 0.5, 1]) for (const k of move && !move.hold ? [0, 1] : [0]) { const p = draw(u, k); for (const n in p) if (p[n].isVector3 && !/thumb|palm|Dir/.test(n)) box.expandByPoint(p[n]); }
  box.expandByPoint(new THREE.Vector3(box.min.x, 0, box.min.z)); box.min.y = Math.min(0, box.min.y); box.max.y += 0.2; box.expandByVector(new THREE.Vector3(0.1, 0, 0.1));
  box.getCenter(center); const s = box.getSize(new THREE.Vector3());
  const [az, el] = move ? move.cam : [spinAz, 6]; const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
  const w = Math.abs(Math.cos(A)) * s.x + Math.abs(Math.sin(A)) * s.z, h = s.y * Math.cos(E) + Math.sin(E) * (Math.abs(Math.sin(A)) * s.x + Math.abs(Math.cos(A)) * s.z);
  const f = Math.tan((cam.fov * Math.PI) / 360); dist = Math.max(h / 2 / f, w / 2 / f / cam.aspect) * 1.1 + 0.5;
  cam.position.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)).multiplyScalar(dist).add(center);
  ctl.target.copy(center); ctl.minDistance = dist * 0.55; ctl.maxDistance = dist * 1.5; ctl.update();
  key.target.position.copy(center); key.position.set(center.x + 1.6, 4, center.z + 2.4); floor.position.set(center.x, 0, center.z); disc.position.set(center.x, -0.002, center.z);
  lastU = -1;
}
let spinAz = 18;
function setMuscles(map) { MUS.forEach((n, i) => { const c = map[n], v = B.uniforms.uMus.value[i]; if (!c) v.set(0, 0, 0, 0); else { const q = new THREE.Color(c[0]); v.set(q.r, q.g, q.b, c[1]); } }); }
const api = {
  show({ id, primary = [], secondary = [] }) { gear.clear(); move = MOVES[id] || null; t = 0; lastK = 0; spin = false; const mm = {}; secondary.forEach((x) => (mm[x] = ['#e58a5b', 0.75])); primary.forEach((x) => (mm[x] = ['#d5263a', 1])); setMuscles(mm); resize(); frame(); post({ type: 'shown', id, ok: !!move }); },
  body({ muscles = {}, az = 18 }) { const was = move; move = null; gear.clear(); spin = false; spinAz = az; setMuscles(muscles); if (was !== null || !idle) { resize(); idle = true; } frame(); post({ type: 'shown', id: 'body', ok: true }); },
  play({ on }) { playing = on; }, restart() { t = 0; lastK = 0; playing = true; }, speed({ v }) { speed = v; }, visible({ on }) { vis = on; },
  pose({ u, k = 0 }) { playing = false; lastU = u; const p = draw(u, k); renderer.render(scene, cam); return p; },
};
let vis = true, lastK = 0;
function resize() { const w = innerWidth || 1, h = innerHeight || 1; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); frame(); });
function onMsg(e) { try { const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; if (d && api[d.cmd]) api[d.cmd](d); } catch (x) { post({ type: 'error', message: String(x) }); } }
addEventListener('message', onMsg); document.addEventListener('message', onMsg);
window.fit = api; window.MOVES = MOVES;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!vis) return;
  if (playing) t += dt * speed; const [u, k] = playing || lastU < 0 ? phase(t) : [lastU, 0]; if (playing || lastU < 0) { draw(u, k); lastU = u; }
  if (move && playing && k > lastK) { lastK = k; post({ type: 'rep', n: k }); }
  ctl.update(); renderer.render(scene, cam);
}
resize(); if (window.FIT_INIT) onMsg({ data: window.FIT_INIT }); else api.body({}); requestAnimationFrame(tick); post({ type: 'ready' });
