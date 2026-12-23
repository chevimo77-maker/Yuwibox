// Escena del producto. Usa la geometría real del diseño (parts.json, en mm, Z hacia arriba).
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export const PEOPLE = [
  {id: 'abuelo', es: 'Abuelo', en: 'Grandpa', bg: '#fff1c9'},
  {id: 'abuela', es: 'Abuela', en: 'Grandma', bg: '#ffd9d2'},
  {id: 'tia', es: 'Tía', en: 'Aunt', bg: '#cfeee0'},
];
const DIAL = [0, -24.5, 0];

/* ---------- retratos de la pantalla ---------- */
function portrait(g, who, name, state, t) {
  const W = 980, H = 736, p = PEOPLE.find(x => x.id === who);
  const oval = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const line = (w, c, f) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
  g.fillStyle = p.bg; g.fillRect(0, 0, W, H);
  const S = {
    abuelo: {skin: '#f3b98f', dark: '#e29f73', top: '#3f8a57', hair: '#c9ced6'},
    abuela: {skin: '#e9ad86', dark: '#d8946a', top: '#7b4fa3', hair: '#e7e9ee'},
    tia: {skin: '#a9693f', dark: '#8f5430', top: '#f0a92b', hair: '#2b1b16'},
  }[who];
  const x = 440, wave = state === 'reply' ? Math.sin(t * 9) * .22 : 0;
  if (who === 'tia') { for (const [a, b, r] of [[-150, 250, 95], [-165, 370, 90], [150, 250, 95], [165, 370, 90], [-85, 160, 100], [85, 160, 100], [0, 130, 105]]) oval(x + a, b, r, r, S.hair); }
  if (who === 'abuela') { oval(x, 92, 68, 60, S.hair); oval(x, 250, 176, 172, S.hair); }
  // hombros y brazo que saluda
  g.fillStyle = S.top; g.beginPath(); g.moveTo(x - 265, H); g.bezierCurveTo(x - 260, 560, x - 130, 520, x, 520); g.bezierCurveTo(x + 130, 520, x + 260, 560, x + 265, H); g.fill();
  g.save(); g.translate(x + 235, 640); g.rotate(wave);
  line(86, S.top, () => { g.moveTo(-10, 60); g.quadraticCurveTo(80, 40, 110, -80); });
  oval(122, -165, 50, 56, S.skin);
  for (const [a, b, r] of [[82, -215, -.35], [108, -238, -.1], [138, -238, .14], [164, -216, .4]]) oval(a, b, 15, 40, S.skin, r);
  oval(70, -158, 15, 34, S.skin, -1); g.restore();
  // cuello, orejas y cara
  g.fillStyle = S.dark; g.fillRect(x - 52, 440, 104, 90); oval(x, 528, 56, 26, S.dark);
  if (who === 'abuelo') { g.fillStyle = '#eef1f6'; g.beginPath(); g.moveTo(x - 78, 512); g.lineTo(x, 590); g.lineTo(x + 78, 512); g.lineTo(x + 42, 500); g.lineTo(x, 545); g.lineTo(x - 42, 500); g.fill(); }
  oval(x - 158, 330, 30, 40, S.dark); oval(x + 158, 330, 30, 40, S.dark);
  if (who === 'abuelo') { oval(x - 158, 262, 44, 62, S.hair, .2); oval(x + 158, 262, 44, 62, S.hair, -.2); }
  oval(x, 310, 160, 176, S.skin);
  if (who === 'abuela') { g.fillStyle = S.hair; g.beginPath(); g.moveTo(x - 166, 290); g.bezierCurveTo(x - 165, 120, x - 30, 110, x + 10, 150); g.bezierCurveTo(x + 60, 110, x + 170, 150, x + 166, 290); g.bezierCurveTo(x + 130, 220, x + 60, 210, x + 10, 190); g.bezierCurveTo(x - 60, 215, x - 130, 225, x - 166, 290); g.fill(); }
  if (who === 'tia') { g.fillStyle = S.hair; g.beginPath(); g.ellipse(x, 215, 160, 88, 0, Math.PI, 0); g.fill(); oval(x - 160, 420, 15, 15, '#f7d35b'); oval(x + 160, 420, 15, 15, '#f7d35b'); }
  oval(x - 98, 372, 32, 20, '#ef8f7c66'); oval(x + 98, 372, 32, 20, '#ef8f7c66');
  oval(x - 62, 315, 15, 19, '#2a1d1a'); oval(x + 62, 315, 15, 19, '#2a1d1a'); oval(x - 57, 308, 5, 6, '#fff'); oval(x + 67, 308, 5, 6, '#fff');
  const brow = who === 'tia' ? S.hair : '#aeb4be';
  line(12, brow, () => { g.moveTo(x - 92, 262); g.quadraticCurveTo(x - 62, 244, x - 34, 260); g.moveTo(x + 34, 260); g.quadraticCurveTo(x + 62, 244, x + 92, 262); });
  if (who !== 'tia') line(9, who === 'abuelo' ? '#4c4540' : '#b0344e', () => { g.arc(x - 62, 316, 50, 0, 7); g.moveTo(x + 112, 316); g.arc(x + 62, 316, 50, 0, 7); g.moveTo(x - 12, 312); g.quadraticCurveTo(x, 302, x + 12, 312); });
  oval(x, 366, 22, 17, S.dark);
  const open = state === 'reply' ? 20 + 12 * Math.abs(Math.sin(t * 11)) : 24;
  g.fillStyle = '#8c2f33'; g.beginPath(); g.moveTo(x - 48, 412); g.quadraticCurveTo(x, 412 + open * 2.2, x + 48, 412); g.closePath(); g.fill();
  if (who === 'abuelo') { g.fillStyle = '#dfe3ea'; g.beginPath(); g.moveTo(x, 384); g.bezierCurveTo(x - 40, 372, x - 92, 390, x - 98, 424); g.bezierCurveTo(x - 60, 420, x - 28, 420, x, 408); g.bezierCurveTo(x + 28, 420, x + 60, 420, x + 98, 424); g.bezierCurveTo(x + 92, 390, x + 40, 372, x, 384); g.fill(); }
  // nombre y onda de voz
  g.font = '600 64px Poppins, sans-serif'; g.textBaseline = 'middle';
  if (state === 'rec') {
    g.fillStyle = '#0b7d45'; g.fillRect(0, H - 150, W, 150); g.fillStyle = '#fff';
    for (let i = 0; i < 25; i++) { const h = 18 + 78 * Math.abs(Math.sin(i * 1.7 + t * 7) * Math.sin(i * .6 + t * 3.1)); g.beginPath(); g.roundRect(64 + i * 35, H - 75 - h / 2, 17, h, 9); g.fill(); }
    g.lineWidth = 26; g.strokeStyle = '#19c46f'; g.strokeRect(0, 0, W, H);
  } else { const w = g.measureText(name).width; g.fillStyle = '#10204aee'; g.beginPath(); g.roundRect(36, H - 126, w + 64, 92, 46); g.fill(); g.fillStyle = '#fff'; g.fillText(name, 68, H - 78); }
}

