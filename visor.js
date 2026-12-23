// Visor 3D del modelo completo. Lee modelo.json: mallas y aristas de cada pieza, en mm, Z hacia arriba.
import * as THREE from 'three';
const EN = {'Vista': 'View', 'Separar': 'Explode', 'Corte': 'Section', 'Estilo': 'Style', 'Piezas': 'Parts', 'Medir': 'Measure', 'Inicio': 'Home', 'Frente': 'Front', 'Derecha': 'Right', 'Arriba': 'Top', 'Abajo': 'Bottom', 'Sólido con líneas': 'Solid with edges', 'Sólido': 'Solid', 'Transparente': 'See-through', 'Separación': 'Amount', 'Posición del corte': 'Cut position', 'Sin corte': 'No cut', 'Mostrar todas': 'Show all', 'Restablecer': 'Reset', 'Acercar': 'Zoom in', 'Alejar': 'Zoom out', 'Toca una pieza para ver sus medidas': 'Tap a part to see its size', 'Que alguien cualificado revise el diseño antes de usarlo.': "Have someone qualified check any design before it's used.", 'Caja completa': 'Whole box', 'Modelo 3D de la caja. Gíralo con las flechas.': '3D model of the box. Rotate it with the arrow keys.',
  'Cuerpo': 'Body', 'Tapa': 'Lid', 'Banda antideslizante': 'Grip band', 'Ventana': 'Window', 'Marco de la pantalla': 'Screen frame', 'Pantalla LCD de 2,4 pulgadas': '2.4 inch LCD screen', 'Aro de luz': 'Light ring', 'Anillo de 16 LED': '16 LED ring', 'Brida del dial': 'Dial flange', 'Taco de silicona': 'Silicone pad', 'Espuma del sonido': 'Sound foam', 'Encoder con pulsador': 'Push encoder', 'Eje del encoder': 'Encoder shaft', 'Soporte del dial': 'Dial bracket', 'Inserto M3': 'M3 insert', 'Tornillo M3 de la tapa': 'M3 lid screw', 'Arandela de retención': 'Retaining washer', 'Tornillo M2,5': 'M2.5 screw'};
const T = s => document.documentElement.lang === 'en' ? EN[s] ?? s : s;
const ICON = {vista: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>', separar: '<path d="M12 3l7 3.5-7 3.5-7-3.5zM5 12l7 3.5 7-3.5M5 17l7 3.5 7-3.5"/>', corte: '<path d="M12 2v20M9 6L4 8.5v8L9 19M15 5l5 3v8l-5 3"/>', estilo: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c5 4 5 13 0 17"/>', medir: '<path d="M3 16L16 3l5 5L8 21zM7 12l2.5 2.5M10.500 8.500l1.500 1.500M14 5l2.500 2.500"/>'};
const VISTAS = {Inicio: [34.5, 29.5], Frente: [0, 0], Derecha: [90, 0], Arriba: [0, 89.99], Abajo: [0, -89.99]};
// Cuánto se aleja cada pieza al separar: [hacia arriba, hacia afuera]
const LEJOS = {'Dial': [78], 'Taco de silicona': [100], 'Ventana': [62], 'Marco de la pantalla': [50], 'Pantalla LCD de 2,4 pulgadas': [36], 'Aro de luz': [56], 'Anillo de 16 LED': [44], 'Eje del encoder': [62], 'Soporte del dial': [32], 'Encoder con pulsador': [24], 'Brida del dial': [66], 'Tapa': [-62], 'Atom VoiceS3R': [-30], 'Espuma del sonido': [0, 40], 'Banda antideslizante': [-80], 'Inserto M3': [-18, 30], 'Arandela de retención': [-28, 30], 'Tornillo M3 de la tapa': [-38, 30], 'Tornillo M2,5': [30, 26]};
const bytes = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
const mm = q => Float32Array.from(q, x => x / 500);

