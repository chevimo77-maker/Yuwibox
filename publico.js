// Copia pública de solo lectura: entrega datos.json en lugar de la base de datos de claude.ai.
const datos = fetch('datos.json').then(r => { if (!r.ok) throw Error('datos'); return r.json(); });
const doc = d => ({exists: !!d, data: () => d});
const db = D => ({
  collection: k => ({onSnapshot: f => f({docs: Object.entries(D[k] || {}).map(([id, d]) => ({id, data: () => d}))})}),
  doc: p => { const [k, i] = p.split('/'), no = () => Promise.reject(Error('solo lectura')); return {onSnapshot: f => f(doc(D[k]?.[i])), set: no, update: no, delete: no}; },
});
window.claude = {use: async n => n === 'db' ? db(await datos) : n === 'embed' ? {render: async box => (await import('./visor.js')).visor(box)} : null};
// Los controles de edición quedan apagados.
const quieto = () => document.querySelectorAll('main select[data-st],main button[data-edit]').forEach(e => { if (!e.disabled) e.disabled = true; });
addEventListener('DOMContentLoaded', () => { new MutationObserver(quieto).observe(document.querySelector('main'), {childList: true, subtree: true}); quieto(); });
