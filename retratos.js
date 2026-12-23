// Retratos que muestra la pantalla en la pestaña Probar.
export const PEOPLE = [
  {id: 'abuelo', es: 'Abuelo', en: 'Grandpa', bg: '#fff1c9'},
  {id: 'abuela', es: 'Abuela', en: 'Grandma', bg: '#ffd9d2'},
  {id: 'tia', es: 'Tía', en: 'Aunt', bg: '#cfeee0'},
];
export function portrait(g, who, name, state, t) {
  const W = 980, H = 736, p = PEOPLE.find(x => x.id === who);
  const oval = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const line = (w, c, f) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
  g.fillStyle = p.bg; g.fillRect(0, 0, W, H);
  if (p.arte) g.drawImage(p.arte, 0, 0); else {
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
  }
  // nombre y onda de voz
  g.font = '600 64px Poppins, sans-serif'; g.textBaseline = 'middle';
  if (state === 'rec') {
    g.fillStyle = '#0b7d45'; g.fillRect(0, H - 150, W, 150); g.fillStyle = '#fff';
    for (let i = 0; i < 25; i++) { const h = 18 + 78 * Math.abs(Math.sin(i * 1.7 + t * 7) * Math.sin(i * .6 + t * 3.1)); g.beginPath(); g.roundRect(64 + i * 35, H - 75 - h / 2, 17, h, 9); g.fill(); }
    g.lineWidth = 26; g.strokeStyle = '#19c46f'; g.strokeRect(0, 0, W, H);
  } else { const w = g.measureText(name).width; g.fillStyle = '#10204aee'; g.beginPath(); g.roundRect(36, H - 126, w + 64, 92, 46); g.fill(); g.fillStyle = '#fff'; g.fillText(name, 68, H - 78); }
}
