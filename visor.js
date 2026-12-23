// Visor 3D: gira con el dedo o el ratón. Usa las piezas del modelo (piezas.json).
import {createScene} from './escena.js';
export async function visor(box, texto) {
  const parts = await fetch('piezas.json').then(r => { if (!r.ok) throw Error('piezas'); return r.json(); });
  box.innerHTML = '<canvas id="v3d" tabindex="0"></canvas><div class="vz"><button type="button" data-z="0.85">+</button><button type="button" data-z="1.18">−</button></div><p id="v3h" class="soft"></p>';
  const c = box.querySelector('canvas'), h = box.querySelector('#v3h');
  const s = createScene(c, parts, {fit: 1, dist: 300, shadow: 0});
  const fit = () => { const r = c.getBoundingClientRect(); if (r.width && r.height) s.size(r.width, r.height); };
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const mover = (dx, dy) => { s.st.az -= dx * .45; s.st.el = lim(s.st.el + dy * .35, -25, 89); s.draw(); };
  const zoom = k => { s.st.dist = lim(s.st.dist * k, 170, 520); s.draw(); };
  let p = null;
  c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!p) return; mover(e.clientX - p[0], e.clientY - p[1]); p = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => p = null);
  c.addEventListener('keydown', e => { const d = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]}[e.key]; if (d) { e.preventDefault(); mover(...d); } });
  box.querySelector('.vz').onclick = e => { const z = e.target.dataset.z; if (z) zoom(+z); };
  const idioma = () => { const en = document.documentElement.lang === 'en'; h.textContent = en ? 'Drag to rotate' : 'Arrastra para girar'; c.setAttribute('aria-label', en ? '3D model of the box. Rotate it with the arrow keys.' : 'Modelo 3D de la caja. Gírala con las flechas.'); const z = box.querySelectorAll('.vz button'); z[0].setAttribute('aria-label', en ? 'Zoom in' : 'Acercar'); z[1].setAttribute('aria-label', en ? 'Zoom out' : 'Alejar'); s.st.lang = en ? 'en' : 'es'; s.paint(); s.draw(); };
  new MutationObserver(idioma).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  new ResizeObserver(fit).observe(box); fit(); idioma();
}
