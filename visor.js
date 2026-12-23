// Visor 3D del modelo completo: Modelo, Probar, Armar y Pruebas.
// modelo.json: mallas, caras y aristas en mm, Z hacia arriba. armar.json: pasos. pruebas.json: resultados de la simulación.
import * as THREE from 'three';
import {PEOPLE, portrait} from './retratos.js';
import {EN} from './textos.js';
const ingles = () => document.documentElement.lang === 'en', T = s => ingles() ? EN[s] ?? s : s;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
const ICON = {vista: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', separar: '<path d="M12 3l7 3.500-7 3.500-7-3.500zM5 12l7 3.500 7-3.500M5 17l7 3.500 7-3.500"/>', corte: '<path d="M12 2v20M9 6L4 8.500v8L9 19M15 5l5 3v8l-5 3"/>', pantalla: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500c5 4 5 13 0 17"/>', medir: '<path d="M3 16L16 3l5 5L8 21zM7 12l2.500 2.500M10.500 8.500L12 10M14 5l2.500 2.500"/>', girar: '<path d="M6 3l13 7-6 2-2 6z"/>', mover: '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>', caja: '<path d="M4 4h12v12H4zM16 16l5 5" stroke-dasharray="3 2"/>'};
const svg = k => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg>`;
const VISTAS = {Frente: [0, 0], Derecha: [90, 0], Atrás: [180, 0], Izquierda: [-90, 0], Arriba: [0, 89.99], Abajo: [0, -89.99]};
const LEJOS = {knob: [78], cushion: [100], window: [62], screen_frame: [50], lcd: [36], light_ring: [56], led_ring: [44], encoder_shaft: [62], bracket: [32], encoder: [24], flange: [66], lid: [-62], atom: [-30], foam: [0, 40], bands: [-80], inserts: [-18, 30], retainers: [-28, 30], lid_screws: [-38, 30], lcd_screws: [30, 26], bracket_screws: [30, 26], flange_screws: [60, 14]};
const PALETA = ['#a3b5d6', '#c3cf8a', '#d8a0b4', '#ae9ae0', '#8f9aa8', '#7fc4b5', '#e0c27a', '#d19a6c', '#8bb8e0', '#a0d070', '#74b38a', '#e08a7a', '#b8b0a0', '#c79ad6', '#d6d08a', '#94a7e0', '#d9b25a', '#b5bcc4', '#e3dccb', '#9fb0b8'];
const MATERIAL = {body: 'PETG', lid: 'PETG', bracket: 'PETG', screen_frame: 'PETG', knob: 'PETG', flange: 'PETG', light_ring: 'PETG', bands: 'TPU', cushion: 'Silicona', foam: 'Espuma', inserts: 'Latón', window: 'Policarbonato'};
const REAL = {inserts: {metalness: 1, roughness: .32}, lid_screws: {metalness: 1, roughness: .3}, lcd_screws: {metalness: 1, roughness: .3}, bracket_screws: {metalness: 1, roughness: .3}, flange_screws: {metalness: 1, roughness: .3}, encoder: {metalness: .8, roughness: .4}, encoder_shaft: {metalness: 1, roughness: .3}, window: {roughness: .06, opacity: .13, transparent: true, depthWrite: false}, light_ring: {roughness: .3, opacity: .68, transparent: true, depthWrite: false}, bands: {roughness: .95}, foam: {roughness: 1}, knob: {roughness: .27}, body: {roughness: .3}};
const GIRA = ['knob', 'flange', 'cushion', 'encoder_shaft', 'flange_screws'];
const bytes = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
const mm = q => Float32Array.from(q, x => x / 500), V3 = (...a) => new THREE.Vector3(...a), rad = THREE.MathUtils.degToRad, tope = (v, a, b) => Math.min(b, Math.max(a, v));
const leer = f => fetch(f).then(r => { if (!r.ok) throw Error(f); return r.json(); });
const guarda = {get: () => { try { return JSON.parse(localStorage.getItem('yuwi-vistas')) ?? []; } catch { return []; } }, set: v => { try { localStorage.setItem('yuwi-vistas', JSON.stringify(v)); } catch {} }};

/* luz de estudio: horizonte claro alrededor, techo suave, piso oscuro al frente */
export const LUZ = {base: .3, banda: .9, alto: 2, ancho: 30, techo: 1, piso: .14, env: .7, sol: 2.9, cielo: 0, exp: 1};
function estudio(R) {
  const W = 256, H = 128, d = new Float32Array(W * H * 4), S = (x, a, b) => { const t = tope((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const el = (j + .5) / H * 180 - 90, a = ((i + .5) / W - .5) * Math.PI * 2, y = Math.sin(a), atras = (1 + y) / 2, g = Math.exp(-(((el - LUZ.alto) / LUZ.ancho) ** 2)); const v = (el < 0 ? LUZ.piso + (LUZ.base - LUZ.piso) * S(el, -70, 0) : LUZ.base + (LUZ.techo - LUZ.base) * S(el, 20, 90)) + LUZ.banda * g * (.12 + .88 * atras ** 2), k = (j * W + i) * 4; d[k] = v * .99; d[k + 1] = v; d[k + 2] = v * 1.03; d[k + 3] = 1; }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const p = new THREE.PMREMGenerator(R), q = p.fromEquirectangular(t).texture; t.dispose(); return q;
}

export async function visor(box) {
  const M = await leer('modelo.json');
  box.innerHTML = `<div class="v-tabs" role="tablist">${[['modelo', 'Modelo'], ['probar', 'Probar'], ['armar', 'Armar'], ['pruebas', 'Pruebas']].map(([k, t]) => `<button role="tab" data-tab="${k}" data-tx="${t}"></button>`).join('')}<a href="https://github.com/chevimo77-maker/Yuwibox/tree/main/modelo-3d/stl" data-tx="Archivos STL"></a></div>
  <div class="v-esc"><canvas tabindex="0"></canvas><div class="v-lab" aria-hidden="true"></div><div class="v-rect" hidden></div><div class="v-cubo" hidden></div>
  <div class="v-bar v-top"><button data-reset data-tx="Restablecer" hidden></button>${['vista', 'separar', 'corte', 'pantalla'].map(k => `<button data-m="${k}">${svg(k)}</button>`).join('')}<i></i><button data-m="piezas" data-tx="Piezas"></button></div>
  <div class="v-pan" hidden></div><div class="v-info" hidden></div>
  <div class="v-bar v-bot"></div><p class="v-note"></p></div>`;
  const $ = s => box.querySelector(s), esce = $('.v-esc'), cv = $('canvas'), pan = $('.v-pan'), lab = $('.v-lab'), inf = $('.v-info'), bot = $('.v-bot'), rect = $('.v-rect'), cubo = $('.v-cubo');
  const R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); R.setClearColor('#0b0b0b'); R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
  const cielo = new THREE.HemisphereLight('#ffffff', '#a9b4c0', 2), sol = new THREE.DirectionalLight('#fff', 1.75), rel = new THREE.DirectionalLight('#fff', .5); sc.add(cielo, sol, sol.target, rel, rel.target);
  sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 16; sol.shadow.blurSamples = 24; sol.shadow.bias = -.0008; sol.shadow.normalBias = .4; Object.assign(sol.shadow.camera, {left: -85, right: 85, top: 85, bottom: -85, near: 20, far: 420});
  const uAO = {value: 1}, uDir = {value: new THREE.Vector3()};
  let ambiente = null;

  /* piso: rejilla de tamaño variable y ejes */
  const pisoM = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {t: {value: 10}, g: {value: 1}, k: {value: 1}}, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform float t,g,k;float r(float s,float w){vec2 d=fwidth(q)/s,a=abs(fract(q/s-.5)-.5)/d;return (1.-min(min(a.x,a.y)/w,1.))*smoothstep(.6,.15,max(d.x,d.y));}
    void main(){float f=smoothstep(235.,45.,length(q)),a=0.;a=g*max(r(t*.5,1.)*.07,r(t*5.,1.)*.17);vec2 d=fwidth(q);float x=1.-min(min(abs(q.x)/d.x,abs(q.y)/d.y)/1.1,1.);vec2 w=abs(fract(q/20.-.5)-.5)*20.;if((abs(q.y)<1.4&&w.x<d.x*.6)||(abs(q.x)<1.4&&w.y<d.y*.6))x=max(x,.6);
    gl_FragColor=vec4(mix(vec3(1.),vec3(.60,.145,.05),step(.05,x)),max(a,x*.95*k)*f);\n#include <colorspace_fragment>\n}`});
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(480, 480), pisoM); sc.add(piso);

  /* materiales */
  const corte = new THREE.Plane(V3(-1, 0, 0), 1e6), clip = [corte], po = {clippingPlanes: clip, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1};
  const claro = o => ({transparent: true, opacity: o, depthWrite: false});
  const dpr = Math.min(devicePixelRatio, 2);
  const rayado = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nif(mod(gl_FragCoord.x+gl_FragCoord.y,${(8 * dpr).toFixed(1)})<${(1.2 * dpr).toFixed(1)})diffuseColor.rgb*=.5;`); }; return m; };
  const tapaM = o => rayado(new THREE.MeshBasicMaterial({side: THREE.BackSide, clippingPlanes: clip, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, toneMapped: false, ...o}));
  const canto = new THREE.LineBasicMaterial({color: '#0c1420', transparent: true, opacity: .62, clippingPlanes: clip, toneMapped: false});
  const MAT = {estandar: {}, colores: {}, real: {}}, comun = {estandar: new THREE.MeshLambertMaterial({vertexColors: true, ...po}), claro: new THREE.MeshLambertMaterial({vertexColors: true, ...po, ...claro(.3)}), tapa: tapaM({vertexColors: true}), sel: new THREE.MeshLambertMaterial({color: '#4f97e6', ...po})};
  const tipos = [...new Set(M.inst.map(i => i[2]))], color = Object.fromEntries(tipos.map((k, i) => [k, PALETA[i % PALETA.length]]));
  const realista = (k, cl) => {
    if (k === 'window' && !cl) return new THREE.ShaderMaterial({transparent: true, depthWrite: false, clipping: true, clippingPlanes: clip, uniforms: {uDir}, vertexShader: `varying vec3 vN;\n#include <clipping_planes_pars_vertex>\nvoid main(){vN=normalize(mat3(modelMatrix)*normal);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
      fragmentShader: `uniform vec3 uDir;varying vec3 vN;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nvec3 r=reflect(-uDir,normalize(vN));float e=degrees(asin(clamp(r.z,-1.,1.)));gl_FragColor=vec4(.93,.96,.98,.03+.27*exp(-pow((e-22.)/20.,2.)));\n#include <colorspace_fragment>\n}`});
    const m = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .4, metalness: 0, ...REAL[k], ...po, ...(cl ? claro(.28) : {})});
    if (!cl && !(REAL[k]?.metalness > .5)) { const ao = k === 'body', brillo = {light_ring: .5, foam: 0, bands: .3, lcd: 0, led_ring: .4}[k] ?? 1; m.customProgramCacheKey = () => 'real' + ao + brillo; m.onBeforeCompile = s => { s.uniforms.uAO = uAO; s.uniforms.uDir = uDir;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vW=mat3(modelMatrix)*normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vW;uniform float uAO;uniform vec3 uDir;').replace('#include <opaque_fragment>', `vec3 nW=normalize(vW);float nv=clamp(dot(nW,uDir),0.,1.),e=degrees(asin(clamp(reflect(-uDir,nW).z,-1.,1.)));float br=min(.04+.96*pow(1.-nv,5.),.24)*1.9*smoothstep(-65.,-25.,e)*mix(mix(.45,1.,smoothstep(.35,.95,1.-nv)),1.,smoothstep(-15.,5.,e))*(1.-smoothstep(28.,62.,e))*${brillo.toFixed(2)};
        ${ao ? 'float h=smoothstep(-6.,30.,vP.z),q=length(vP.xy-vec2(-5.,-24.5));outgoingLight*=mix(vec3(1.),mix(vec3(.62,.72,.80),vec3(1.),h)*(vP.z>34.?mix(.70,1.,smoothstep(19.,33.,q)):1.),uAO);br*=mix(1.,mix(.35,1.,smoothstep(0.,20.,vP.z)),uAO);' : ''}outgoingLight+=vec3(1.,.985,.97)*br;\n#include <opaque_fragment>`); }; }
    return m; };
  const mat = (modo, k, cl) => { const n = k + (cl ? '*' : ''); if (modo === 'estandar') return cl ? comun.claro : comun.estandar; return MAT[modo][n] ??= modo === 'colores' ? new THREE.MeshLambertMaterial({color: color[k], ...po, ...(cl ? claro(.32) : {})}) : realista(k, cl); };
  const tapaC = {};

  /* piezas */
  const G = {}, O = [], todo = new THREE.Group(); sc.add(todo);
  for (const [k, d] of Object.entries(M.parts)) {
    const g = new THREE.BufferGeometry(), c = bytes(d.c, Uint8Array), l = new Float32Array(c.length), z = new THREE.Color();
    for (let i = 0; i < c.length; i += 3) { z.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace); l.set([z.r, z.g, z.b], i); }
    g.setAttribute('position', new THREE.BufferAttribute(mm(bytes(d.p, Int16Array)), 3)); g.setAttribute('normal', new THREE.BufferAttribute(bytes(d.v, Int8Array), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(l, 3)); g.setIndex(new THREE.BufferAttribute(bytes(d.i, Uint16Array), 1));
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(mm(bytes(d.e, Int16Array)), 3)); g.computeBoundingBox(); G[k] = {n: d.n, g, e, f: d.f, c: `rgb(${c[0]},${c[1]},${c[2]})`};
  }
  for (const [k, m, id] of M.inst) {
    const p = G[k], o = new THREE.Group(), a = new THREE.Matrix4().set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1), s = new THREE.Group(); s.applyMatrix4(a);
    const cara = new THREE.Mesh(p.g, comun.estandar), dentro = new THREE.Mesh(p.g, comun.tapa), linea = new THREE.LineSegments(p.e, canto); s.add(cara, dentro, linea); o.add(s); todo.add(o); O.push(o); cara.userData.o = o;
    const [u = 0, f = 0] = LEJOS[id] ?? [], q = new THREE.Vector2(m[9], m[10]); if (id === 'foam') q.set(0, 1); if (id === 'flange_screws') q.y += 24.5;
    Object.assign(o.userData, {id, n: p.n, k, a, c: p.c, f: p.f, cara, dentro, linea, b: p.g.boundingBox.clone().applyMatrix4(a), d: V3(q.x, q.y, 0).normalize().multiplyScalar(f).setZ(u), x: V3()});
  }
  const de = id => O.filter(o => o.userData.id === id), grupos = [...new Set(O.map(o => o.userData.n))], oculto = new Set();
  const eje = new THREE.Group(); eje.position.set(0, -24.5, 0);

  /* estado */
  const ini = () => ({az: 34.5, el: 29.5, z: 1, px: 0, py: 0, sep: 0, eje: '', pos: 0, inv: 0, est: 'solido', col: 'estandar', bor: true, piso: 0, arr: 'z'});
  let st = ini(), tab = 'modelo', abierto = '', her = 'girar', sel = null, med = [], uni = 'mm', fijo = false, ancho = 1, alto = 1, cola = 0, animo = 0, medidas = false;
  const LIM = {x: [-40.5, 40.5], y: [-50.5, 50.5], z: [0, 53]}, angosto = () => ancho < 620;
  const num = (v, d = 1) => new Intl.NumberFormat(ingles() ? 'en' : 'es', {maximumFractionDigits: d}).format(v), largo = v => uni === 'in' ? num(v / 25.4, 3) + ' in' : num(v, 2) + ' mm', area = v => uni === 'in' ? num(v / 645.16, 3) + ' in²' : num(v, 0) + ' mm²';
  const cambiado = () => tab !== 'modelo' ? false : JSON.stringify(st) !== JSON.stringify(ini()) || oculto.size > 0;

  /* cámara */
  const dir = V3(), der = V3(), sub = V3(), cen = V3(); let mmpx = 1;
  function camara() {
    const a = rad(st.az), e = rad(st.el), y = st.arr === 'y', s = tab === 'modelo' ? st.sep / 100 : 0, f = (x, u, d) => y ? V3(x, u, -d) : V3(x, d, u);
    dir.copy(f(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))); if (y) dir.copy(V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    const polo = Math.abs(st.el) > 89, g = Math.sign(st.el);
    cam.up.copy(polo ? (y ? V3(-Math.sin(a) * g, 0, -Math.cos(a) * g) : V3(-Math.sin(a) * g, Math.cos(a) * g, 0)) : y ? V3(0, 1, 0) : V3(0, 0, 1));
    cen.set(0, 0, 25 + s * 2 + (tab === 'armar' ? foco : 0)); cam.position.copy(cen).addScaledVector(dir, 800); cam.lookAt(cen); cam.updateMatrixWorld();
    der.set(1, 0, 0).applyQuaternion(cam.quaternion); sub.set(0, 1, 0).applyQuaternion(cam.quaternion);
    const lado = !angosto() && !inf.hidden ? 330 : 0, bajo = angosto() && !inf.hidden ? inf.offsetHeight : 0, w = ancho - lado, hh = Math.max(160, alto - bajo), zoo = tab === 'armar' ? 1 / amplio : 1;
    const h = Math.max((146 + s * 150) * alto / hh, (150 + s * 45) * alto / w) / st.z / zoo; mmpx = h / alto; cam.top = h / 2; cam.bottom = -h / 2; cam.right = h / 2 * ancho / alto; cam.left = -cam.right;
    const dx = st.px + lado / 2 * mmpx, dy = st.py - bajo / 2 * mmpx; cam.left += dx; cam.right += dx; cam.top += dy; cam.bottom += dy; cam.updateProjectionMatrix();
    sol.target.position.copy(cen); sol.position.copy(cen).addScaledVector(dir, 100).addScaledVector(der, -75).addScaledVector(sub, 70); rel.target.position.copy(cen); rel.position.copy(cen).addScaledVector(dir, 60).addScaledVector(der, 90);
    uDir.value.copy(dir); if (esReal) sol.position.copy(cen).add(V3(42, -72, 185));
    piso.rotation.set(y ? -Math.PI / 2 : 0, 0, 0); piso.position.set(0, y ? -50.7 : 0, y ? 26 : -.7); pisoM.uniforms.t.value = st.piso > 0 ? st.piso * 2 : 10; piso.visible = st.piso >= 0 && tab !== 'armar';
  }
  let foco = 0, amplio = 1, esReal = false;

  /* aspecto de las piezas según la pestaña y Pantalla */
  function vestir() {
    const real = tab === 'probar' || tab === 'armar' || st.col === 'real' && tab === 'modelo', col = real ? 'real' : tab === 'modelo' ? st.col : 'estandar', cl = tab === 'modelo' && st.est === 'claro', cort = tab === 'modelo' && !!st.eje, s = tab === 'modelo' ? st.sep / 100 : 0;
    if (real && !ambiente) { ambiente = estudio(R); sc.environment = ambiente; sc.environmentRotation.set(-Math.PI / 2, 0, 0); }
    R.toneMapping = real ? THREE.NeutralToneMapping : THREE.NoToneMapping; R.toneMappingExposure = LUZ.exp; sc.environmentIntensity = LUZ.env; cielo.intensity = real ? LUZ.cielo : 2; sol.intensity = real ? LUZ.sol : 1.75; rel.intensity = real ? 0 : .5; esReal = real; sol.castShadow = real; uAO.value = real && s < .02 && tab !== 'armar' ? 1 : 0; pisoM.uniforms.k.value = real ? .5 : 1; pisoM.uniforms.g.value = real ? .4 : 1; for (const o of O) { const m = o.userData.cara; m.castShadow = m.receiveShadow = real && o.userData.id !== 'window'; }
    if (cort) { const n = V3(); n[st.eje] = st.inv ? 1 : -1; corte.normal.copy(n); corte.constant = st.inv ? -st.pos : st.pos; } else { corte.normal.set(-1, 0, 0); corte.constant = 1e6; }
    canto.opacity = cl ? .22 : real ? .2 : .62;
    for (const o of O) { const u = o.userData; u.cara.material = sel === o && tab === 'modelo' ? comun.sel : mat(col, u.id, cl); u.dentro.visible = cort; u.dentro.material = col === 'colores' ? tapaC[u.id] ??= tapaM({color: color[u.id]}) : comun.tapa; u.linea.visible = tab === 'modelo' ? st.bor : tab === 'pruebas'; o.position.copy(u.d).multiplyScalar(s).add(u.x); o.rotation.set(0, 0, 0); o.visible = tab === 'modelo' ? !oculto.has(u.n) : tab === 'probar'; u.cara.renderOrder = u.id === 'window' && real ? 2 : u.id === 'light_ring' && real ? 1 : 0; }
    marco.visible = cort; if (cort) { const [a, b] = ['x', 'y', 'z'].filter(k => k !== st.eje), q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const v = V3(); v[st.eje] = st.pos; v[a] = LIM[a][i] + (i ? 8 : -8); v[b] = LIM[b][j] + (j ? 8 : -8); return v; }); marco.geometry.setFromPoints(q); }
    lcd.visible = tab === 'probar'; aroLuz.intensity = 0;
  }
  const marco = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: '#3b8eea', toneMapped: false})); marco.frustumCulled = false; sc.add(marco);
  const pintar = () => { cola = 0; if (!abiertoGL) return; vestir(); EXTRA[tab]?.(); camara(); todo.updateMatrixWorld(true); cotas(); dibCubo(); $('[data-reset]').hidden = !cambiado(); R.render(sc, cam); };
  const ver = () => { if (!cola) cola = requestAnimationFrame(pintar); };
  const abiertoGL = true;

  /* medir: una cara da su tamaño; dos dan la distancia */
  const lineas = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: '#7db0ff', depthTest: false, toneMapped: false, transparent: true})); lineas.renderOrder = 9; lineas.frustumCulled = false; sc.add(lineas);
  const marcaM = new THREE.MeshBasicMaterial({color: '#4f97e6', transparent: true, opacity: .8, clippingPlanes: clip, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false}), marcas = new THREE.Group(); sc.add(marcas);
  const TINTA = ['#7db0ff', '#5fd08f', '#ffab5c'];
  const enPx = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * ancho, (1 - p.y) / 2 * alto]; };
  function cotas() {
    marcas.clear(); lab.innerHTML = ''; const L = [], B = []; lineas.visible = false; if (tab === 'pruebas') return flechas(); if (tab !== 'modelo') return;
    if (medidas) { const b = new THREE.Box3(); if (sel) b.copy(sel.userData.b).translate(sel.position); else O.forEach(o => { if (['body', 'knob', 'lid', 'bands'].includes(o.userData.id) && o.visible) b.union(o.userData.b.clone().translate(o.position)); }); if (!b.isEmpty()) { const a = b.min, c = b.max, g = tope(a.distanceTo(c) * .08, 3, 9); L.push([V3(a.x, a.y - g, a.z), V3(c.x, a.y - g, a.z)], [V3(c.x + g, a.y, a.z), V3(c.x + g, c.y, a.z)], [V3(a.x - g, a.y - g, a.z), V3(a.x - g, a.y - g, c.z)]); L.forEach((l, i) => l[0].clone().sub(l[1]).projectOnPlane(dir).length() / mmpx > 14 && B.push([l[0].clone().add(l[1]).multiplyScalar(.5), largo(l[0].distanceTo(l[1])), TINTA[i]])); } }
    for (const m of med) { const u = m.o.userData, g = new THREE.BufferGeometry(); g.setAttribute('position', u.cara.geometry.attributes.position); const f = u.f, e = f[m.i][0], s = m.i ? f[m.i - 1][0] : 0; g.setIndex(new THREE.BufferAttribute(u.cara.geometry.index.array.slice(s * 3, e * 3), 1)); const q = new THREE.Mesh(g, marcaM); q.matrixAutoUpdate = false; q.matrix.copy(u.cara.matrixWorld); marcas.add(q); }
    if (her === 'medir') { if (med.length === 1) { const c = med[0].f, t = c[2] === 'c' ? `⌀ ${largo(c[3] * 2)}` : c[2] === 'p' ? `${T('Cara plana')}, ${area(c[1])}` : `${T('Cara curva')}, ${area(c[1])}`; B.push([med[0].p, t, '#fff']); } else if (med.length === 2) { const d = distancia(); L.push(d.l); B.push([d.l[0].clone().add(d.l[1]).multiplyScalar(.5), `${T(d.t)}: ${largo(d.d)}`, '#fff']); } }
    if (L.length) { lineas.geometry.dispose(); lineas.geometry = new THREE.BufferGeometry().setFromPoints(L.flat()); lineas.visible = true; }
    lab.innerHTML = B.map(([v, t, c]) => { const [x, y] = enPx(v); return `<b style="left:${tope(x, 48, ancho - 48)}px;top:${tope(y, 14, alto - 14)}px;color:${c}">${esc(t)}</b>`; }).join('') + (her === 'medir' ? `<p>${T(med.length === 1 ? 'Toca otra cara para ver la distancia' : 'Toca una cara para medirla')}</p>` : st.eje && abierto === 'corte' ? `<p>${T('Toca el modelo para mover el corte')}</p>` : sel ? `<p>${esc(T(sel.userData.n))}${MATERIAL[sel.userData.id] ? ', ' + T(MATERIAL[sel.userData.id]) : ''}</p>` : '');
  }
  function distancia() {
    const [a, b] = med, w = m => { const q = m.o.userData.a.clone().premultiply(new THREE.Matrix4().makeTranslation(m.o.position)), f = m.f; return f[2] === 'p' ? {n: V3(f[3], f[4], f[5]).transformDirection(q), p: V3(f[3], f[4], f[5]).multiplyScalar(f[6]).applyMatrix4(q)} : f[2] === 'c' ? {n: V3(f[4], f[5], f[6]).transformDirection(q), p: V3(f[7], f[8], f[9]).applyMatrix4(q)} : null; }, A = w(a), B = w(b), par = A && B && Math.abs(A.n.dot(B.n)) > .9999;
    if (par && a.f[2] === 'p' && b.f[2] === 'p') { const d = B.p.clone().sub(A.p).dot(A.n); return {t: 'Entre caras', d: Math.abs(d), l: [a.p, a.p.clone().addScaledVector(A.n, d)]}; }
    if (par && a.f[2] === 'c' && b.f[2] === 'c') { const v = B.p.clone().sub(A.p); v.addScaledVector(A.n, -v.dot(A.n)); const p = A.p.clone().addScaledVector(A.n, a.p.clone().sub(A.p).dot(A.n)); return {t: 'Entre centros', d: v.length(), l: [p, p.clone().add(v)]}; }
    return {t: 'Entre puntos', d: a.p.distanceTo(b.p), l: [a.p, b.p]};
  }
  const ray = new THREE.Raycaster();
  const punto = (x, y) => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); ray.ray.origin.addScaledVector(ray.ray.direction, -1500); return ray.intersectObjects(O.filter(o => o.visible).map(o => o.userData.cara), false).find(q => corte.distanceToPoint(q.point) >= -1e-3); };
  function tocar(x, y) { const h = punto(x, y), o = h?.object.userData.o;
    if (st.eje && abierto === 'corte' && h) { st.pos = +tope(h.point[st.eje], ...LIM[st.eje]).toFixed(1); panel(); }
    else if (her === 'medir') { if (!h) med = []; else { const i = o.userData.f.findIndex(f => h.faceIndex < f[0]); if (med.length > 1) med = []; med.push({o, i, f: o.userData.f[i], p: h.point.clone()}); } }
    else sel = o === sel ? null : o ?? null; ver(); }

  /* cubo de vistas */
  const cuboSvg = t => { const C = 52, S = 21, N = {Frente: [0, -1, 0], Atrás: [0, 1, 0], Derecha: [1, 0, 0], Izquierda: [-1, 0, 0], Arriba: [0, 0, 1], Abajo: [0, 0, -1]}, Y = st.arr === 'y', m = v => Y ? V3(v[0], v[2], -v[1]) : V3(...v), P = v => { const w = m(v); return [C + w.dot(der) * S, C - w.dot(sub) * S]; }; let h = '';
    for (const [n, v] of Object.entries(N)) { const z = m(v).dot(dir); if (z < .05) continue; const i = v.findIndex(q => q), a = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const w = [...v]; w[(i + 1) % 3] = p; w[(i + 2) % 3] = q; return P(w); }), c = P(v); h += `<g data-v="${n}" role="button" tabindex="0" aria-label="${T(n)}"><polygon points="${a.map(p => p.map(q => q.toFixed(1))).join(' ')}" fill="hsl(40 6% ${62 + z * 32}%)" stroke="#8a8a86" stroke-width=".7"/>${z > .3 ? `<text x="${c[0].toFixed(1)}" y="${(c[1] + 3).toFixed(1)}" text-anchor="middle" font-size="7" fill="#222">${T(n)}</text>` : ''}</g>`; }
    const ej = [['X', [1, 0, 0], '#e0714c'], ['Y', [0, 1, 0], '#6aa65a'], ['Z', [0, 0, 1], '#5b8fd6']].map(([n, v, c]) => { const w = V3(...v), x = C + w.dot(der) * S * 2, y = C - w.dot(sub) * S * 2; return `<circle cx="${x}" cy="${y}" r="6.500" fill="${c}"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="8.500" fill="#111">${n}</text>`; }).join('');
    return `<svg viewBox="0 0 104 104" width="${t}" height="${t}">${ej}${h}</svg>`; };
  const dibCubo = () => { cubo.hidden = !fijo || tab !== 'modelo'; if (!cubo.hidden) cubo.innerHTML = cuboSvg(92); const q = pan.querySelector('.v-cb'); if (q) q.innerHTML = cuboSvg(118); };

  /* paneles de arriba */
  const ops = (a, k, v) => `<div class="v-seg">${a.map(([x, t]) => `<button data-s="${k}" data-x="${x}" aria-pressed="${String(v) === String(x)}">${T(t)}</button>`).join('')}</div>`;
  const sw = (k, t, v) => `<label class="v-sw">${T(t)}<input type="checkbox" role="switch" data-w="${k}"${v ? ' checked' : ''}></label>`;
  const lista = (k, t, a, v) => `<label class="v-sw">${T(t)}<select data-l="${k}">${a.map(([x, n]) => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${T(n)}</option>`).join('')}</select></label>`;
  const sugeridas = [{n: 'Vista de la imagen'}, {n: 'Piezas por dentro', az: 90, el: 0, eje: 'x', pos: 0}, {n: 'Desde abajo', az: 0, el: -89.99}];
  let mini = {};
  function minis() { const g = {...st}, s0 = sel, cs = fijo; sel = null; for (const e of ['solido', 'claro']) { Object.assign(st, ini(), {col: g.col, est: e, bor: g.bor, piso: -1, z: 1.3}); vestir(); camara(); todo.updateMatrixWorld(true); marcas.clear(); lineas.visible = false; R.render(sc, cam); const c = document.createElement('canvas'), w = Math.min(cv.width, cv.height * 1.25), h = w / 1.25; c.width = 200; c.height = 160; c.getContext('2d').drawImage(cv, (cv.width - w) / 2, (cv.height - h) / 2, w, h, 0, 0, 200, 160); mini[e] = c.toDataURL(); } st = g; sel = s0; fijo = cs; pintar(); }
  function panel() {
    pan.hidden = !abierto || tab !== 'modelo'; box.querySelectorAll('[data-m]').forEach(b => { b.setAttribute('aria-expanded', b.dataset.m === abierto); b.classList.toggle('on', b.dataset.m === 'separar' && st.sep > 0 || b.dataset.m === 'corte' && !!st.eje || b.dataset.m === 'pantalla' && (st.est !== 'solido' || st.col !== 'estandar')); }); if (pan.hidden) return;
    const mio = guarda.get(), foc = pan.contains(document.activeElement) && document.activeElement, clave = foc && ['s', 'x', 'w', 'l', 'n', 'r', 'g'].map(k => foc.dataset[k] ? `[data-${k}="${foc.dataset[k]}"]` : '').join('');
    pan.innerHTML = {
      vista: () => `<h4>${T('Vistas')}</h4><div class="v-vis"><div><button data-g="inicio">${T('Inicio')}</button><button data-g="ajustar">${T('Ajustar')}</button>${sw('fijo', 'Fijar cubo', fijo)}</div><div class="v-cb"></div></div><h5>${T('Vistas guardadas')}</h5>${sugeridas.map((v, i) => `<button data-n="s${i}">${T(v.n)}</button>`).join('')}${mio.map((v, i) => `<div class="v-mio"><button data-n="m${i}">${esc(T('Vista') + ' ' + (v.num ?? i + 1))}</button><button data-q="${i}" aria-label="${T('Borrar vista')} ${v.num ?? i + 1}">×</button></div>`).join('')}<button data-g="guardar">+ ${T('Guardar esta vista')}</button>`,
      separar: () => `<h4>${T('Separar')}</h4><label>${T('Separación')} <output>${st.sep} %</output><input type="range" min="0" max="100" value="${st.sep}" data-r="sep"></label>`,
      corte: () => `<h4>${T('Corte')}</h4><label>${T('Posición')} <output>${largo(st.pos)}</output><input type="range" min="${LIM[st.eje][0]}" max="${LIM[st.eje][1]}" step=".5" value="${st.pos}" data-r="pos"></label><div class="v-sw">${T('Eje')}${ops([['x', 'X'], ['y', 'Y'], ['z', 'Z']], 'eje', st.eje)}</div><div class="v-fila"><button data-g="invertir">${T('Invertir')}</button><button data-g="centrar">${T('Centrar')}</button><button data-g="sincorte">${T('Quitar')}</button></div>`,
      pantalla: () => `<h4>${T('Pantalla')}</h4><div class="v-mini">${[['solido', 'Sólido'], ['claro', 'Transparente']].map(([k, t]) => `<button data-s="est" data-x="${k}" aria-pressed="${st.est === k}"><img src="${mini[k] ?? ''}" alt="">${T(t)}</button>`).join('')}</div>${ops([['estandar', 'Estándar'], ['colores', 'Por pieza'], ['real', 'Realista']], 'col', st.col)}${sw('bor', 'Mostrar bordes', st.bor)}${lista('piso', 'Rejilla', [[-1, 'Apagada'], [0, 'Auto (10 mm)'], [1, '1 mm'], [5, '5 mm'], [10, '10 mm'], [50, '50 mm'], [100, '100 mm']], st.piso)}<div class="v-sw">${T('Eje vertical')}${ops([['y', 'Y'], ['z', 'Z']], 'arr', st.arr)}</div>${lista('uni', 'Unidades', [['mm', 'Métrico (mm)'], ['in', 'Imperial (in)']], uni)}`,
      piezas: () => grupos.map((n, i) => { const q = O.filter(o => o.userData.n === n), id = q[0].userData.id; return `<label class="v-p"><input type="checkbox" data-p="${i}"${oculto.has(n) ? '' : ' checked'}><i style="background:${st.col === 'colores' ? color[id] : q[0].userData.c}"></i><span>${T(n)}${q.length > 1 ? ` × ${q.length}` : ''}</span><small>${T(MATERIAL[id] ?? '')}</small></label>`; }).join('') + `<button data-g="todas">${T('Mostrar todas')}</button>`}[abierto]();
    if (clave) pan.querySelector(clave)?.focus(); if (abierto === 'vista') dibCubo();
  }

  /* barra de abajo */
  const HER = [['girar', 'Seleccionar y girar'], ['mover', 'Mover'], ['caja', 'Acercar un área'], ['medir', 'Medir']];
  function barra() {
    bot.hidden = tab !== 'modelo'; $('.v-top').hidden = tab !== 'modelo'; if (bot.hidden) return;
    bot.innerHTML = HER.map(([k, t]) => `<button data-h="${k}" aria-pressed="${her === k}" title="${T(t)}" aria-label="${T(t)}">${svg(k)}</button>`).join('') + `<i></i><button data-g="medidas" aria-pressed="${medidas}">${T('Medidas')}</button><i></i><button data-z="1.2" aria-label="${T('Acercar')}">+</button><button data-z=".833" aria-label="${T('Alejar')}">−</button>`; cv.style.cursor = {girar: 'grab', mover: 'move', caja: 'crosshair', medir: 'crosshair'}[her];
  }
  const abrir = m => { abierto = abierto === m ? '' : m; if (abierto === 'separar' && !st.sep) st.sep = 75; if (abierto === 'corte' && !st.eje) { st.eje = 'x'; st.pos = 0; st.inv = 0; } if (abierto === 'pantalla') minis(); panel(); ver(); };
  const mira = (a, e) => { st.az = a; st.el = e; st.px = st.py = 0; ver(); };
  const reinicia = () => { st = ini(); oculto.clear(); sel = null; med = []; if (abierto === 'pantalla') minis(); else if (abierto !== 'vista' && abierto !== 'piezas') abierto = ''; panel(); ver(); };
  const ACC = {inicio: () => { mira(34.5, 29.5); st.z = 1; }, ajustar: () => { st.z = 1; st.px = st.py = 0; }, invertir: () => { st.inv = 1 - st.inv; }, centrar: () => { st.pos = (LIM[st.eje][0] + LIM[st.eje][1]) / 2; }, sincorte: () => { st.eje = ''; abierto = ''; }, todas: () => oculto.clear(), medidas: () => { medidas = !medidas; }, guardar: () => { const v = guarda.get(); if (v.length < 8) { v.push({...st, num: 1 + Math.max(0, ...v.map(x => x.num ?? 0))}); guarda.set(v); } }};
  box.addEventListener('click', e => { const g = e.target.closest('g[data-v]'); if (g) { mira(...VISTAS[g.dataset.v]); return; } const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.tab) return cambia(d.tab); if ('reset' in d) return reinicia(); if (d.m) return abrir(d.m); if (d.h) { her = d.h; med = []; sel = null; barra(); return ver(); }
    if (d.z) st.z = tope(st.z * d.z, .4, 12); else if (d.g) ACC[d.g]?.(); else if (d.n) { const v = d.n[0] === 's' ? sugeridas[+d.n.slice(1)] : guarda.get()[+d.n.slice(1)]; if (v) { st = {...ini(), col: st.col, est: st.est, ...v}; delete st.n; delete st.num; } } else if (d.q) { const v = guarda.get(); v.splice(+d.q, 1); guarda.set(v); }
    else if (d.s) { st[d.s] = d.x; if (d.s === 'eje') st.pos = (LIM[d.x][0] + LIM[d.x][1]) / 2; if (d.s === 'col') minis(); } else if (!INFO[tab]?.(d)) return; panel(); barra(); ver(); });
  pan.addEventListener('input', e => { const d = e.target.dataset; if (d.r) { st[d.r] = +e.target.value; pan.querySelector('output').textContent = d.r === 'sep' ? st.sep + ' %' : largo(st.pos); } else if (d.p) { const n = grupos[d.p]; e.target.checked ? oculto.delete(n) : oculto.add(n); if (sel && oculto.has(sel.userData.n)) sel = null; } else if (d.w === 'fijo') fijo = e.target.checked; else if (d.w) { st[d.w] = e.target.checked; } else if (d.l === 'uni') uni = e.target.value; else if (d.l) st[d.l] = +e.target.value; ver(); });

  /* girar, mover, acercar */
  const giro = (x, y) => { st.az = (st.az - x * .45) % 360; st.el = tope(st.el + y * .4, -89.99, 89.99); ver(); }, mueve = (x, y) => { st.px -= x * mmpx; st.py += y * mmpx; ver(); };
  const P = new Map(); let mov = 0, junto = null, caja = null;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); mov = P.size > 1 ? 99 : 0; junto = null; if (tab === 'probar' && P.size === 1 && punto(e.clientX, e.clientY)?.object.userData.o.userData.id === 'knob') { mov = 99; graba(true); return; } caja = tab === 'modelo' && her === 'caja' && P.size === 1 ? [e.clientX, e.clientY] : null; });
  cv.addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a || prueba.rec) return; const x = e.clientX - a[0], y = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); mov += Math.abs(x) + Math.abs(y);
    if (P.size > 1) { caja = null; rect.hidden = true; const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (junto) { st.z = tope(st.z * d / junto.d, .4, 12); mueve(c[0] - junto.c[0], c[1] - junto.c[1]); } junto = {d, c}; }
    else if (caja) { const r = esce.getBoundingClientRect(); rect.hidden = false; Object.assign(rect.style, {left: Math.min(caja[0], e.clientX) - r.left + 'px', top: Math.min(caja[1], e.clientY) - r.top + 'px', width: Math.abs(e.clientX - caja[0]) + 'px', height: Math.abs(e.clientY - caja[1]) + 'px'}); }
    else if (mov > 3) (e.shiftKey || e.buttons === 2 || tab === 'modelo' && her === 'mover' ? mueve : giro)(x, y); });
  const suelta = e => { if (!P.delete(e.pointerId)) return; if (prueba.rec) return graba(false); if (caja) { rect.hidden = true; const w = Math.abs(e.clientX - caja[0]), h = Math.abs(e.clientY - caja[1]), r = cv.getBoundingClientRect(); if (w > 12 && h > 12) { st.px += ((caja[0] + e.clientX) / 2 - r.left - ancho / 2) * mmpx; st.py -= ((caja[1] + e.clientY) / 2 - r.top - alto / 2) * mmpx; st.z = tope(st.z * Math.min(ancho / w, alto / h), .4, 12); her = 'girar'; barra(); ver(); } caja = null; } else if (mov < 5 && e.type === 'pointerup' && tab === 'modelo') tocar(e.clientX, e.clientY); };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  cv.addEventListener('wheel', e => { if (document.activeElement !== cv && !e.ctrlKey) return; e.preventDefault(); st.z = tope(st.z * Math.exp(-e.deltaY * .0016), .4, 12); ver(); }, {passive: false});
  cv.addEventListener('keydown', e => { const d = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]}[e.key]; if (d) { e.preventDefault(); return (e.shiftKey ? mueve : giro)(...d); } if (e.key === '+' || e.key === '-') { st.z = tope(st.z * (e.key === '+' ? 1.2 : .833), .4, 12); return ver(); } if (tab !== 'modelo' || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); if (k === '4') ACC.inicio(); else if (k === 'f') ACC.ajustar(); else if (k === 'x') abrir('corte'); else if (k === 'e' && e.shiftKey) abrir('separar'); else if (k === 't' && e.shiftKey) abrir('pantalla'); ver(); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto) { box.querySelector(`[data-m=${abierto}]`).focus(); abierto = ''; panel(); ver(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.v) { e.preventDefault(); mira(...VISTAS[e.target.dataset.v]); } });

  /* ---------- Probar ---------- */
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const prueba = {who: 0, turn: 0, to: 0, rec: false, est: 'idle', luz: 0, t: 0, hora: 0, msg: ''}, tela = document.createElement('canvas'); tela.width = 980; tela.height = 736; const g2 = tela.getContext('2d'), tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(49.6, 37.3), new THREE.MeshBasicMaterial({map: tex, toneMapped: false, clippingPlanes: clip})); lcd.position.set(0, 19.9, 31.25); de('lcd')[0].add(lcd);
  { const u = de('lcd')[0].userData, g = u.cara.geometry, p = g.attributes.position, c = g.attributes.color, ix = g.index.array, z = new THREE.Color(), L = []; let s = 0; for (const f of u.f) { if (f[2] === 'p' && f[5] > .9 && p.getZ(ix[s * 3]) > 30.905) L.push([p.getZ(ix[s * 3]), s, f[0]]); s = f[0]; }
    const a = document.createElement('canvas'); a.width = 980; a.height = 736; const q = a.getContext('2d'), X = x => (x + 24.8) / 49.6 * 980, Y = y => (38.55 - y) / 37.3 * 736; q.fillStyle = '#f9ecd0'; q.fillRect(0, 0, 980, 736); q.lineWidth = 1; for (const [, s0, e0] of L.sort((m, n) => m[0] - n[0])) { z.setRGB(c.getX(ix[s0 * 3]), c.getY(ix[s0 * 3]), c.getZ(ix[s0 * 3])); q.fillStyle = q.strokeStyle = '#' + z.getHexString(); q.beginPath(); for (let i = s0 * 3; i < e0 * 3; i += 3) { q.moveTo(X(p.getX(ix[i])), Y(p.getY(ix[i]))); q.lineTo(X(p.getX(ix[i + 1])), Y(p.getY(ix[i + 1]))); q.lineTo(X(p.getX(ix[i + 2])), Y(p.getY(ix[i + 2]))); q.closePath(); } q.fill(); q.stroke(); } PEOPLE[0].arte = a; }
  const retrato = (w, e, t) => { const k = w + e + ingles(); if (e === 'idle' && k === retrato.k) return; retrato.k = k; portrait(g2, PEOPLE[w].id, PEOPLE[w][ingles() ? 'en' : 'es'], e, t); tex.needsUpdate = true; }; document.fonts?.load?.('600 64px Poppins').then(() => { retrato.k = ''; ver(); });
  const aroLuz = new THREE.PointLight('#19ff8c', 0, 70, 1.6); aroLuz.position.set(0, -46, 43); sc.add(aroLuz);
  const quien = () => PEOPLE[prueba.who][ingles() ? 'en' : 'es'];
  const EXTRA = {
    probar() { const a = -prueba.turn, c = V3(0, -24.5, 0); O.forEach(o => { if (!GIRA.includes(o.userData.id)) return; o.position.copy(c).sub(c.clone().applyAxisAngle(V3(0, 0, 1), a)); o.rotation.z = a; o.position.z = -prueba.luz; }); retrato(prueba.who, prueba.est, prueba.t); aroLuz.intensity = prueba.luz * 420; const m = mat('real', 'light_ring'); m.emissive.set('#12e07a'); m.emissiveIntensity = prueba.luz * 1.5; },
    armar() { paso3d(); }, pruebas() { calor(); }, modelo() { const m = MAT.real.light_ring; if (m) m.emissiveIntensity = 0; }};
  let antes = 0;
  const vive = t => { const dt = Math.min(.05, (t - (antes || t)) / 1000); antes = t; animo = 0; let sigue = false;
    if (tab === 'probar') { const p = prueba; p.t += dt; p.turn += (p.to - p.turn) * (1 - Math.exp(-dt * 13)); p.luz += ((p.rec ? 1 : 0) - p.luz) * (1 - Math.exp(-dt * 24)); if (p.est === 'reply' && performance.now() - p.hora > 3200) { p.est = 'idle'; p.msg = ''; tablero(); } sigue = p.est !== 'idle' || Math.abs(p.to - p.turn) > .002 || p.luz > .004; }
    if (tab === 'armar') { av = Math.min(1, av + dt / 1.1); sigue = av < 1; }
    if (cola) { cancelAnimationFrame(cola); cola = 0; } pintar(); if (sigue) anima(); else antes = 0; };
  const anima = () => { if (!animo) animo = requestAnimationFrame(vive); };
  const elige = n => { if (prueba.rec) return; prueba.who = (prueba.who + n + PEOPLE.length) % PEOPLE.length; prueba.to += n * Math.PI * 2 / PEOPLE.length; prueba.est = 'idle'; prueba.msg = ''; tablero(); anima(); };
  function graba(on) { if (on === prueba.rec) return; prueba.rec = on; if (on) { prueba.est = 'rec'; prueba.hora = performance.now(); prueba.msg = 'rec'; } else if (performance.now() - prueba.hora < 700) { prueba.est = 'idle'; prueba.msg = 'corto'; } else { prueba.est = 'reply'; prueba.hora = performance.now(); prueba.msg = 'enviado'; } tablero(); anima(); }

  /* ---------- Armar ---------- */
  let A = null, paso = 0, av = 1, sub3 = 'pasos', PASOS = [], cables = null;
  const EJE = {'+z': [0, 0, 1], '-z': [0, 0, -1], '-x': [-1, 0, 0], '+x': [1, 0, 0]}, lst = x => Array.isArray(x) ? x : [x];
  async function cargaArmar() { if (A) return; A = await leer('armar.json'); const gr = {}; const raiz = k => { while (gr[k] && gr[k] !== k) k = gr[k]; return k; };
    PASOS = A.before.map(s => ({...s, ver: tipos, nue: [], pre: true}));
    for (const s of A.steps) { let ver3 = [...(s.show ?? [])], nue = [], cl = s.show?.[0]; for (const m of s.moves ?? []) { if (m.add) for (const a of lst(m.add)) { gr[raiz(a)] = raiz(m.on); nue.push([a, EJE[m.from]]); } if (m.on) cl = m.on; } if (s.moves) { const r = raiz(cl); ver3 = tipos.filter(k => (gr[k] || k === cl || Object.values(gr).includes(k)) && raiz(k) === r); if (!ver3.includes(cl)) ver3.push(cl); } else ver3 = [...new Set(ver3.flatMap(k => tipos.filter(q => q === k || (gr[q] || gr[k]) && raiz(q) === raiz(k))))]; if (s.wires) ver3 = ['lcd', 'atom', 'encoder', 'encoder_shaft', 'bracket', 'led_ring', 'lid']; PASOS.push({...s, ver: ver3, nue}); }
  }
  function tubos(W) { const g = new THREE.Group(); const at = q => { const o = de(q[0])[0]; return V3(q[1], q[2], q[3]).applyMatrix4(o.userData.a); }; for (const w of W) { const n = w.color.length; w.color.forEach((c, i) => { const s = (i - (n - 1) / 2) * 1.1, f = w.from[0] instanceof Array ? w.from[i] : w.from, t = w.to, mv = (v, k) => v.clone().add(V3(s * k, s * k * .3, 0)), via = w.via ?? [], pt = [mv(at(f), w.from[0] instanceof Array ? 0 : 1), ...via.map(v => mv(V3(...v), 1)), mv(at(t), 1)]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, 'centripetal'), 40, .45, 8), new THREE.MeshStandardMaterial({color: c === 'black' ? '#333' : c, roughness: .5}))); }); } return g; }
  function paso3d() { if (!PASOS.length) return; const p = PASOS[paso], k = 1 - (1 - av) ** 3, b = new THREE.Box3(); for (const o of O) { const u = o.userData, n = p.nue.find(q => q[0] === u.id); o.visible = p.ver.includes(u.id); if (n) o.position.set(...n[1]).multiplyScalar(48 * (1 - k)); if (o.visible) b.union(u.b); }
    foco = b.isEmpty() ? 0 : (b.min.z + b.max.z) / 2 - 25; const q = b.getSize(V3()); amplio = tope((q.length() + 10) / 142, .3, 1.35) * (p.nue.length && av < 1 ? 1.12 : 1.06); if (cables) { sc.remove(cables); cables = null; } if (p.wires) { cables = tubos(p.wires); sc.add(cables); } }
  const irPaso = n => { paso = tope(n, 0, PASOS.length - 1); const p = PASOS[paso], f = p.nue[0]?.[1], abajo = f && f[2] < 0 || p.moves?.some(m => m.up === '-z'); st.az = p.wires ? 62 : 34.5; st.el = p.wires ? 9 : abajo ? -38 : 32; st.z = 1; st.px = st.py = 0; av = quieto || !p.nue.length ? 1 : 0; tablero(); anima(); };

  /* ---------- Pruebas ---------- */
  let Q = null, cual = 0, mallaT = null, dobla = true;
  const tono = (v, c) => { const S = [[0, '#2f45b5'], [.18, '#1f8fe0'], [.36, '#3fd0c0'], [.52, '#9be05a'], [.68, '#f3dc4a'], [.84, '#f38b34'], [1, '#d6302a']]; for (let i = 1; i < S.length; i++) if (v <= S[i][0] || i === S.length - 1) return c.set(S[i - 1][1]).lerp(new THREE.Color(S[i][1]), tope((v - S[i - 1][0]) / (S[i][0] - S[i - 1][0]), 0, 1)); };
  function calor() { O.forEach(o => { o.visible = false; }); if (!Q) return; const q = Q[cual]; if (!q.g) { const g = q.g = new THREE.BufferGeometry(); q.P = mm(bytes(q.p, Int16Array)); q.M = bytes(q.m, Int16Array); const s = bytes(q.s, Uint8Array), c = new Float32Array(s.length * 3), k = new THREE.Color(); s.forEach((v, i) => { tono(v / 255, k); c.set([k.r, k.g, k.b], i * 3); }); g.setAttribute('position', new THREE.BufferAttribute(q.P.slice(), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(bytes(q.i, Uint16Array), 1)); }
    const m = dobla ? q.x ??= tope(6 / q.mov, 1, 60) : 0; if (q.hecho !== m) { const a = q.g.attributes.position; for (let i = 0; i < q.P.length; i++) a.array[i] = q.P[i] + q.M[i] * q.mk * m; a.needsUpdate = true; q.g.computeVertexNormals(); q.hecho = m; }
    if (!mallaT) { mallaT = new THREE.Mesh(q.g, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})); sc.add(mallaT); } mallaT.geometry = q.g; mallaT.visible = true; mallaT.position.y = q.pieza === 'Aro de luz' ? -24.5 : 0; }
  const barras = new THREE.Group(); sc.add(barras);
  function flechas() { barras.clear(); if (!Q) return; const q = Q[cual], S = q.N.length === 4 ? [[-20.2, -6.5], [20.2, -6.5], [-20.2, -42.5], [20.2, -42.5]] : [[0, -24.5]], up = q.N[0] > 0; S.forEach(([x, y]) => { const a = new THREE.ArrowHelper(V3(0, 0, up ? 1 : -1), V3(x, y, up ? 38 : 64), 24, '#e25bd0', 7, 5); a.traverse(o => { if (o.material) { o.material.toneMapped = false; } }); barras.add(a); }); }

  /* panel de texto de Probar, Armar y Pruebas */
  function tablero() {
    inf.hidden = tab === 'modelo'; inf.className = 'v-info v-' + tab; if (inf.hidden) { inf.innerHTML = ''; return; } const foc = inf.contains(document.activeElement) && document.activeElement.dataset, cl = foc && ['e', 'f', 'k', 'u'].map(k => foc[k] !== undefined ? `[data-${k}="${foc[k]}"]` : '').join(''), arriba = inf.querySelector('.v-lst')?.scrollTop;
    if (tab === 'probar') { const m = {rec: 'Grabando. Suelta para enviar.', corto: 'Muy corto. No se envió.', enviado: `${T('Enviado a')} ${quien()}.`}[prueba.msg]; const h = `<h4>${T('Manda un mensaje')}</h4><div class="v-fila v-quien"><button data-e="-1" aria-label="${T('Persona anterior')}">‹</button><strong>${quien()}</strong><button data-e="1" aria-label="${T('Persona siguiente')}">›</button></div><button class="v-gra" data-gra>${T('Mantén presionado para grabar')}</button><p role="status">${m ? T(m) : T('También puedes presionar el dial del modelo.')}</p><small>${T('Es una simulación. No graba tu voz ni manda nada.')}</small>`; if (!inf.querySelector('.v-gra')) inf.innerHTML = h; else { inf.querySelector('strong').textContent = quien(); inf.querySelector('[role=status]').textContent = m ? T(m) : T('También puedes presionar el dial del modelo.'); } inf.querySelector('.v-gra').classList.toggle('on', prueba.rec); return; }
    if (tab === 'armar') { if (!A) { inf.innerHTML = `<p>${T('Cargando…')}</p>`; return; } const p = PASOS[paso]; inf.innerHTML = `<div class="v-seg">${[['pasos', 'Pasos'], ['comprar', 'Comprar'], ['usar', 'Herramientas']].map(([k, t]) => `<button data-u="${k}" aria-pressed="${sub3 === k}">${T(t)}</button>`).join('')}</div>` + (sub3 === 'pasos' ? `<small>${T('Paso')} ${paso + 1} ${T('de')} ${PASOS.length}${p.pre ? ', ' + T('antes de empezar') : ''}</small><div class="v-txt" lang="es"><h4>${esc(p.title)}</h4>${p.note.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}</div><div class="v-fila v-pie"><button data-f="-1"${paso ? '' : ' disabled'}>${T('Anterior')}</button><button data-f="1" class="v-pri"${paso < PASOS.length - 1 ? '' : ' disabled'}>${T('Siguiente')}</button></div><label class="v-ir">${T('Ir al paso')}<select data-ir lang="es">${PASOS.map((s, i) => `<option value="${i}"${i === paso ? ' selected' : ''}>${i + 1}. ${esc(s.title)}</option>`).join('')}</select></label>` : `<ul class="v-lst" lang="es">${sub3 === 'usar' ? A.tools.map(t => `<li>${esc(t)}</li>`).join('') : A.buy.map(b => `<li><b>${esc(b.name)}${b.count > 1 ? ` × ${b.count}` : ''}</b>${b.note ? `<span>${esc(b.note)}</span>` : ''}</li>`).join('')}</ul>`); }
    if (tab === 'pruebas') { if (!Q) { inf.innerHTML = `<p>${T('Cargando…')}</p>`; return; } const q = Q[cual], ok = q.sf >= q.meta; inf.innerHTML = `<label class="v-ir">${T('Prueba')}<select data-pr>${Q.map((x, i) => `<option value="${i}"${i === cual ? ' selected' : ''}>${T(x.n)}</option>`).join('')}</select></label><h4 class="${ok ? 'si' : 'no'}">${T('Factor')} ${num(q.sf, 2)}</h4><p>${T(ok ? 'Pasa, según la simulación.' : 'No pasa.')} ${T('Mínimo')}: ${num(q.meta)}.</p><div class="v-esc2"></div><div class="v-ej"><span>0 %</span><span>${T('de su resistencia')}</span><span>100 %</span></div><p>${T('Punto más exigido')}: ${num(q.pico)} %. ${T('Se dobla hasta')} ${num(q.mov, 2)} mm.</p>${`<label class="v-sw">${T('Exagerar el doblez')} × ${num(tope(6 / q.mov, 1, 60), 0)}<input type="checkbox" role="switch" data-do${dobla ? ' checked' : ''}></label>`}<small>${T(cual < 2 ? 'Solo golpe recto. Con el golpe repartido 3 a 1 entre los lados da 1,22 y no pasa.' : 'Solo cubre el aro de luz.')} ${T('Es una estimación sin probar de verdad.')}</small>`; }
    if (cl) inf.querySelector(cl)?.focus(); if (arriba) { const l = inf.querySelector('.v-lst'); if (l) l.scrollTop = arriba; }
  }
  const INFO = {probar: d => { if (d.e) { elige(+d.e); return true; } }, armar: d => { if (d.f) irPaso(paso + +d.f); else if (d.u) { sub3 = d.u; tablero(); } else return false; return true; }};
  inf.addEventListener('pointerdown', e => { if (e.target.closest('.v-gra')) { e.target.setPointerCapture?.(e.pointerId); graba(true); } }); for (const n of ['pointerup', 'pointercancel']) inf.addEventListener(n, () => prueba.rec && graba(false)); inf.addEventListener('contextmenu', e => { if (e.target.closest('.v-gra')) e.preventDefault(); });
  inf.addEventListener('keydown', e => { if (e.target.closest?.('.v-gra') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) graba(true); } }); inf.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') prueba.rec && graba(false); }); inf.addEventListener('focusout', e => e.target.closest?.('.v-gra') && prueba.rec && graba(false));
  inf.addEventListener('change', e => { const d = e.target.dataset; if ('ir' in d) irPaso(+e.target.value); else if ('pr' in d) { cual = +e.target.value; tablero(); ver(); } else if ('do' in d) { dobla = e.target.checked; ver(); } });

  async function cambia(t) { if (prueba.rec) graba(false); tab = t; abierto = ''; sel = null; med = []; if (mallaT) mallaT.visible = false; barras.clear(); if (cables) { sc.remove(cables); cables = null; } marcas.clear(); foco = 0; amplio = 1; const g = ini(); st.az = g.az; st.el = t === 'probar' ? 48 : g.el; if (t === 'probar') st.az = 0 + 12; st.z = 1; st.px = st.py = 0; if (t !== 'modelo') { st.arr = 'z'; } textos();
    try { if (t === 'armar') { await cargaArmar(); if (tab === t) irPaso(paso); } if (t === 'pruebas') { Q ??= await leer('pruebas.json'); if (tab === t) { tablero(); ver(); } } } catch { inf.innerHTML = `<p>${T('No se pudo cargar. Revisa la conexión y vuelve a tocar la pestaña.')}</p>`; } }
  const textos = () => { cv.setAttribute('aria-label', T('Modelo 3D de la caja. Gíralo con las flechas.')); box.querySelectorAll('[data-tx]').forEach(e => { e.textContent = T(e.dataset.tx); }); box.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); for (const [k, t] of [['vista', 'Vistas'], ['separar', 'Separar'], ['corte', 'Corte'], ['pantalla', 'Pantalla']]) { const b = $(`[data-m=${k}]`); b.title = T(t); b.setAttribute('aria-label', T(t)); } $('.v-note').textContent = T('Que alguien cualificado revise el diseño antes de usarlo.'); inf.innerHTML = ''; barra(); panel(); tablero(); ver(); };
  new MutationObserver(textos).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  const fit = () => { if (!esce.clientWidth || !esce.clientHeight) return; ancho = esce.clientWidth; alto = esce.clientHeight; R.setPixelRatio(dpr); R.setSize(ancho, alto, false); pintar(); };
  new ResizeObserver(fit).observe(esce); new ResizeObserver(ver).observe(inf); textos(); fit(); box.classList.add('listo');
}