export async function visor(box) {
  const M = await fetch('modelo.json').then(r => { if (!r.ok) throw Error('modelo'); return r.json(); });
  box.innerHTML = `<canvas tabindex="0"></canvas><div class="v-lab" aria-hidden="true"></div>
  <div class="v-bar v-top"><button data-m="vista">${svg('vista')}</button><button data-m="separar">${svg('separar')}</button><button data-m="corte">${svg('corte')}</button><button data-m="estilo">${svg('estilo')}</button><i></i><button data-m="piezas" class="v-txt"></button></div>
  <div class="v-pan" hidden></div>
  <div class="v-bar v-bot"><button data-z="1.2">+</button><button data-z=".833">−</button><i></i><button data-a="medir" class="v-txt">${svg('medir')}<span></span></button></div><p class="v-note"></p>`;
  function svg(k) { return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg>`; }
  const $ = s => box.querySelector(s), cv = $('canvas'), pan = $('.v-pan'), lab = $('.v-lab');
  const R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); R.setClearColor('#0b0b0b'); R.localClippingEnabled = true;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000); cam.up.set(0, 0, 1);
  sc.add(new THREE.HemisphereLight('#ffffff', '#a9b4c0', 2));
  const sol = new THREE.DirectionalLight('#fff', 1.75), rel = new THREE.DirectionalLight('#fff', .5); sc.add(sol, sol.target, rel, rel.target);

  /* rejilla y ejes, como en el editor */
  const linea = (P, color, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {c: {value: new THREE.Color(color)}, o: {value: o}}, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float o;varying vec2 q;void main(){gl_FragColor=vec4(c,o*smoothstep(230.,50.,length(q)));\n#include <colorspace_fragment>\n}'}); const l = new THREE.LineSegments(g, m); l.position.z = -.7; sc.add(l); return l; };
  { const f = [], g = [], x = []; for (let i = -230; i <= 230; i += 5) { if (!i) continue; (i % 50 ? f : g).push(i, -230, 0, i, 230, 0, -230, i, 0, 230, i, 0); }
    for (let i = -230; i < 230; i += 10) x.push(i, 0, 0, i + 10, 0, 0, 0, i, 0, 0, i + 10, 0); for (let i = -200; i <= 200; i += 20) if (i) x.push(i, -1.4, 0, i, 1.4, 0, -1.4, i, 0, 1.4, i, 0);
    linea(f, '#ffffff', .07); linea(g, '#ffffff', .15); linea(x, '#d0693f', .95); }

  /* piezas */
  const corte = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e6), clip = [corte], G = {}, O = [];
  const cara = new THREE.MeshLambertMaterial({vertexColors: true, clippingPlanes: clip, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
  const dentro = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, clippingPlanes: clip, color: '#c4c4c4', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
  const canto = new THREE.LineBasicMaterial({color: '#0c1420', transparent: true, opacity: .62, clippingPlanes: clip});
  for (const [k, d] of Object.entries(M.parts)) {
    const g = new THREE.BufferGeometry(), c = bytes(d.c, Uint8Array), l = new Float32Array(c.length), z = new THREE.Color();
    for (let i = 0; i < c.length; i += 3) { z.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace); l.set([z.r, z.g, z.b], i); }
    g.setAttribute('position', new THREE.BufferAttribute(mm(bytes(d.p, Int16Array)), 3)); g.setAttribute('normal', new THREE.BufferAttribute(bytes(d.v, Int8Array), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(l, 3)); g.setIndex(new THREE.BufferAttribute(bytes(d.i, Uint16Array), 1));
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(mm(bytes(d.e, Int16Array)), 3)); g.computeBoundingBox(); G[k] = {n: d.n, g, e, c: `rgb(${c[0]},${c[1]},${c[2]})`};
  }
  const todo = new THREE.Group(); sc.add(todo);
  for (const [k, m] of M.inst) {
    const p = G[k], o = new THREE.Group(), a = new THREE.Matrix4().set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1), s = new THREE.Group(); s.applyMatrix4(a);
    s.add(new THREE.Mesh(p.g, cara), new THREE.Mesh(p.g, dentro), new THREE.LineSegments(p.e, canto)); o.add(s); o.userData = {n: p.n, c: p.c, b: p.g.boundingBox.clone().applyMatrix4(a)}; todo.add(o); O.push(o);
    const [u = 0, f = 0] = LEJOS[p.n] ?? [], q = new THREE.Vector2(m[9], m[10]); if (p.n === 'Espuma del sonido') q.set(0, 1); o.userData.d = new THREE.Vector3(q.x, q.y, 0).normalize().multiplyScalar(f).setZ(u);
  }
  const grupos = [...new Set(O.map(o => o.userData.n))], oculto = new Set();

  /* estado */
  const ini = () => ({az: 34.5, el: 29.5, z: 1, sep: 0, cor: 100, est: 0}); let st = ini(), abierto = '', medir = false, sel = null, ancho = 1, alto = 1, cola = 0;
  const cen = new THREE.Vector3(), LIM = 40.5;
  const pintar = () => { cola = 0;
    const s = st.sep / 100, a = THREE.MathUtils.degToRad(st.az), e = THREE.MathUtils.degToRad(st.el);
    O.forEach(o => { o.position.copy(o.userData.d).multiplyScalar(s); o.visible = !oculto.has(o.userData.n) && (s > .02 || st.cor < 100 || st.est === 2 || true); });
    corte.constant = st.cor >= 100 ? 1e6 : -LIM + st.cor / 100 * 2 * LIM;
    cara.transparent = st.est === 2; cara.opacity = st.est === 2 ? .28 : 1; cara.depthWrite = st.est !== 2; cara.needsUpdate = true; dentro.visible = st.est !== 2 && st.cor < 100; canto.visible = st.est !== 1;
    cen.set(0, 0, 25 + s * 2 - (medir ? 6 : 0)); const dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e));
    cam.position.copy(cen).addScaledVector(dir, 500); cam.up.set(Math.abs(st.el) > 89 ? -Math.sin(a) * Math.sign(st.el) : 0, Math.abs(st.el) > 89 ? Math.cos(a) * Math.sign(st.el) : 0, Math.abs(st.el) > 89 ? 0 : 1); cam.lookAt(cen);
    const h = Math.max(146 + s * 150, (150 + s * 45) * alto / ancho) * (medir && !sel ? 1.3 : 1) / st.z; cam.top = h / 2; cam.bottom = -h / 2; cam.right = h / 2 * ancho / alto; cam.left = -cam.right; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const de = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), ar = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    sol.position.copy(cen).addScaledVector(dir, 100).addScaledVector(de, -75).addScaledVector(ar, 70); sol.target.position.copy(cen); rel.position.copy(cen).addScaledVector(dir, 60).addScaledVector(de, 90); rel.target.position.copy(cen);
    todo.updateMatrixWorld(true); cotas(); R.render(sc, cam); };
  const ver = () => { if (!cola) cola = requestAnimationFrame(pintar); };

  /* medidas: ancho, largo y alto de la pieza tocada */
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); cg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(18), 3));
  const cl = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({vertexColors: true, depthTest: false})); cl.renderOrder = 9; cl.frustumCulled = false; sc.add(cl);
  const TINTA = ['#7db0ff', '#5fd08f', '#ffab5c'];
  function cotas() { cl.visible = medir; lab.innerHTML = ''; if (!medir) return;
    const b = new THREE.Box3(); if (sel) b.copy(sel.userData.b).translate(sel.position); else O.forEach(o => { if (['Cuerpo', 'Dial', 'Tapa', 'Banda antideslizante'].includes(o.userData.n)) b.union(o.userData.b.clone().translate(o.position)); });
    const a = b.min, c = b.max, g = Math.max(3, Math.min(9, a.distanceTo(c) * .08)), L = [[[a.x, a.y - g, a.z], [c.x, a.y - g, a.z]], [[c.x + g, a.y, a.z], [c.x + g, c.y, a.z]], [[a.x - g, a.y - g, a.z], [a.x - g, a.y - g, c.z]]];
    const f = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en' : 'es', {maximumFractionDigits: 1}), P = cg.attributes.position, K = cg.attributes.color, col = new THREE.Color(); let h = '';
    L.forEach((l, i) => { col.set(TINTA[i]); l.forEach((p, j) => { P.setXYZ(i * 2 + j, ...p); K.setXYZ(i * 2 + j, col.r, col.g, col.b); }); const m = new THREE.Vector3((l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2, (l[0][2] + l[1][2]) / 2).project(cam), v = [c.x - a.x, c.y - a.y, c.z - a.z][i]; h += `<b style="left:${(m.x + 1) / 2 * ancho}px;top:${(1 - m.y) / 2 * alto}px;color:${TINTA[i]}">${f.format(v)} mm</b>`; });
    P.needsUpdate = K.needsUpdate = true; lab.innerHTML = `${h}<p>${T(sel ? sel.userData.n : 'Caja completa')}. ${T('Toca una pieza para ver sus medidas')}</p>`; }
  const ray = new THREE.Raycaster();
  const tocar = (x, y) => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); const h = ray.intersectObjects(O.filter(o => o.visible).map(o => o.children[0].children[0]), false).find(q => corte.distanceToPoint(q.point) >= 0); sel = h ? h.object.parent.parent : null; ver(); };

  /* paneles */
  const panel = () => { pan.hidden = !abierto; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-expanded', b.dataset.m === abierto)); box.querySelector('[data-a=medir]').setAttribute('aria-pressed', medir); if (!abierto) return;
    const ops = (a, k, on) => a.map((x, i) => `<button data-${k}="${typeof on === 'number' ? i : x}" aria-pressed="${on === i}">${T(x)}</button>`).join('');
    const barra = (k, t, v) => `<label>${T(t)} <output>${v} %</output><input type="range" min="0" max="100" value="${v}" data-r="${k}"></label>`;
    pan.innerHTML = abierto === 'vista' ? ops(Object.keys(VISTAS), 'v') + `<button data-v="reset">${T('Restablecer')}</button>` : abierto === 'separar' ? barra('sep', 'Separación', st.sep) : abierto === 'corte' ? barra('cor', 'Posición del corte', st.cor) + `<button data-c="1">${T('Sin corte')}</button>` : abierto === 'estilo' ? ops(['Sólido con líneas', 'Sólido', 'Transparente'], 'e', st.est)
      : grupos.map((n, i) => { const q = O.filter(o => o.userData.n === n); return `<label class="v-p"><input type="checkbox" data-p="${i}"${oculto.has(n) ? '' : ' checked'}><i style="background:${q[0].userData.c}"></i>${T(n)}${q.length > 1 ? ` × ${q.length}` : ''}</label>`; }).join('') + `<button data-t="1">${T('Mostrar todas')}</button>`; };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.m) { abierto = abierto === d.m ? '' : d.m; if (abierto === 'separar' && !st.sep) st.sep = 75; if (abierto === 'corte' && st.cor >= 100) st.cor = 50; }
    else if (d.z) st.z = Math.min(8, Math.max(.4, st.z * d.z)); else if (d.a) { medir = !medir; sel = null; }
    else if (d.v === 'reset') { st = ini(); oculto.clear(); medir = false; sel = null; } else if (d.v) [st.az, st.el] = VISTAS[d.v]; else if (d.e) st.est = +d.e; else if (d.c) { st.cor = 100; abierto = ''; } else if (d.t) oculto.clear();
    panel(); ver(); });
  pan.addEventListener('input', e => { const d = e.target.dataset; if (d.r) { st[d.r] = +e.target.value; pan.querySelector('output').textContent = st[d.r] + ' %'; } else if (d.p) { const n = grupos[d.p]; e.target.checked ? oculto.delete(n) : oculto.add(n); if (sel && oculto.has(sel.userData.n)) sel = null; } ver(); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto) { box.querySelector(`[data-m=${abierto}]`).focus(); abierto = ''; panel(); } });

  /* girar y acercar */
  const giro = (x, y) => { st.az = (st.az - x * .45) % 360; st.el = Math.min(89.99, Math.max(-89.99, st.el + y * .4)); ver(); };
  const P = new Map(); let mov = 0, sepd = 0;
  cv.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); mov = P.size > 1 ? 99 : 0; sepd = 0; });
  cv.addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a) return; const x = e.clientX - a[0], y = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); mov += Math.abs(x) + Math.abs(y);
    if (P.size > 1) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sepd) st.z = Math.min(8, Math.max(.4, st.z * d / sepd)); sepd = d; ver(); } else if (mov > 3) giro(x, y); });
  cv.addEventListener('pointerup', e => { P.delete(e.pointerId); if (medir && mov < 5) tocar(e.clientX, e.clientY); }); cv.addEventListener('pointercancel', e => P.delete(e.pointerId));
  cv.addEventListener('keydown', e => { const d = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]}[e.key]; if (d) { e.preventDefault(); giro(...d); } });

  const textos = () => { cv.setAttribute('aria-label', T('Modelo 3D de la caja. Gíralo con las flechas.')); for (const [k, t] of [['vista', 'Vista'], ['separar', 'Separar'], ['corte', 'Corte'], ['estilo', 'Estilo']]) { const b = $(`[data-m=${k}]`); b.title = T(t); b.setAttribute('aria-label', T(t)); } $('[data-m=piezas]').textContent = T('Piezas'); $('[data-a] span').textContent = T('Medir'); box.querySelectorAll('[data-z]').forEach((b, i) => { b.setAttribute('aria-label', T(i ? 'Alejar' : 'Acercar')); }); $('.v-note').textContent = T('Que alguien cualificado revise el diseño antes de usarlo.'); panel(); ver(); };
  new MutationObserver(textos).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  const fit = () => { const r = box.getBoundingClientRect(); if (!r.width || !r.height) return; ancho = box.clientWidth; alto = box.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(ancho, alto, false); pintar(); };
  new ResizeObserver(fit).observe(box); textos(); fit(); box.classList.add('listo');
}