const b64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
export function geometry(d) {
  const g = new THREE.BufferGeometry(), q = b64(d.p, Int16Array), p = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) p[i] = q[i] / 400;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b64(d.n, Int8Array), 3, true));
  g.setIndex(new THREE.BufferAttribute(b64(d.i, Uint16Array), 1)); return g;
}
export const mats = () => ({
  body: new THREE.MeshPhysicalMaterial({color: '#74b6e8', roughness: .58, sheen: .25, sheenRoughness: .6, sheenColor: '#ffffff'}),
  knob: new THREE.MeshPhysicalMaterial({color: '#1f45cf', roughness: .42, clearcoat: .12, clearcoatRoughness: .5}),
  ring: new THREE.MeshStandardMaterial({color: '#dcebe8', roughness: .5, emissive: '#12e07a', emissiveIntensity: 0}),
  black: new THREE.MeshStandardMaterial({color: '#0d0f12', roughness: .5}),
  tpu: new THREE.MeshStandardMaterial({color: '#1b2f63', roughness: .9}),
});

export function createScene(canvas, parts, opt = {}) {
  const R = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.still});
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .94; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(R);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const cam = new THREE.PerspectiveCamera(24, 1, 10, 2000);
  const key = new THREE.DirectionalLight('#fff4e2', 2.3); key.position.set(-120, 210, 60); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 14; key.shadow.blurSamples = 20; key.shadow.bias = -.0006;
  Object.assign(key.shadow.camera, {left: -110, right: 110, top: 110, bottom: -110, near: 50, far: 460}); scene.add(key);
  const glow = new THREE.PointLight('#19ff8c', 0, 60, 1.7); glow.position.set(0, 46, 24.5); scene.add(glow);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(104, 64), new THREE.ShadowMaterial({opacity: opt.shadow ?? .22})); floor.rotation.x = -Math.PI / 2; floor.position.y = -.6; floor.receiveShadow = true; scene.add(floor);

  const M = mats(), box = new THREE.Group(); box.rotation.x = -Math.PI / 2; scene.add(box);
  const add = (n, m, at = [0, 0, 0]) => { const o = new THREE.Mesh(geometry(parts[n]), m); o.position.set(...at); o.castShadow = o.receiveShadow = true; box.add(o); return o; };
  const O = {body: add('body', M.body), frame: add('screen_frame', M.black), ring: add('light_ring', M.ring, DIAL), knob: add('knob', M.knob, DIAL), b0: add('bands0', M.tpu, [0, -26, 0]), b1: add('bands0', M.tpu, [0, 26, 0])};
  const cv = document.createElement('canvas'); cv.width = 980; cv.height = 736; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(49.6, 37.3), new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); lcd.position.set(0, 19.9, 31.25); box.add(lcd);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(51, 38.8), new THREE.MeshPhysicalMaterial({color: '#fff', transparent: true, opacity: .07, roughness: .06, metalness: 0})); glass.position.set(0, 19.9, 33.7); box.add(glass);

  const st = {who: 0, state: 'idle', lang: 'es', turn: 0, turnTo: 0, press: 0, pressTo: 0, az: opt.az ?? -26, el: opt.el ?? 50, dist: opt.dist ?? 330, tx: 0, ty: 16, tz: 0, dx: 0, dy: 0};
  Object.assign(st, opt.view); let t = 0;
  const paint = () => { portrait(g2, PEOPLE[st.who].id, PEOPLE[st.who][st.lang], st.state, t); tex.needsUpdate = true; };
  const place = () => {
    const a = THREE.MathUtils.degToRad(st.az + st.dx), e = THREE.MathUtils.degToRad(st.el + st.dy), T = new THREE.Vector3(st.tx, st.ty, st.tz);
    cam.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(st.dist).add(T); cam.lookAt(T);
  };
  const size = (w, h, dpr = Math.min(devicePixelRatio, 2)) => { R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.zoom = Math.min(1, w / h / (opt.fit ?? 1)); cam.updateProjectionMatrix(); draw(); };
  const draw = () => {
    O.knob.rotation.z = -st.turn; O.knob.position.z = -st.press; M.ring.emissiveIntensity = Math.max(0, st.press) * 1.5; glow.intensity = Math.max(0, st.press) * 520;
    place(); R.render(scene, cam);
  };
  const step = dt => { // devuelve true mientras algo se mueve
    t += dt; const k = 1 - Math.exp(-dt * 13); st.turn += (st.turnTo - st.turn) * k; st.press += (st.pressTo - st.press) * (1 - Math.exp(-dt * 26));
    if (st.state !== 'idle') paint(); draw();
    return st.state !== 'idle' || Math.abs(st.turnTo - st.turn) > .002 || Math.abs(st.pressTo - st.press) > .004;
  };
  const ray = new THREE.Raycaster(), hit = (x, y) => { ray.setFromCamera(new THREE.Vector2(x, y), cam); return ray.intersectObjects([O.knob, O.body])[0]?.object === O.knob; };
  const dialAt = () => { const v = new THREE.Vector3(0, 50, 24.5).project(cam); return [v.x, v.y]; };
  paint(); document.fonts?.load?.('600 64px Poppins').then(() => { paint(); draw(); });
  return {st, size, draw, step, paint, hit, dialAt, THREE, scene, box, O, M, cam, R};
}
