/* =====================================================================
   La Mitad del Camino · El Elefante Económico
   Bruno y su robot Tuerca suben un templo de cinco salas, encuentran el
   tesoro en la cima y tienen que volver. A la vuelta los enigmas se
   resuelven al revés; si fallan, despiertan los guardianes.
   ===================================================================== */
'use strict';

/* ---------- Utilidades ---------- */
const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const azar = (a, b) => a + Math.random() * (b - a);
const entero = (a, b) => Math.floor(azar(a, b + 1));
const elegir = (l) => l[Math.floor(Math.random() * l.length)];
const mezclar = (l) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = entero(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const semilla = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const memoria = {
  leer(k) { try { return JSON.parse(localStorage.getItem('mitad-' + k)); } catch (e) { return null; } },
  guardar(k, v) { try { localStorage.setItem('mitad-' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
  borrar(k) { try { localStorage.removeItem('mitad-' + k); } catch (e) { /* sin almacenamiento */ } },
};
const TACTIL = matchMedia('(pointer: coarse)').matches;
const CALMA = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (TACTIL) document.body.classList.add('es-tactil');

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
const sonido = {
  ctx: null, vol: null, si: memoria.leer('sonido') !== false, paso: 0, prox: 0,
  iniciar() {
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      this.ctx = new A();
      this.vol = this.ctx.createGain();
      this.vol.gain.value = this.si ? 0.5 : 0;
      this.vol.connect(this.ctx.destination);
      const n = this.ctx.sampleRate;
      this.ruidoBuf = this.ctx.createBuffer(1, n, n);
      const d = this.ruidoBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  alternar() { this.si = !this.si; memoria.guardar('sonido', this.si); if (this.vol) this.vol.gain.value = this.si ? 0.5 : 0; },
  nota(f, d = 0.15, tipo = 'square', v = 0.12, hasta = 0, cuando = 0) {
    if (!this.ctx || !this.si) return;
    const t = cuando || this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(this.vol); o.start(t); o.stop(t + d + 0.02);
  },
  ruido(d = 0.2, v = 0.2, f = 900, cuando = 0) {
    if (!this.ctx || !this.si) return;
    const t = cuando || this.ctx.currentTime, s = this.ctx.createBufferSource(), g = this.ctx.createGain(), q = this.ctx.createBiquadFilter();
    s.buffer = this.ruidoBuf; q.type = 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(60, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(q).connect(g).connect(this.vol); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  },
  /* Base rítmica: tranquila al explorar, tambores en combate */
  musica() {
    if (!this.ctx || !this.si || document.hidden) return;
    const ahora = this.ctx.currentTime;
    if (this.prox < ahora) this.prox = ahora + 0.05;
    while (this.prox < ahora + 0.15) {
      const p = this.paso++ % 32, t = this.prox;
      if (juego.modo === 'combate') {
        if (p % 4 === 0) { this.nota(110, 0.14, 'sine', 0.4, 45, t); }
        if (p % 8 === 4) this.ruido(0.12, 0.13, 2400, t);
        if (p % 2 === 1) this.ruido(0.03, 0.04, 6000, t);
        const b = [55, 55, 0, 65.4, 55, 0, 73.4, 65.4][(p >> 1) % 8 >> 0];
        if (b && p % 2 === 0) this.nota(b, 0.16, 'sawtooth', 0.07, 0, t);
        this.prox += 0.115;
      } else if (juego.modo !== 'menu') {
        const e = juego.vuelta ? [220, 0, 0, 207.6, 0, 0, 174.6, 0] : [220, 0, 277.2, 0, 329.6, 0, 293.7, 0];
        const n = e[(p >> 2) % 8];
        if (p % 4 === 0 && n && Math.random() < 0.75) this.nota(n, 0.9, 'triangle', 0.05, 0, t);
        if (p % 16 === 0) this.nota(juego.vuelta ? 49 : 55, 1.6, 'sine', 0.12, 0, t);
        this.prox += 0.16;
      } else this.prox += 0.2;
    }
  },
  fx: {
    salto() { sonido.nota(260, 0.14, 'square', 0.05, 480); },
    moneda() { sonido.nota(988, 0.07, 'square', 0.05); setTimeout(() => sonido.nota(1319, 0.16, 'square', 0.05), 60); },
    dano() { sonido.nota(200, 0.3, 'sawtooth', 0.14, 60); sonido.ruido(0.2, 0.2, 700); },
    tiro() { sonido.nota(820, 0.08, 'square', 0.045, 260); },
    tiroBot() { sonido.nota(1200, 0.06, 'triangle', 0.05, 700); },
    impacto() { sonido.ruido(0.06, 0.09, 1800); },
    explota() { sonido.ruido(0.45, 0.34, 1300); sonido.nota(120, 0.35, 'sine', 0.3, 35); },
    piedra() { sonido.ruido(0.9, 0.3, 320); sonido.nota(60, 0.8, 'sine', 0.25, 38); },
    bien() { [523, 659, 784].forEach((f, i) => setTimeout(() => sonido.nota(f, 0.2, 'triangle', 0.13), i * 90)); },
    mal() { sonido.nota(190, 0.18, 'square', 0.09); setTimeout(() => sonido.nota(140, 0.3, 'square', 0.09), 130); },
    tesoro() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => sonido.nota(f, 0.45, 'triangle', 0.14), i * 120)); },
    alarma() { [0, 1, 2].forEach((i) => setTimeout(() => sonido.nota(330, 0.28, 'sawtooth', 0.11, 620), i * 300)); },
    pulso() { sonido.nota(140, 0.6, 'sawtooth', 0.16, 1100); sonido.ruido(0.5, 0.2, 3000); },
    corazon() { sonido.nota(660, 0.12, 'triangle', 0.12); setTimeout(() => sonido.nota(880, 0.2, 'triangle', 0.12), 90); },
  },
};
const fx = sonido.fx;

/* ---------- Datos de las salas ---------- */
const SALAS = [
  {
    nombre: 'La Puerta de los Glifos', ancho: 1900, muro: ['#4d6b5e', '#3a5449', '#5f8070'], piso: '#5d7560', luz: '#ffb45e', deco: 'hiedra',
    pinchos: [420, 1420], plats: [[230, -92, 130], [560, -100, 130], [1180, -92, 140], [1560, -100, 140]],
    ida: [['b', 'Cinco salas hasta la cima, Tuerca. En la última hay un tesoro.'], ['t', 'Registro cuarenta y dos expediciones que entraron. Las que salieron, no las tengo anotadas.'], ['b', 'Detalles. ¡Vamos!']],
    vuelta: [['t', 'Última sala. Veo la salida, veo el sol.'], ['b', 'No te relajes. Acá es donde uno se confía.']],
    olas: [['centinela', 'bestia', 'bestia'], ['golem', 'dron', 'dron']],
  },
  {
    nombre: 'El Puente de los Números', ancho: 1900, muro: ['#3f5f86', '#2f4a6e', '#5279a4'], piso: '#5b7696', luz: '#8fd0ff', deco: 'abismo', foso: true,
    pinchos: [400, 1500], plats: [[520, -92, 130], [230, -100, 110], [1200, -100, 130], [1620, -92, 130]],
    ida: [['b', 'El puente se cayó al abismo.'], ['t', 'Las losas suben si les das el número correcto. Es el único puente que exige hacer cuentas.']],
    vuelta: [['t', 'Las operaciones siguen ahí, pero ahora caminamos en contra.'], ['b', 'Entonces hay que deshacerlas, de la última a la primera.']],
    olas: [['dron', 'dron', 'dron'], ['bestia', 'bestia', 'centinela', 'dron']],
  },
  {
    nombre: 'La Cámara de la Balanza', ancho: 1900, muro: ['#9a5f3e', '#7c4830', '#b87650'], piso: '#a3714c', luz: '#ffc46b', deco: 'cadenas',
    pinchos: [330, 520, 1400], plats: [[410, -98, 130], [640, -90, 100], [1220, -92, 140], [1580, -98, 130]],
    ida: [['b', 'Una reja, una balanza y una estatua que no sé cuánto pesa.'], ['t', 'Medir antes de afirmar. Me gusta esta sala.']],
    vuelta: [['b', 'Con el elefante encima, la balanza ya no es la misma.'], ['t', 'Cargar el tesoro también tiene un costo.']],
    olas: [['centinela', 'dron'], ['golem', 'centinela']],
  },
  {
    nombre: 'El Laberinto de Cristal', ancho: 1900, muro: ['#6a5191', '#513b75', '#8468ab'], piso: '#74609a', luz: '#d6a5ff', deco: 'cristales',
    pinchos: [380, 580, 1330, 1540], plats: [[240, -92, 110], [470, -104, 110], [1190, -92, 120], [1430, -104, 110]],
    ida: [['t', 'Detecto un laberinto. Está iluminado.'], ['b', 'Mirá bien por dónde vamos. Todo lo que se sube, después se baja.']],
    vuelta: [['b', 'Se apagaron los cristales. Es el mismo laberinto, a oscuras.'], ['t', 'Espero que uno de los dos haya prestado atención.']],
    olas: [['bestia', 'bestia'], ['dron', 'dron', 'bestia']],
  },
  {
    nombre: 'La Cima', ancho: 1500, muro: ['#c98d63', '#a96d4e', '#e0ab7c'], piso: '#c99a72', luz: '#ffe2a0', deco: 'cielo',
    pinchos: [], plats: [[320, -92, 130], [1130, -92, 130]],
    ida: [['b', '¡La cima! Mirá esa vista, Tuerca.'], ['t', 'Hermosa. Cuatro cofres. Tres tienen trampa.']],
    vuelta: [], olas: [],
  },
];
const NIVELES = {
  explorador: { nombre: 'Explorador', tiempo: 1, vida: 1, extra: 0, largo: 0 },
  leyenda: { nombre: 'Leyenda', tiempo: 0.72, vida: 1.35, extra: 1, largo: 1 },
};
const MAX_CORAZONES = 5;

/* ---------- Estado ---------- */
const juego = {
  modo: 'menu', // menu | dialogo | andar | enigma | combate | corte | fin
  pausa: false, sala: 0, vuelta: false, abierto: 0, resuelta: false, corazones: MAX_CORAZONES, pistas: 3, monedas: 0,
  nivel: 'explorador', semilla: 1, t: 0, tesoro: false, arena: false, oleada: 0,
  datos: null,
};
const datosNuevos = () => ({ tiempo: 0, golpes: 0, limpias: 0, peleas: 0, enemigos: 0, caidas: 0 });
juego.datos = datosNuevos();
let sala = SALAS[0], enigma = null, balas = [], enemigos = [], particulas = [], cosas = [], rocas = [], ondas = [], textos = [];
let cam = { x: 0, sacudon: 0 }, fundido = 0, fundidoA = 0, alNegro = null, rocaT = 3;
const bruno = { x: 80, y: 0, vx: 0, vy: 0, cara: 1, suelo: true, fase: 0, inv: 0, tiro: 0, apunta: 0, salto: 0, coyote: 0, retro: 0, baja: 0 };
const tuerca = { x: 20, y: 0, cara: 1, tiro: 0, carga: 0, fase: 0 };
const nivel = () => NIVELES[juego.nivel];
const MURO = () => sala.ancho / 2;
const X_APARATO = () => MURO() + (juego.vuelta ? 175 : -175);

function guardar() {
  if (juego.arena) return;
  const { sala: s, vuelta, corazones, pistas, monedas, nivel: n, semilla: k, tesoro, datos } = juego;
  memoria.guardar('partida', { sala: s, vuelta, corazones, pistas, monedas, nivel: n, semilla: k, tesoro, datos });
}

/* ---------- Entrada ---------- */
const teclas = {};
const mapa = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'salto', KeyW: 'salto', Space: 'salto', ArrowDown: 'abajo', KeyS: 'abajo', KeyJ: 'fuego', KeyX: 'fuego', KeyE: 'pulso', KeyQ: 'pulso' };
const raton = { x: 0, y: 0, manda: false };
addEventListener('keydown', (e) => {
  sonido.iniciar();
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) alternarPausa(); return; }
  if (juego.pausa) return;
  if (juego.modo === 'dialogo' && !$('dialogo').hidden && ['Space', 'Enter', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); if (!e.repeat) seguirDialogo(); return; }
  const a = mapa[e.code];
  if (enigma && enigma.tecla) { if (a && a !== 'fuego' && a !== 'pulso' && enigma.tecla(a, true)) e.preventDefault(); return; }
  if (enigma && /^Digit[1-6]$/.test(e.code)) { const b = $('capa').querySelectorAll('[data-k]')[+e.code[5] - 1]; if (b && !b.disabled) b.click(); return; }
  if (!a || (juego.modo !== 'andar' && juego.modo !== 'combate')) return;
  e.preventDefault();
  if (a === 'fuego') raton.manda = false;
  if (!e.repeat) pulsar(a);
});
addEventListener('keyup', (e) => { const a = mapa[e.code]; if (!a) return; teclas[a] = false; if (enigma && enigma.tecla) enigma.tecla(a, false); });
addEventListener('blur', soltarTodo);
document.addEventListener('visibilitychange', () => { if (document.hidden) { soltarTodo(); if (juego.modo === 'combate' && !juego.pausa) alternarPausa(); } });
function soltarTodo() { for (const k in teclas) teclas[k] = false; document.querySelectorAll('#tactil .on').forEach((b) => b.classList.remove('on')); }
function pulsar(a) {
  teclas[a] = true;
  if (a === 'salto') bruno.salto = 0.13;
  if (a === 'abajo') bruno.baja = 0.2;
  if (a === 'pulso') pulso();
}
const lienzo = $('lienzo');
lienzo.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { raton.x = e.clientX; raton.y = e.clientY; } });
lienzo.addEventListener('pointerdown', (e) => {
  sonido.iniciar();
  if (e.pointerType !== 'mouse' || e.button !== 0 || juego.modo !== 'combate') return;
  raton.x = e.clientX; raton.y = e.clientY; raton.manda = true; teclas.fuego = true;
});
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') teclas.fuego = false; });
lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
document.querySelectorAll('#tactil button').forEach((b) => {
  const a = b.dataset.t;
  const no = () => { teclas[a] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); sonido.iniciar(); b.setPointerCapture(e.pointerId); raton.manda = false; b.classList.add('on'); if (!juego.pausa) pulsar(a); });
  b.addEventListener('pointerup', no); b.addEventListener('pointercancel', no); b.addEventListener('contextmenu', (e) => e.preventDefault());
});
$('btn-sonido').onclick = () => { sonido.iniciar(); sonido.alternar(); hud(); $('btn-sonido').blur(); };
$('btn-pausa').onclick = () => { $('btn-pausa').blur(); alternarPausa(); };

/* ---------- Interfaz ---------- */
const CORAZON = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.4a5.4 5.4 0 0 1 7.6-7.6l1 1 1-1a5.4 5.4 0 0 1 7.6 7.6z" fill="${c}" stroke="#14212b" stroke-width="1.5"/></svg>`;
function hud() {
  const v = juego.corazones;
  let h = `<div class="corazones" role="img" aria-label="${v} corazones de ${MAX_CORAZONES}">`;
  for (let i = 0; i < MAX_CORAZONES; i++) h += CORAZON(i < v ? '#ff5a3c' : 'rgba(20,33,43,.6)');
  h += '</div>';
  if (juego.modo === 'combate') h += `<div class="cargas">Pulso <span class="pulso-barra"><b style="width:${tuerca.carga * 100}%"></b></span></div>`;
  else if (!juego.arena) h += `<div class="cargas" aria-label="${juego.pistas} pistas">Pistas ${[0, 1, 2].map((i) => `<i class="${i < juego.pistas ? 'si' : ''}"></i>`).join('')}</div>`;
  $('hud-vida').innerHTML = h;
  $('hud-monedas').textContent = juego.arena ? `Oleada ${juego.oleada}` : `◉ ${juego.monedas}`;
  $('btn-sonido').classList.toggle('apagado', !sonido.si);
  $('tactil').classList.toggle('combate', juego.modo === 'combate');
  $('tactil').hidden = !TACTIL || juego.pausa || (juego.modo !== 'andar' && juego.modo !== 'combate');
  dibujarMonte();
}
/* La montaña: cuatro salas de subida, la cima y cuatro de bajada */
const PUNTOS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [14 + i * 24, 54 - (4 - Math.abs(4 - i)) * 11.2]);
function dibujarMonte() {
  const m = $('hud-monte');
  m.style.visibility = juego.arena ? 'hidden' : '';
  const aqui = juego.vuelta ? 8 - juego.sala : juego.sala;
  const linea = (a, b) => PUNTOS.slice(a, b + 1).map((p) => p.join(',')).join(' ');
  let s = `<polyline points="${linea(0, 4)}" fill="none" stroke="rgba(243,233,210,.35)" stroke-width="3"/>`;
  s += `<polyline points="${linea(4, 8)}" fill="none" stroke="rgba(243,233,210,.35)" stroke-width="3" stroke-dasharray="${juego.tesoro ? 'none' : '2 6'}"/>`;
  if (aqui) s += `<polyline points="${linea(0, Math.min(aqui, 4))}" fill="none" stroke="#f2b134" stroke-width="4"/>`;
  if (aqui > 4) s += `<polyline points="${linea(4, aqui)}" fill="none" stroke="#ff5a3c" stroke-width="4"/>`;
  PUNTOS.forEach(([x, y], i) => {
    if (i > 4 && !juego.tesoro) return; // la bajada recién aparece al llegar a la cima
    const c = i === aqui ? '#f3e9d2' : i < aqui ? (i > 4 ? '#ff5a3c' : '#f2b134') : '#2c4652';
    s += `<circle cx="${x}" cy="${y}" r="${i === aqui ? 7 : 5}" fill="${c}" stroke="#14212b" stroke-width="2"/>`;
  });
  m.innerHTML = s;
}
let cartelT = 0;
function cartel(t, sub = '', alarma = false, seg = 2.2) {
  const c = $('cartel');
  c.innerHTML = t + (sub ? `<small>${sub}</small>` : '');
  c.className = 'ver' + (alarma ? ' alarma' : '');
  clearTimeout(cartelT);
  cartelT = setTimeout(() => { c.className = alarma ? 'alarma' : ''; }, seg * 1000);
}
function quitarCartel() { clearTimeout(cartelT); $('cartel').className = ''; }
function ayuda(h) { $('ayuda').hidden = !h || TACTIL; $('ayuda').innerHTML = h || ''; }
function abrirCapa(html, clase = '') { const c = $('capa'); c.className = clase; c.innerHTML = html; c.hidden = false; c.scrollTop = 0; return c; }
function cerrarCapa() { $('capa').hidden = true; $('capa').innerHTML = ''; }

let colaDialogo = [], alTerminar = null;
function dialogo(lineas, fin) {
  if (!lineas.length) { fin(); return; }
  soltarTodo(); juego.modo = 'dialogo'; colaDialogo = lineas.slice(); alTerminar = fin; hud(); mostrarLinea();
}
function mostrarLinea() {
  const [q, t] = colaDialogo[0];
  $('dialogo').hidden = false;
  $('d-quien').textContent = q === 'b' ? 'Bruno' : 'Tuerca';
  $('d-que').textContent = t;
  sonido.nota(q === 'b' ? 180 : 620, 0.07, q === 'b' ? 'triangle' : 'square', 0.05);
  const r = $('retrato').getContext('2d');
  r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, 144, 144);
  if (q === 'b') { r.translate(66, 262); r.scale(2.5, 2.5); dibujarBruno(r, { cara: 1, fase: 0, suelo: true, vx: 0, tesoro: false }); }
  else { r.translate(72, 138); r.scale(2.25, 2.25); dibujarTuerca(r, { cara: 1, fase: 0, vuela: false }); }
}
function seguirDialogo() {
  colaDialogo.shift();
  if (colaDialogo.length) { mostrarLinea(); return; }
  $('dialogo').hidden = true; $('dialogo').blur();
  const f = alTerminar; alTerminar = null; if (f) f();
}
$('dialogo').onclick = () => { sonido.iniciar(); if (!juego.pausa) seguirDialogo(); };

/* ---------- Menú, pausa y finales ---------- */
function menu() {
  juego.modo = 'menu'; juego.arena = false; juego.vuelta = false; juego.tesoro = false; juego.pausa = false; enigma = null;
  enemigos = []; balas = []; particulas = []; rocas = []; ondas = []; fundido = fundidoA = 0;
  $('hud').hidden = true; $('tactil').hidden = true; $('dialogo').hidden = true; ayuda(''); quitarCartel();
  const p = memoria.leer('partida'), rec = memoria.leer('arena');
  const c = abrirCapa(`<div class="menu-caja">
    <h1>La mitad del camino</h1>
    <p>Cinco salas hasta un tesoro. Cuatro de ellas las vas a cruzar dos veces.</p>
    <div class="niveles" role="group" aria-label="Dificultad">${Object.entries(NIVELES).map(([k, n]) => `<button data-n="${k}" aria-pressed="${k === juego.nivel}">${n.nombre}</button>`).join('')}</div>
    <div class="fila">
      <button class="btn oro" id="m-jugar">${p ? 'Partida nueva' : 'Empezar a subir'}</button>
      ${p ? `<button class="btn" id="m-seguir">Continuar: ${p.vuelta ? 'bajada' : 'subida'}, sala ${p.sala + 1}</button>` : ''}
      <button class="btn" id="m-arena">Solo combate${rec ? ` (récord: ${rec})` : ''}</button>
    </div>
    <p class="pie"><a href="../">← Todos los juegos</a> · El Elefante Económico</p>
  </div>`, 'menu');
  c.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { juego.nivel = b.dataset.n; c.querySelectorAll('[data-n]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }; });
  $('m-jugar').onclick = () => {
    sonido.iniciar();
    Object.assign(juego, { sala: 0, vuelta: false, tesoro: false, corazones: MAX_CORAZONES, pistas: 3, monedas: 0, semilla: entero(1, 1e9), datos: datosNuevos() });
    empezar();
  };
  if (p) $('m-seguir').onclick = () => { sonido.iniciar(); Object.assign(juego, p); if (juego.corazones < 3) juego.corazones = 3; empezar(); };
  $('m-arena').onclick = () => { sonido.iniciar(); empezarArena(); };
}
function empezar() { cerrarCapa(); $('hud').hidden = false; entrarSala(juego.sala, juego.vuelta); }

function alternarPausa() {
  if (['menu', 'fin'].includes(juego.modo)) return;
  juego.pausa = !juego.pausa; soltarTodo();
  let v = $('velo');
  if (!juego.pausa) { if (v) v.remove(); hud(); return; }
  v = document.createElement('div');
  v.id = 'velo'; v.style.cssText = 'position:fixed;inset:0;z-index:20;display:grid;place-items:center;padding:14px;background:rgba(8,14,19,.92)';
  v.innerHTML = `<div class="panel"><h2>Pausa</h2>
    <p class="suave">Moverse: <kbd>←</kbd> <kbd>→</kbd> o <kbd>A</kbd> <kbd>D</kbd>. Saltar: <kbd>Espacio</kbd>. Bajar de una plataforma: <kbd>↓</kbd>.<br>
    En combate, disparar: mantené el <b>clic</b> (apunta el mouse) o <kbd>J</kbd> (apunta solo). Pulso de Tuerca: <kbd>E</kbd>.</p>
    <p class="suave">En el celular, usá los botones de la pantalla: Bruno apunta solo.</p>
    <div class="fila"><button class="btn oro" id="p-seguir">Seguir</button><button class="btn" id="p-salir">Salir al menú</button></div>
    ${juego.arena ? '' : '<p class="suave" style="margin:14px 0 0">La partida queda guardada al entrar en cada sala.</p>'}</div>`;
  document.body.appendChild(v);
  $('p-seguir').onclick = alternarPausa;
  $('p-salir').onclick = () => { v.remove(); juego.pausa = false; menu(); };
  $('p-seguir').focus();
  hud();
}

function derrota() {
  juego.modo = 'fin'; enigma = null; juego.datos.caidas++; soltarTodo(); hud(); ayuda(''); $('hud').hidden = true;
  if (juego.arena) {
    const n = juego.oleada - 1, rec = memoria.leer('arena') || 0;
    if (n > rec) memoria.guardar('arena', n);
    abrirCapa(`<div class="panel"><h2>${n === 1 ? 'Superaste 1 oleada' : `Superaste ${n} oleadas`}</h2>
      <p>${n > rec ? '¡Récord nuevo!' : `Tu récord es ${rec}.`} Destruiste ${juego.datos.enemigos} guardianes.</p>
      <div class="fila"><button class="btn oro" id="f-otra">Otra vez</button><button class="btn" id="f-menu">Menú</button></div></div>`);
    $('f-otra').onclick = () => { cerrarCapa(); empezarArena(); };
  } else {
    abrirCapa(`<div class="panel ${juego.vuelta ? 'vuelta' : ''}"><h2>${juego.vuelta ? 'Tan cerca de la salida' : 'La montaña ganó esta vez'}</h2>
      <p>${juego.vuelta ? 'Tenés el tesoro, pero todavía no volviste. Un tesoro que no sale del templo no es de nadie.' : 'Tuerca te arrastró hasta la entrada de la sala. Podés volver a intentarlo desde acá.'}</p>
      <div class="fila"><button class="btn oro" id="f-otra">Reintentar la sala</button><button class="btn" id="f-menu">Menú</button></div></div>`);
    $('f-otra').onclick = () => { juego.corazones = MAX_CORAZONES; juego.pistas = Math.max(1, juego.pistas); empezar(); };
  }
  $('f-menu').onclick = menu;
  $('f-otra').focus();
}

function reloj(s) { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function victoria() {
  juego.modo = 'fin'; memoria.borrar('partida'); $('hud').hidden = true; $('tactil').hidden = true; ayuda('');
  fx.tesoro();
  const d = juego.datos;
  const pts = juego.monedas * 10 + d.limpias * 250 + d.enemigos * 20 + juego.corazones * 60 + juego.pistas * 80 - d.caidas * 150 + Math.max(0, 900 - Math.round(d.tiempo));
  const total = Math.max(0, Math.round(pts * (juego.nivel === 'leyenda' ? 1.5 : 1))), rec = memoria.leer('record') || 0;
  if (total > rec) memoria.guardar('record', total);
  abrirCapa(`<div class="panel">
    <p class="moraleja">La cima es la mitad del camino. También hay que saber volver.</p>
    <p>Bruno y Tuerca salieron del templo con el Elefante de Oro. Llegar arriba los hizo famosos un rato; volver los dejó contarlo. En una montaña, en un proyecto o en una inversión, la salida también se planifica.</p>
    <dl class="datos">
      <dt>Salas de bajada resueltas sin pelear</dt><dd>${d.limpias} de 4</dd>
      <dt>Guardianes destruidos</dt><dd>${d.enemigos}</dd>
      <dt>Golpes recibidos</dt><dd>${d.golpes}</dd>
      <dt>Tiempo</dt><dd>${reloj(d.tiempo)}</dd>
      <dt>Puntaje${total > rec ? ' (récord nuevo)' : ` (récord: ${rec})`}</dt><dd>${total}</dd>
    </dl>
    <div class="fila"><button class="btn oro" id="f-otra">Volver a empezar</button><button class="btn" id="f-comp">Compartir</button><a class="btn" href="../">Más juegos</a></div></div>`);
  $('f-otra').onclick = menu;
  $('f-comp').onclick = async () => {
    const texto = `Subí a la cima y volví: ${total} puntos en La Mitad del Camino, de El Elefante Económico.`, url = location.href.split(/[?#]/)[0];
    try {
      if (navigator.share) await navigator.share({ text: texto, url });
      else { await navigator.clipboard.writeText(`${texto} ${url}`); $('f-comp').textContent = 'Texto copiado'; }
    } catch (e) { /* cancelado */ }
  };
}

/* ---------- Recorrido ---------- */
function transicion(f) { fundidoA = 1; alNegro = f; }
function entrarSala(n, vuelta) {
  juego.sala = n; juego.vuelta = vuelta; sala = SALAS[n];
  juego.abierto = 0; juego.resuelta = false; enigma = null;
  enemigos = []; balas = []; particulas = []; rocas = []; ondas = []; textos = []; rocaT = 3; juego.olas = null;
  Object.assign(bruno, { x: vuelta ? sala.ancho - 90 : 90, y: 0, vx: 0, vy: 0, cara: vuelta ? -1 : 1, inv: 0, salto: 0 });
  tuerca.x = bruno.x - bruno.cara * 60; tuerca.y = 0; tuerca.carga = 0;
  cosas = [];
  if (n < 4) {
    const lado = vuelta ? 1 : 0; // monedas solo en la mitad que falta recorrer con peligro
    sala.plats.forEach(([x, y, w], i) => { if ((i > 1 ? 1 : 0) === lado || !vuelta) for (let k = 0; k < 3; k++) cosas.push({ t: 'moneda', x: x + w * (0.25 + k * 0.25), y: y - 26 }); });
    sala.pinchos.forEach((x) => cosas.push({ t: 'moneda', x, y: -108 }));
  }
  cam.x = bruno.x; fundido = 1; fundidoA = 0;
  guardar(); prepararFondo(); hud();
  cartel(sala.nombre, `${vuelta ? 'Bajada' : 'Subida'} · sala ${n + 1}`, vuelta, 2.4);
  dialogo(vuelta ? sala.vuelta : sala.ida, () => {
    juego.modo = 'andar'; hud();
    if (n === 0 && !vuelta) ayuda('<kbd>←</kbd> <kbd>→</kbd> moverse &nbsp; <kbd>Espacio</kbd> saltar los pinchos');
    if (n === 3 && vuelta) ayuda('Ahora se camina hacia la izquierda. Cuidado con las piedras que caen.');
  });
}
function llegoAlAparato() {
  if (juego.resuelta || enigma) return;
  ayuda(''); soltarTodo(); bruno.vx = 0;
  abrirEnigma();
}
function herir(desde) {
  if (bruno.inv > 0 || juego.modo === 'fin' || juego.modo === 'corte') return;
  juego.corazones--; juego.datos.golpes++; bruno.inv = 1.4; cam.sacudon = 9; fx.dano();
  bruno.vy = -280; bruno.retro = 0.2; bruno.vx = (bruno.x < desde ? -1 : 1) * 260; bruno.suelo = false;
  chispas(bruno.x, bruno.y - 45, '#ff5a3c', 12);
  hud();
  if (juego.corazones <= 0) derrota();
}
function abrirMuro() { juego.resuelta = true; fx.piedra(); cam.sacudon = 6; }

/* ---------- Enigmas ---------- */
function abrirEnigma() {
  juego.modo = 'enigma'; hud();
  const v = juego.vuelta, n = juego.sala;
  enigma = { t: 0, max: 0, vivo: true };
  const c = abrirCapa(`<div class="panel ${v ? 'vuelta' : ''}">
    <h2 id="e-titulo"></h2><p id="e-texto" class="suave"></p>
    <div class="tiempo" id="e-tiempo" hidden><b></b></div>
    <div id="e-zona"></div><p class="mensaje" id="e-msj" aria-live="polite"></p>
    <div class="pie-enigma"><button class="btn" id="e-pista"></button>${v ? '<button class="enlace" id="e-pelear">Prefiero pelear</button>' : ''}</div></div>`);
  if (v) c.querySelector('#e-pelear').onclick = () => { if (enigma && enigma.vivo) falla('Vos lo pediste.'); };
  const pista = c.querySelector('#e-pista');
  const pintarPista = () => { pista.textContent = `Pedirle una pista a Tuerca (${juego.pistas})`; pista.disabled = !juego.pistas; };
  pista.onclick = () => { if (!juego.pistas || !enigma || !enigma.vivo || !enigma.pista) return; if (enigma.pista() === false) return; juego.pistas--; sonido.nota(740, 0.12, 'triangle', 0.1); pintarPista(); hud(); };
  pintarPista();
  [enigmaGlifos, enigmaPuente, enigmaBalanza, enigmaLaberinto, enigmaCofres][n](v);
}
const ponerTexto = (t, p) => { $('e-titulo').textContent = t; $('e-texto').innerHTML = p; };
const mensaje = (t) => { const m = $('e-msj'); if (m) m.textContent = t; };
function cronometro(s) { enigma.max = enigma.t = s * nivel().tiempo; $('e-tiempo').hidden = false; }
function acierta(t = '¡Bien!') {
  const e = enigma; if (!e.vivo) return; e.vivo = false; fx.bien(); mensaje(t);
  setTimeout(() => {
    if (enigma !== e) return;
    enigma = null; cerrarCapa();
    if (juego.sala === 4) { hallazgo(); return; }
    if (juego.vuelta) juego.datos.limpias++;
    juego.modo = 'andar'; hud(); abrirMuro();
    cartel(juego.vuelta ? 'Los guardianes siguen dormidos' : 'El camino se abre', '', false, 1.8);
  }, 1000);
}
/* En la subida un error cuesta un corazón; en la bajada despierta a los guardianes */
function falla(t) {
  const e = enigma; if (!e.vivo) return; e.vivo = false; fx.mal(); cam.sacudon = 8;
  if (juego.vuelta) {
    mensaje(t);
    setTimeout(() => { if (enigma !== e) return; enigma = null; cerrarCapa(); despertar(); }, 1300);
    return;
  }
  juego.corazones--; juego.datos.golpes++; hud(); mensaje(`${t} Perdés un corazón.`);
  setTimeout(() => {
    if (enigma !== e) return;
    if (juego.corazones <= 0) { enigma = null; derrota(); } else abrirEnigma();
  }, 1900);
}

/* Sala 1: repetir la secuencia; a la vuelta, al revés */
const GLIFOS = [
  ['#f2b134', '<circle cx="50" cy="50" r="17"/><path d="M50 12v12M50 76v12M12 50h12M76 50h12M23 23l9 9M68 68l9 9M23 77l9-9M68 32l9-9"/>'],
  ['#8fd0ff', '<path d="M64 16a36 36 0 1 0 18 52A30 30 0 0 1 64 16z"/>'],
  ['#4fc1a6', '<path d="M10 78 38 28l16 28 10-16 26 38z"/>'],
  ['#ff8a65', '<path d="M50 50a6 6 0 0 1 8 6 14 14 0 0 1-26-2 22 22 0 0 1 38-16 30 30 0 0 1-12 48"/>'],
  ['#d6a5ff', '<path d="M8 50s16-26 42-26 42 26 42 26-16 26-42 26S8 50 8 50z"/><circle cx="50" cy="50" r="10"/>'],
  ['#e8e1c4', '<path d="M8 36q14-14 28 0t28 0 28 0M8 60q14-14 28 0t28 0 28 0"/>'],
];
const TONOS = [262, 311, 370, 440, 523, 622];
function enigmaGlifos(v) {
  const e = enigma, largo = (v ? 5 : 4) + nivel().largo, sec = [];
  while (sec.length < largo) { const g = entero(0, 5); if (g !== sec[sec.length - 1]) sec.push(g); }
  const meta = v ? sec.slice().reverse() : sec;
  ponerTexto(v ? 'Los glifos, al revés' : 'Los glifos se encienden', v ? 'Mirá la secuencia y repetila <b>desde el último hasta el primero</b>. Un solo error despierta a los guardianes.' : 'Mirá en qué orden se encienden y repetilo.');
  $('e-zona').innerHTML = `<div class="glifos">${GLIFOS.map(([c, d], i) => `<button class="glifo" data-k style="--c:${c}" aria-label="Glifo ${i + 1}"><svg viewBox="0 0 100 100">${d}</svg></button>`).join('')}</div><div class="marcas">${meta.map(() => '<i></i>').join('')}</div>`;
  const bs = [...$('e-zona').querySelectorAll('.glifo')], ms = [...$('e-zona').querySelectorAll('.marcas i')];
  let pos = 0, oye = false;
  const luz = (i, ms2 = 380) => { bs[i].classList.add('luz'); sonido.nota(TONOS[i], ms2 / 1000, 'triangle', 0.14); setTimeout(() => bs[i].classList.remove('luz'), ms2); };
  const mostrar = () => {
    oye = false; mensaje('Mirá…');
    const paso = juego.nivel === 'leyenda' ? 480 : 640;
    sec.forEach((g, i) => setTimeout(() => { if (enigma === e && e.vivo) luz(g, paso * 0.66); }, 700 + i * paso));
    setTimeout(() => { if (enigma !== e) return; oye = true; mensaje(v ? 'Ahora vos, de atrás para adelante' : 'Ahora vos'); if (v && !e.max) cronometro(20); }, 750 + sec.length * paso);
  };
  bs.forEach((b, i) => {
    b.onclick = () => {
      if (!oye || !e.vivo) return;
      luz(i, 220);
      if (i !== meta[pos]) { falla('Ese no era.'); return; }
      ms[pos++].classList.add('si');
      if (pos === meta.length) acierta();
    };
  });
  e.pista = () => { if (!oye) return false; pos = 0; ms.forEach((m) => m.classList.remove('si')); mostrar(); };
  e.prueba = () => meta; mostrar();
}

/* Sala 2: aplicar operaciones; a la vuelta, deshacerlas */
function enigmaPuente(v) {
  const e = enigma, pasos = 4 + nivel().largo;
  let nums, ops;
  do {
    nums = [entero(3, 9)]; ops = [];
    for (let i = 0; i < pasos; i++) {
      const a = nums[i], posibles = [];
      if (a <= 24) posibles.push(['×', entero(2, 4)], ['×', entero(2, 3)]);
      [2, 3, 4, 5].forEach((d) => { if (a % d === 0 && a / d > 2) posibles.push(['÷', d]); });
      posibles.push(['+', entero(6, 19)]);
      if (a > 20) posibles.push(['−', entero(4, a - 8 > 17 ? 17 : a - 8)]);
      let o; do { o = elegir(posibles); } while (posibles.length > 1 && ops.length && o[0] === ops[ops.length - 1][0] && Math.random() < 0.9);
      ops.push(o);
      nums.push(o[0] === '×' ? a * o[1] : o[0] === '÷' ? a / o[1] : o[0] === '+' ? a + o[1] : a - o[1]);
    }
  } while (new Set(ops.map((o) => o[0])).size < 3);
  ponerTexto(v ? 'El puente, desde el otro lado' : 'Las losas del puente', v ? 'El puente se armó de izquierda a derecha y estás en el extremo <b>final</b>. ¿Qué número había antes de cada operación?' : 'Cada operación transforma el número. Elegí la losa con el resultado.');
  let k = 0; // losas ya colocadas
  const pintar = () => {
    const vis = (i) => (v ? i >= pasos - k : i <= k), hoy = v ? pasos - k - 1 : k + 1, buena = nums[hoy];
    let h = '<div class="losas-camino">';
    nums.forEach((x, i) => { h += `<span class="losa-n ${i === hoy ? 'hoy' : ''}">${vis(i) ? x : '?'}</span>`; if (i < pasos) h += `<span class="losa-op">${ops[i].join('')}</span>`; });
    h += '</div><div class="opciones">';
    const [o, q] = ops[v ? hoy : hoy - 1], base = nums[v ? hoy + 1 : hoy - 1], mal = new Set();
    if (v) { // el error típico: volver a aplicar la operación en vez de deshacerla
      const re = o === '×' ? base * q : o === '÷' ? base / q : o === '+' ? base + q : base - q;
      if (Number.isInteger(re) && re > 0) mal.add(re);
    }
    [buena + q, buena - q, buena + 1, buena - 1, buena + 10, buena - 10, buena + 2, buena + 3].sort(() => Math.random() - 0.5).forEach((x) => { if (mal.size < 3 && x > 0) mal.add(x); mal.delete(buena); });
    for (let x = buena + 4; mal.size < 3; x++) mal.add(x);
    mezclar([buena, ...mal]).forEach((x) => { h += `<button class="opcion" data-k data-x="${x}">${x}</button>`; });
    $('e-zona').innerHTML = h + '</div>';
    $('e-zona').querySelectorAll('.opcion').forEach((b) => {
      b.onclick = () => {
        if (!e.vivo) return;
        if (+b.dataset.x !== buena) { falla(`No: era ${buena}.`); return; }
        k++; sonido.nota(330 + k * 60, 0.18, 'triangle', 0.13);
        if (k === pasos) { $('e-zona').querySelector('.hoy').textContent = buena; acierta('¡Las losas suben!'); } else pintar();
      };
    });
    e.prueba = () => buena;
  };
  e.pista = () => { const m = [...$('e-zona').querySelectorAll('.opcion:not(:disabled)')].filter((b) => +b.dataset.x !== e.prueba()); mezclar(m).slice(0, 2).forEach((b) => { b.disabled = true; }); };
  if (v) cronometro(50);
  pintar();
}

/* Sala 3: hallar un peso desconocido; a la vuelta, equilibrar usando los dos platos */
function dibujoBalanza(ang, izq, der, etiqueta) {
  const r = ang * Math.PI / 180, L = 112, x1 = 200 - Math.cos(r) * L, y1 = 48 - Math.sin(r) * L, x2 = 200 + Math.cos(r) * L, y2 = 48 + Math.sin(r) * L;
  const plato = (x, y) => `<path d="M${x} ${y}l-44 66M${x} ${y}l44 66" stroke="#b9c3bd" stroke-width="2"/><path d="M${x - 52} ${y + 66}h104q-8 20-52 20t-52-20z" fill="#d99a3a" stroke="#14212b" stroke-width="2"/>`;
  const pesas = (l, x, y, c) => l.map((p, i) => { const w = 25, tx = x + (i - (l.length - 1) / 2) * (w + 2); return `<rect x="${tx - w / 2}" y="${y + 40}" width="${w}" height="26" rx="4" fill="${c}" stroke="#14212b" stroke-width="2"/><text x="${tx}" y="${y + 58}" text-anchor="middle" font-size="15" font-weight="800" fill="#14212b" font-family="Alegreya Sans,sans-serif">${p}</text>`; }).join('');
  const est = (x, y) => `<path d="M${x - 17} ${y + 64}v-22q0-24 17-24t17 24v22z" fill="#8f7bb3" stroke="#14212b" stroke-width="2"/><text x="${x}" y="${y + 54}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Alegreya Sans,sans-serif">${etiqueta}</text>`;
  const cxE = izq.length ? x1 - 30 : x1;
  return `<svg class="balanza" viewBox="0 0 400 205" role="img" aria-label="Balanza"><path d="M192 48h16l8 140h-32z" fill="#7c4830" stroke="#14212b" stroke-width="2"/><rect x="140" y="186" width="120" height="14" rx="5" fill="#9a5f3e" stroke="#14212b" stroke-width="2"/>
    ${plato(x1, y1)}${plato(x2, y2)}${est(cxE, y1)}${pesas(izq, x1 + (izq.length ? 20 : 0), y1, '#4fc1a6')}${pesas(der, x2, y2, '#f2b134')}
    <path d="M${x1} ${y1}L${x2} ${y2}" stroke="#d99a3a" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="48" r="10" fill="#f3e9d2" stroke="#14212b" stroke-width="2"/></svg>`;
}
function enigmaBalanza(v) {
  const e = enigma;
  if (!v) {
    const P = [1, 2, 4, 8, 16], meta = entero(6, 30), usa = new Set();
    let quedan = juego.nivel === 'leyenda' ? 5 : 6, ang = -16;
    ponerTexto('¿Cuánto pesa la estatua?', 'Armá un peso con las pesas y soltá la balanza: vas a ver hacia qué lado se inclina. Encontrá el equilibrio antes de quedarte sin pesadas.');
    const pintar = () => {
      const l = P.filter((p) => usa.has(p));
      $('e-zona').innerHTML = dibujoBalanza(ang, [], l, '?') + `<div class="pesas">${P.map((p) => `<button class="pesa ${usa.has(p) ? 'der' : ''}" data-k data-p="${p}" aria-pressed="${usa.has(p)}">${p}</button>`).join('')}</div><div class="centro"><button class="btn oro" id="e-soltar" ${l.length ? '' : 'disabled'}>Pesar ${l.reduce((a, b) => a + b, 0)} (quedan ${quedan})</button></div>`;
      $('e-zona').querySelectorAll('.pesa').forEach((b) => { b.onclick = () => { if (!e.vivo) return; const p = +b.dataset.p; if (usa.has(p)) usa.delete(p); else usa.add(p); sonido.nota(200 + p * 12, 0.08, 'triangle', 0.1); pintar(); }; });
      $('e-soltar').onclick = () => {
        if (!e.vivo) return;
        const s = [...usa].reduce((a, b) => a + b, 0); quedan--;
        ang = s === meta ? 0 : s > meta ? 13 : -13; fx.impacto(); pintar();
        if (s === meta) acierta(`¡Equilibrio! Pesaba ${meta}.`);
        else if (!quedan) falla(`Sin pesadas. Pesaba ${meta}.`);
        else mensaje(s > meta ? `La estatua pesa menos de ${s}.` : `La estatua pesa más de ${s}.`);
      };
    };
    e.pista = () => { quedan++; pintar(); const a = Math.max(1, meta - entero(1, 3)), b = Math.min(31, a + 4); mensaje(`Tuerca calcula: entre ${a} y ${b}. Y te presta una pesada más.`); };
    e.prueba = () => meta; pintar();
    return;
  }
  /* Pesas de Bachet: con 1, 3, 9 y 27 en ambos platos hay una sola solución */
  const P = [1, 3, 9, 27];
  let sol, meta;
  do { sol = P.map(() => entero(-1, 1)); meta = P.reduce((a, p, i) => a + p * sol[i], 0); } while (meta < 6 || !sol.includes(-1) || sol.filter((x) => x).length < 3);
  const pos = [0, 0, 0, 0]; let ang = -13;
  ponerTexto('Estatua más tesoro', `Ahora pesa <b>${meta}</b> y las pesas no alcanzan justo. Podés poner pesas en los <b>dos platos</b>: tocá cada una para cambiarla de lado. Tenés un solo intento.`);
  const pintar = () => {
    $('e-zona').innerHTML = dibujoBalanza(ang, P.filter((p, i) => pos[i] < 0), P.filter((p, i) => pos[i] > 0), meta) + `<div class="pesas">${P.map((p, i) => `<button class="pesa ${pos[i] > 0 ? 'der' : pos[i] < 0 ? 'izq' : ''}" data-k data-i="${i}">${p}<small>${pos[i] > 0 ? 'derecha' : pos[i] < 0 ? 'estatua' : 'afuera'}</small></button>`).join('')}</div><div class="centro"><button class="btn oro" id="e-soltar">Soltar la balanza</button></div>`;
    $('e-zona').querySelectorAll('.pesa').forEach((b) => { b.onclick = () => { if (!e.vivo) return; const i = +b.dataset.i; pos[i] = pos[i] === 0 ? 1 : pos[i] === 1 ? -1 : 0; sonido.nota(200 + P[i] * 10, 0.08, 'triangle', 0.1); pintar(); }; });
    $('e-soltar').onclick = () => {
      if (!e.vivo) return;
      const s = P.reduce((a, p, i) => a + p * pos[i], 0);
      ang = s === meta ? 0 : s > meta ? 15 : -15; pintar();
      if (s === meta) acierta('¡Equilibrio!'); else falla('La balanza se desploma.');
    };
  };
  e.pista = () => { const m = [3, 2, 1, 0].find((i) => pos[i] !== sol[i]); if (m === undefined) { mensaje('Así está bien. Soltala.'); return false; } pos[m] = sol[m]; pintar(); mensaje(`Tuerca acomodó la pesa de ${P[m]}.`); };
  e.prueba = () => sol; cronometro(80); pintar();
}

/* Sala 4: el mismo laberinto dos veces, primero con luz y después a oscuras */
function crearLaberinto() { // siempre el mismo para cada partida, con un recorrido ni corto ni eterno
  for (let k = 0; ; k++) { const l = trazarLaberinto(juego.semilla + k * 7919), n = l.ruta(0, 4, l.C - 1, 4).length; if (n >= 25 && n <= 42) return l; }
}
function trazarLaberinto(sem) {
  const C = 13, F = 9, r = semilla(sem), g = Array.from({ length: F }, () => Array.from({ length: C }, () => ({ d: false, b: false, v: false })));
  const pila = [[0, 4]]; g[4][0].v = true;
  while (pila.length) {
    const [x, y] = pila[pila.length - 1];
    const l = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => g[y + b] && g[y + b][x + a] && !g[y + b][x + a].v);
    if (!l.length) { pila.pop(); continue; }
    const [a, b] = l[Math.floor(r() * l.length)], nx = x + a, ny = y + b;
    if (a === 1) g[y][x].d = true; if (a === -1) g[ny][nx].d = true; if (b === 1) g[y][x].b = true; if (b === -1) g[ny][nx].b = true;
    g[ny][nx].v = true; pila.push([nx, ny]);
  }
  for (let i = 0; i < 5; i++) g[Math.floor(r() * F)][Math.floor(r() * (C - 1))].d = true;
  const pasa = (x, y, a, b) => (a === 1 ? x < C - 1 && g[y][x].d : a === -1 ? x > 0 && g[y][x - 1].d : b === 1 ? y < F - 1 && g[y][x].b : y > 0 && g[y - 1][x].b);
  const ruta = (x0, y0, x1, y1) => {
    const de = { [x0 + ',' + y0]: null }, q = [[x0, y0]];
    while (q.length) { const [x, y] = q.shift(); if (x === x1 && y === y1) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (pasa(x, y, a, b) && !(k in de)) { de[k] = [x, y]; q.push([x + a, y + b]); } } }
    const l = []; let p = [x1, y1]; while (p) { l.unshift(p); p = de[p.join()]; } return l;
  };
  return { C, F, pasa, ruta };
}
function enigmaLaberinto(v) {
  const e = enigma, L = crearLaberinto(), { C, F } = L, T = 44;
  const ini = v ? [C - 1, 4] : [0, 4], fin = v ? [0, 4] : [C - 1, 4];
  ponerTexto(v ? 'El mismo laberinto, a oscuras' : 'El laberinto iluminado', v ? 'Entrás por donde saliste. Llegá a la puerta de la izquierda antes de que se acabe el tiempo.' : `Llegá a la puerta de la derecha. ${TACTIL ? 'Usá las flechas de abajo.' : 'Usá las flechas del teclado.'} Mirá bien el camino.`);
  $('e-zona').innerHTML = `<canvas id="laberinto" width="${C * T}" height="${F * T}" role="img" aria-label="Laberinto"></canvas><div class="cruz"><span></span><button data-d="salto" aria-label="Arriba">▲</button><span></span><button data-d="izq" aria-label="Izquierda">◀</button><button data-d="abajo" aria-label="Abajo">▼</button><button data-d="der" aria-label="Derecha">▶</button></div>`;
  const cv = $('laberinto'), g = cv.getContext('2d'), DIR = { izq: [-1, 0], der: [1, 0], salto: [0, -1], abajo: [0, 1] };
  let [x, y] = ini, dx = x, dy = y, espera = 0, luz = 0; const apretadas = [], rastro = [[x, y]];
  e.tecla = (a, baja) => { if (!DIR[a]) return false; const i = apretadas.indexOf(a); if (baja && i < 0) { apretadas.push(a); espera = 0; } if (!baja && i >= 0) apretadas.splice(i, 1); return true; };
  $('e-zona').querySelectorAll('[data-d]').forEach((b) => { b.onpointerdown = (ev) => { ev.preventDefault(); b.setPointerCapture(ev.pointerId); e.tecla(b.dataset.d, true); }; b.onpointerup = b.onpointercancel = () => e.tecla(b.dataset.d, false); b.oncontextmenu = (ev) => ev.preventDefault(); });
  e.mover = (a, b) => { if (!e.vivo || !L.pasa(x, y, a, b)) return; x += a; y += b; rastro.push([x, y]); sonido.nota(140, 0.03, 'triangle', 0.05); if (x === fin[0] && y === fin[1]) acierta(v ? 'Te acordabas.' : '¡Salida!'); };
  e.pista = () => { luz = 4; };
  e.prueba = () => L.ruta(x, y, fin[0], fin[1]);
  e.paso = (dt) => {
    espera -= dt; luz = Math.max(0, luz - dt);
    if (apretadas.length && espera <= 0) { const [a, b] = DIR[apretadas[apretadas.length - 1]]; e.mover(a, b); espera = 0.13; }
    dx = mezcla(dx, x, Math.min(1, dt * 18)); dy = mezcla(dy, y, Math.min(1, dt * 18));
    const px = dx * T + T / 2, py = dy * T + T / 2;
    g.fillStyle = '#33264d'; g.fillRect(0, 0, cv.width, cv.height);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (!v) { g.strokeStyle = 'rgba(242,177,52,.45)'; g.lineWidth = 8; g.beginPath(); rastro.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * T + T / 2, b * T + T / 2)); g.stroke(); }
    if (luz > 0) { g.strokeStyle = '#4fc1a6'; g.lineWidth = 8; g.beginPath(); L.ruta(x, y, fin[0], fin[1]).forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * T + T / 2, b * T + T / 2)); g.stroke(); }
    g.strokeStyle = '#d6a5ff'; g.lineWidth = 5; g.beginPath();
    for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) {
      if (!L.pasa(i, j, 1, 0)) { g.moveTo((i + 1) * T, j * T); g.lineTo((i + 1) * T, (j + 1) * T); }
      if (!L.pasa(i, j, 0, 1)) { g.moveTo(i * T, (j + 1) * T); g.lineTo((i + 1) * T, (j + 1) * T); }
    }
    g.stroke(); g.strokeRect(2, 2, cv.width - 4, cv.height - 4);
    if (v && luz <= 0) {
      const o = g.createRadialGradient(px, py, T * 0.7, px, py, T * 1.9);
      o.addColorStop(0, 'rgba(9,7,16,0)'); o.addColorStop(1, 'rgba(9,7,16,1)');
      g.fillStyle = o; g.fillRect(0, 0, cv.width, cv.height);
    }
    g.fillStyle = '#4fc1a6'; g.beginPath(); g.roundRect(fin[0] * T + 10, fin[1] * T + 8, T - 20, T - 16, 5); g.fill();
    g.fillStyle = '#f2b134'; g.beginPath(); g.arc(px, py, 11, 0, TAU); g.fill(); g.strokeStyle = '#14212b'; g.lineWidth = 3; g.stroke();
  };
  cronometro(v ? 60 : 40);
}

/* Sala 5: cuatro cofres y una sola verdad */
const COFRES = [['Jade', '#4fc1a6'], ['Marfil', '#e8e1c4'], ['Cobre', '#e08a4f'], ['Cobalto', '#7fb4f0']];
function enigmaCofres() {
  const e = enigma;
  const frases = (i) => {
    const l = [['El tesoro está en este cofre.', (t) => t === i], ['El tesoro no está en este cofre.', (t) => t !== i]];
    for (let j = 0; j < 4; j++) if (j !== i) l.push([`El tesoro está en el cofre de ${COFRES[j][0]}.`, (t) => t === j], [`El tesoro no está en el cofre de ${COFRES[j][0]}.`, (t) => t !== j]);
    for (let j = 0; j < 4; j++) for (let k = j + 1; k < 4; k++) l.push([`El tesoro está en ${COFRES[j][0]} o en ${COFRES[k][0]}.`, (t) => t === j || t === k]);
    return l;
  };
  let f, meta;
  for (;;) {
    f = [0, 1, 2, 3].map((i) => elegir(frases(i)));
    const ok = [0, 1, 2, 3].filter((t) => f.filter((x) => x[1](t)).length === 1);
    if (ok.length === 1 && new Set(f.map((x) => x[0])).size === 4) { [meta] = ok; break; }
  }
  ponerTexto('Cuatro cofres, una sola verdad', '<b>Solo una</b> de las cuatro inscripciones es verdadera. ¿Dónde está el tesoro?');
  $('e-zona').innerHTML = `<div class="cofres">${f.map((x, i) => `<button class="cofre" data-k style="--c:${COFRES[i][1]}"><b>${COFRES[i][0]}</b><span>${x[0]}</span></button>`).join('')}</div>`;
  const bs = [...$('e-zona').querySelectorAll('.cofre')];
  bs.forEach((b, i) => { b.onclick = () => { if (!e.vivo) return; if (i === meta) { juego.cofre = i; acierta('Algo brilla adentro…'); } else { b.disabled = true; falla('¡Una trampa!'); } }; });
  e.pista = () => { const m = bs.filter((b, i) => i !== meta && !b.disabled); if (m.length < 2) return false; elegir(m).disabled = true; };
  e.prueba = () => meta;
}

/* ---------- La cima ---------- */
const luego = (s, f) => { const m = juego.marca; setTimeout(() => { if (juego.modo === 'corte' && juego.marca === m) f(); }, s * 1000); };
function hallazgo() {
  juego.modo = 'corte'; juego.marca = Math.random(); juego.resuelta = true; hud(); fx.tesoro();
  Object.assign(bruno, { cara: 1, vx: 0 });
  juego.brillo = 1;
  cartel('¡El Elefante de Oro!', '', false, 2.6);
  for (let i = 0; i < 50; i++) particulas.push({ x: X_COFRES + azar(-40, 40), y: azar(-90, -20), vx: azar(-160, 160), vy: azar(-380, -60), t: azar(0.6, 1.6), m: 1.6, c: '#ffd76a', r: azar(2, 5), g: 500 });
  luego(3, () => cartel('Fin', 'Gracias por jugar', false, 2.3));
  luego(5.6, () => { cam.sacudon = 22; fx.piedra(); fx.alarma(); juego.tesoro = true; hud(); cartel('…de la subida', 'La cima es la mitad del camino', true, 3.2); });
  luego(6.4, () => { cam.sacudon = 16; fx.piedra(); });
  luego(9, () => {
    juego.vuelta = true; prepararFondo();
    dialogo([['t', 'Bruno: el templo se está cerrando. Tenemos que volver por las cuatro salas.'], ['b', 'Ya las conocemos. ¿Qué tan difícil puede ser?'], ['t', 'Los enigmas ahora funcionan al revés. Y si fallamos uno, se despiertan los guardianes.'], ['b', 'Entonces tené listo el cañón.']], () => {
      juego.modo = 'andar'; hud(); ayuda('Volvé por donde viniste: hacia la izquierda');
      if (TACTIL) cartel('◀ A volver', '', true, 2);
    });
  });
}
const X_COFRES = 860;

/* ---------- Combate ---------- */
const TIPOS = {
  bestia: { vida: 4, r: 24, alto: 40 }, dron: { vida: 3, r: 22, alto: 0 }, centinela: { vida: 6, r: 24, alto: 74 }, golem: { vida: 22, r: 46, alto: 132 },
};
const arenaX = () => (juego.arena || juego.vuelta ? [MURO() + 70, sala.ancho - 50] : [50, MURO() - 70]);
function despertar() {
  juego.modo = 'combate'; juego.datos.peleas++; juego.corazones = Math.max(3, juego.corazones);
  bruno.inv = 1.5; tuerca.carga = 0.4; juego.ola = -1; juego.olas = sala.olas; juego.esperaOla = 1.6;
  fx.alarma(); fx.piedra(); cam.sacudon = 20; hud();
  cartel('¡Despertaron!', 'Destruí a los guardianes para seguir', true, 2.4);
  ayuda('Disparar: <b>clic</b> con el mouse o <kbd>J</kbd> &nbsp; Saltar: <kbd>Espacio</kbd> &nbsp; Pulso: <kbd>E</kbd>');
}
function empezarArena() {
  Object.assign(juego, { arena: true, vuelta: true, tesoro: false, corazones: MAX_CORAZONES, oleada: 0, datos: datosNuevos(), sala: entero(0, 3), abierto: 0, resuelta: false });
  sala = SALAS[juego.sala]; cosas = []; enemigos = []; balas = []; particulas = []; rocas = []; ondas = []; textos = []; enigma = null;
  Object.assign(bruno, { x: MURO() + 420, y: 0, vx: 0, vy: 0, cara: 1 }); tuerca.x = bruno.x - 60; tuerca.y = 0; cam.x = bruno.x;
  cerrarCapa(); $('hud').hidden = false; prepararFondo(); fundido = 1; fundidoA = 0;
  despertar(); juego.datos.peleas = 0;
}
function lanzarOla(l) {
  const [a, b] = arenaX();
  l.forEach((t) => {
    let x, n = 0; do { x = azar(a + 60, b - 60); } while (++n < 40 && (Math.abs(x - bruno.x) < 230 || enemigos.some((o) => Math.abs(o.x - x) < 80)));
    const v = Math.round(TIPOS[t].vida * nivel().vida * (juego.arena ? 1 + juego.oleada * 0.04 : 1));
    enemigos.push({ t, x, y: t === 'dron' ? -230 : 0, vx: 0, vy: 0, vida: v, max: v, nace: 1, fase: azar(0, 6), acc: azar(1, 2.2), aviso: 0, luz: 0, cara: x > bruno.x ? -1 : 1, suelo: true });
    polvo(x, 0, 10);
  });
  fx.piedra();
}
function pulso() {
  if (juego.modo !== 'combate' || tuerca.carga < 1) return;
  tuerca.carga = 0; fx.pulso(); cam.sacudon = 12; ondas.push({ x: tuerca.x, y: tuerca.y - 60, r: 10, t: 0.6, c: '#4fc1a6' });
  enemigos.slice().forEach((e) => { if (e.nace <= 0) pegar(e, 6); });
  balas = balas.filter((b) => b.amiga); rocas = rocas.filter((r) => !r.onda); hud();
}
const centro = (e) => e.y - (e.t === 'dron' ? 0 : TIPOS[e.t].alto * 0.55);
function pegar(e, d) {
  e.vida -= d; e.luz = 0.1; fx.impacto();
  if (e.vida > 0 || e.muerto) return;
  e.muerto = true; juego.datos.enemigos++; fx.explota(); cam.sacudon = Math.max(cam.sacudon, e.t === 'golem' ? 16 : 6);
  const y = centro(e), robot = e.t === 'dron' || e.t === 'centinela';
  chispas(e.x, y, robot ? '#ffb45e' : '#b78cff', e.t === 'golem' ? 40 : 18); polvo(e.x, y, 8);
  ondas.push({ x: e.x, y, r: 8, t: 0.35, c: robot ? '#ffb45e' : '#d6a5ff' });
  tuerca.carga = Math.min(1, tuerca.carga + (e.t === 'golem' ? 0.5 : 0.2));
  if (juego.corazones < MAX_CORAZONES && Math.random() < (e.t === 'golem' ? 1 : 0.2)) cosas.push({ t: 'corazon', x: e.x, y: Math.min(y, -30), vy: -160 });
  hud();
}
const masCerca = (x, y) => enemigos.filter((e) => e.nace <= 0).sort((a, b) => Math.hypot(a.x - x, centro(a) - y) - Math.hypot(b.x - x, centro(b) - y))[0];

function pasoCombate(dt) {
  const [a, b] = arenaX();
  /* Bruno dispara */
  bruno.tiro -= dt;
  const ox = bruno.x, oy = bruno.y - 58;
  if (raton.manda) { const m = aMundo(raton.x, raton.y); bruno.apunta = Math.atan2(m.y - oy, m.x - ox); if (teclas.fuego) bruno.cara = m.x < ox ? -1 : 1; }
  else { const e = masCerca(ox, oy); bruno.apunta = e ? Math.atan2(centro(e) - oy, e.x - ox) : bruno.cara > 0 ? 0 : Math.PI; if (teclas.fuego && e) bruno.cara = e.x < ox ? -1 : 1; }
  if (teclas.fuego && bruno.tiro <= 0) {
    bruno.tiro = 0.17; fx.tiro(); const g = bruno.apunta + azar(-0.03, 0.03);
    balas.push({ x: ox + Math.cos(g) * 34, y: oy + Math.sin(g) * 34, vx: Math.cos(g) * 780, vy: Math.sin(g) * 780, amiga: true, d: 1, t: 1.1, c: '#ffd76a' });
  }
  /* Tuerca ayuda sola */
  tuerca.tiro -= dt;
  const obj = masCerca(tuerca.x, tuerca.y - 60);
  if (obj && tuerca.tiro <= 0) {
    tuerca.tiro = 0.62; fx.tiroBot(); const g = Math.atan2(centro(obj) - (tuerca.y - 34), obj.x - tuerca.x); tuerca.cara = obj.x < tuerca.x ? -1 : 1;
    balas.push({ x: tuerca.x, y: tuerca.y - 34, vx: Math.cos(g) * 640, vy: Math.sin(g) * 640, amiga: true, d: 1, t: 1.2, c: '#6ff0d0' });
  }
  /* Oleadas */
  if (!enemigos.length) {
    juego.esperaOla -= dt;
    if (juego.esperaOla <= 0) {
      juego.ola++; juego.esperaOla = 1.3;
      if (juego.arena) {
        juego.oleada++; hud(); const n = juego.oleada, l = [];
        let p = 2 + n * 1.3; const coste = { bestia: 1, dron: 1, centinela: 1.6, golem: 4 };
        while (p >= 1 && l.length < 8) { const t = elegir(['bestia', 'dron', 'centinela', 'golem'].filter((k) => coste[k] <= p && (k !== 'golem' || (n >= 3 && !l.includes('golem'))))); l.push(t); p -= coste[t]; }
        if (n > 1 && juego.corazones < MAX_CORAZONES && n % 2) { juego.corazones++; fx.corazon(); hud(); }
        cartel(`Oleada ${n}`, '', false, 1.2); lanzarOla(l);
      } else if (juego.ola < juego.olas.length) lanzarOla(juego.olas[juego.ola].concat(nivel().extra ? ['bestia'] : []));
      else {
        juego.modo = 'andar'; balas = []; juego.corazones = Math.min(MAX_CORAZONES, juego.corazones + 1); hud(); ayuda(''); fx.bien(); abrirMuro(); teclas.fuego = false;
        cartel('Sala despejada', 'Recuperás un corazón. A seguir bajando.', false, 2);
        return;
      }
    }
  }
  /* Guardianes */
  for (const e of enemigos) {
    if (e.nace > 0) { e.nace -= dt * 1.1; continue; }
    e.fase += dt; e.luz = Math.max(0, e.luz - dt); e.acc -= dt;
    const dx = bruno.x - e.x, lado = Math.sign(dx) || 1, lejos = Math.abs(dx);
    if (e.t !== 'bestia' || e.suelo) e.cara = lado;
    if (e.t === 'bestia') {
      if (!e.suelo) { e.vy += 1500 * dt; e.y += e.vy * dt; if (e.y >= 0) { e.y = 0; e.suelo = true; e.vx = 0; polvo(e.x, 0, 4); } }
      else if (e.aviso > 0) { e.aviso -= dt; e.vx = 0; if (e.aviso <= 0) { e.suelo = false; e.vy = -470; e.vx = lado * limitar(lejos * 1.7, 200, 400); e.acc = azar(1.2, 2.2); sonido.nota(130, 0.2, 'sawtooth', 0.08, 80); } }
      else { e.vx = lado * 125; if (lejos < 260 && e.acc <= 0) e.aviso = 0.42; }
    } else if (e.t === 'dron') {
      e.vx = mezcla(e.vx, limitar((bruno.x + Math.sin(e.fase * 0.9 + e.max) * 210 - e.x) * 1.4, -170, 170), dt * 3);
      e.y = -215 + Math.sin(e.fase * 2.1) * 26;
      if (e.aviso > 0) { e.aviso -= dt; e.vx *= 0.9; if (e.aviso <= 0) { disparoMalo(e, 0); e.acc = azar(1.8, 2.8); } } else if (e.acc <= 0) e.aviso = 0.5;
    } else if (e.t === 'centinela') {
      if (e.aviso > 0) { e.aviso -= dt; e.vx = 0; if (e.aviso <= 0) { disparoMalo(e, -46); e.acc = azar(1.7, 2.6); } }
      else { e.vx = lejos > 300 ? lado * 72 : lejos < 170 ? -lado * 60 : 0; if (e.acc <= 0) e.aviso = 0.55; }
    } else {
      if (e.aviso > 0) { e.aviso -= dt; e.vx = 0; if (e.aviso <= 0) { fx.piedra(); cam.sacudon = 13; polvo(e.x, 0, 16); [-1, 1].forEach((s) => rocas.push({ onda: true, x: e.x + s * 50, y: 0, vx: s * 265, t: 2.6 })); e.acc = azar(2.3, 3.2); } }
      else { e.vx = lado * 46; if (e.acc <= 0 && lejos < 520) e.aviso = 0.8; }
    }
    e.x = limitar(e.x + e.vx * dt, a + 10, b - 10);
    if (Math.abs(e.x - bruno.x) < TIPOS[e.t].r + 9 && Math.abs(centro(e) - (bruno.y - 42)) < TIPOS[e.t].alto * 0.45 + 40) herir(e.x);
    if (juego.modo !== 'combate') return;
  }
  /* Balas */
  for (const p of balas) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt;
    if (p.y > -2 || p.x < a - 20 || p.x > b + 20) { p.t = 0; chispas(p.x, Math.min(p.y, -2), p.c, 3); continue; }
    if (p.amiga) {
      const e = enemigos.find((o) => !o.muerto && o.nace <= 0 && Math.abs(o.x - p.x) < TIPOS[o.t].r + 6 && Math.abs(centro(o) - p.y) < Math.max(TIPOS[o.t].alto * 0.55, 24) + 4);
      if (e) { p.t = 0; chispas(p.x, p.y, p.c, 4); pegar(e, p.d); }
    } else if (Math.abs(p.x - bruno.x) < 17 && Math.abs(p.y - (bruno.y - 43)) < 40) { p.t = 0; herir(p.x - p.vx); if (juego.modo !== 'combate') return; }
  }
  balas = balas.filter((p) => p.t > 0); enemigos = enemigos.filter((e) => !e.muerto);
}
function disparoMalo(e, dy) {
  const y = e.y + dy, g = Math.atan2(bruno.y - 42 - y, bruno.x - e.x), v = juego.nivel === 'leyenda' ? 300 : 245;
  sonido.nota(300, 0.16, 'sawtooth', 0.07, 130);
  balas.push({ x: e.x + Math.cos(g) * 28, y: y + Math.sin(g) * 28, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 4, c: '#ff5a3c' });
}

/* ---------- Partículas ---------- */
function chispas(x, y, c, n) { for (let i = 0; i < n; i++) { const a = azar(0, TAU), v = azar(60, 330), t = azar(0.2, 0.6); particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t, m: t, c, r: azar(1.5, 4), g: 600, brilla: true }); } }
function polvo(x, y, n) { for (let i = 0; i < n; i++) { const t = azar(0.4, 1); particulas.push({ x: x + azar(-24, 24), y: y - azar(0, 14), vx: azar(-70, 70), vy: azar(-110, -10), t, m: t, c: '#b9b09c', r: azar(4, 11), g: 60 }); } }

/* ---------- Física y lógica por cuadro ---------- */
const pinchoAlto = (x) => { const f = (juego.t * 0.42 + x * 0.0013) % 1; return f < 0.5 ? 1 : f < 0.58 ? 1 - (f - 0.5) / 0.08 : f < 0.88 ? 0 : (f - 0.88) / 0.12; };
function pasoBruno(dt) {
  const p = bruno, comb = juego.modo === 'combate';
  p.inv = Math.max(0, p.inv - dt); p.salto -= dt; p.coyote -= dt; p.retro -= dt; p.baja -= dt;
  const dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
  if (p.retro <= 0) { p.vx = mezcla(p.vx, dir * 265, Math.min(1, dt * 14)); if (dir && !(comb && teclas.fuego)) p.cara = dir; }
  if (p.suelo) p.coyote = 0.09;
  if (p.salto > 0 && p.coyote > 0) { p.vy = -640; p.suelo = false; p.salto = 0; p.coyote = 0; fx.salto(); polvo(p.x, p.y, 3); }
  if (p.vy < -240 && !teclas.salto && p.retro <= 0) p.vy = -240;
  const antes = p.y;
  p.vy = Math.min(900, p.vy + 1700 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
  const enAire = !p.suelo; p.suelo = false;
  if (p.y >= 0) { p.y = 0; p.vy = 0; p.suelo = true; }
  else if (p.vy >= 0) for (const [x, y, w] of sala.plats) {
    if (p.x > x - 8 && p.x < x + w + 8 && antes <= y + 1 && p.y >= y && !(p.baja > 0 && teclas.abajo)) { p.y = y; p.vy = 0; p.suelo = true; }
  }
  if (enAire && p.suelo) polvo(p.x, p.y, 3);
  p.fase += Math.abs(p.vx) * dt * 0.043;
  /* Límites */
  if (comb) { const [a, b] = arenaX(); p.x = limitar(p.x, a, b); return; }
  const m = MURO();
  if (juego.sala < 4 && !juego.resuelta) p.x = juego.vuelta ? Math.max(p.x, m + 110) : Math.min(p.x, m - 110);
  if (juego.vuelta) p.x = Math.min(p.x, sala.ancho - 40); else p.x = Math.max(p.x, 40);
}
function pasoTuerca(dt) {
  const t = tuerca; t.fase += dt;
  const mx = bruno.x - bruno.cara * 62, d = mx - t.x;
  t.vx = limitar(d * 5, -420, 420); t.x += t.vx * dt;
  const my = juego.modo === 'combate' ? Math.min(bruno.y, 0) - 34 + Math.sin(t.fase * 3) * 7 : bruno.y < -20 ? bruno.y - 8 : 0;
  t.y = mezcla(t.y, my, Math.min(1, dt * 7));
  if (juego.modo !== 'combate' || t.tiro < 0.3) t.cara = bruno.cara;
}
function pasoCosas(dt) {
  for (const c of cosas) {
    if (c.vy !== undefined) { c.vy += 700 * dt; c.y = Math.min(-22, c.y + c.vy * dt); if (c.y === -22) c.vy = 0; }
    if (Math.abs(c.x - bruno.x) < 27 && Math.abs(c.y - (bruno.y - 42)) < 54) {
      c.ya = true;
      if (c.t === 'moneda') { juego.monedas++; fx.moneda(); chispas(c.x, c.y, '#ffd76a', 5); } else { juego.corazones = Math.min(MAX_CORAZONES, juego.corazones + 1); fx.corazon(); chispas(c.x, c.y, '#ff5a3c', 8); }
      hud();
    }
  }
  cosas = cosas.filter((c) => !c.ya);
  /* Piedras que caen durante la bajada */
  if (juego.modo === 'andar' && juego.vuelta && !juego.arena) {
    rocaT -= dt;
    if (rocaT <= 0) { rocaT = azar(1.1, 2.1); const x = bruno.x + bruno.vx * 0.9 + azar(-90, 90); if (x > 60 && x < sala.ancho - 60 && !(sala.foso && Math.abs(x - MURO()) < 140)) rocas.push({ x, y: -560, vy: 0, aviso: 0.75, r: azar(13, 22), g: azar(0, 6) }); }
  }
  for (const r of rocas) {
    if (r.onda) { r.x += r.vx * dt; r.t -= dt; const [a, b] = arenaX(); if (r.x < a || r.x > b) r.t = 0; if (Math.abs(r.x - bruno.x) < 24 && bruno.y > -26) herir(r.x); if (r.t <= 0) r.ya = true; continue; }
    if (r.aviso > 0) { r.aviso -= dt; continue; }
    r.vy += 1300 * dt; r.y += r.vy * dt; r.g += dt * 5;
    if (Math.abs(r.x - bruno.x) < r.r + 12 && r.y > bruno.y - 90 && r.y < bruno.y) { r.ya = true; polvo(r.x, r.y, 8); herir(r.x); }
    if (r.y >= -r.r * 0.6) { r.ya = true; polvo(r.x, 0, 9); sonido.ruido(0.2, 0.14, 500); }
  }
  rocas = rocas.filter((r) => !r.ya);
}
function actualizar(dt) {
  juego.t += dt;
  if (!['menu', 'fin'].includes(juego.modo)) juego.datos.tiempo += dt;
  cam.sacudon = Math.max(0, cam.sacudon - dt * 22);
  fundido += limitar(fundidoA - fundido, -dt * 2.6, dt * 3.4);
  if (alNegro && fundido >= 0.999) { const f = alNegro; alNegro = null; f(); }
  for (const p of particulas) { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 0) { p.y = 0; p.vy *= -0.3; p.vx *= 0.7; } }
  particulas = particulas.filter((p) => p.t > 0);
  for (const o of ondas) { o.t -= dt; o.r += dt * 900; } ondas = ondas.filter((o) => o.t > 0);
  if (juego.resuelta && juego.sala < 4) juego.abierto = Math.min(1, juego.abierto + dt * 1.1);
  if (enigma) {
    if (enigma.vivo && enigma.max) {
      enigma.t -= dt; const b = $('e-tiempo'); if (b) b.firstChild.style.transform = `scaleX(${limitar(enigma.t / enigma.max, 0, 1)})`;
      if (enigma.t <= 0) falla('Se acabó el tiempo.');
    }
    if (enigma && enigma.paso) enigma.paso(dt);
  }
  if (juego.modo === 'andar' || juego.modo === 'combate') {
    if (alNegro) { bruno.fase += dt * 11; bruno.x += bruno.cara * 200 * dt; pasoTuerca(dt); return; }
    pasoBruno(dt); pasoTuerca(dt); pasoCosas(dt);
    if (juego.modo === 'combate') pasoCombate(dt);
    if (juego.modo === 'andar') {
      for (const x of sala.pinchos) if (Math.abs(bruno.x - x) < 36 && bruno.y > -20 && pinchoAlto(x) > 0.55) herir(x);
      if (juego.modo !== 'andar') return;
      if (juego.sala === 4) {
        if (!juego.tesoro && bruno.x > X_COFRES - 90) { bruno.x = X_COFRES - 90; if (bruno.suelo) llegoAlAparato(); }
        if (juego.tesoro && bruno.x < 50) transicion(() => entrarSala(3, true));
      } else {
        if (!juego.resuelta && Math.abs(bruno.x - X_APARATO()) < 34 && bruno.suelo && bruno.y === 0) llegoAlAparato();
        if (!juego.vuelta && bruno.x > sala.ancho - 45) transicion(() => entrarSala(juego.sala + 1, false));
        if (juego.vuelta && bruno.x < 45) transicion(() => { if (juego.sala === 0) { fundidoA = 0; juego.modo = 'fin'; victoria(); } else entrarSala(juego.sala - 1, true); });
      }
    }
  } else { bruno.vx = 0; if (bruno.y < 0 && juego.modo !== 'menu') { bruno.vy += 1700 * dt; bruno.y = Math.min(0, bruno.y + bruno.vy * dt); if (bruno.y === 0) bruno.suelo = true; } pasoTuerca(dt); bruno.inv = Math.max(0, bruno.inv - dt); }
}

/* =====================================================================
   DIBUJO. El piso está en y = 0 y hacia arriba es negativo.
   ===================================================================== */
const c = lienzo.getContext('2d', { alpha: false });
const luces = document.createElement('canvas'), lc = luces.getContext('2d');
let V = { w: 960, h: 540, s: 1, piso: 430, cw: 0, ch: 0 };
function medir() {
  const dpr = Math.min(devicePixelRatio || 1, 1.75), cw = innerWidth, ch = innerHeight;
  lienzo.width = Math.round(cw * dpr); lienzo.height = Math.round(ch * dpr);
  const w = Math.max(600, 560 * cw / ch), s = cw / w, h = ch / s;
  V = { w, h, s: s * dpr, cs: s, piso: h > w ? h * 0.62 : h * 0.79, cw, ch };
  luces.width = Math.ceil(lienzo.width / 5); luces.height = Math.ceil(lienzo.height / 5);
}
addEventListener('resize', medir); medir();
const aMundo = (px, py) => ({ x: px / V.cs + izquierda(), y: py / V.cs - V.piso });
const izquierda = () => (V.w >= sala.ancho ? (sala.ancho - V.w) / 2 : limitar(cam.x - V.w / 2, 0, sala.ancho - V.w));

/* Halo de luz teñido, guardado por color */
const halos = {};
function halo(col) {
  if (halos[col]) return halos[col];
  const h = document.createElement('canvas'); h.width = h.height = 128; const g = h.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, col); r.addColorStop(0.35, col + '99'); r.addColorStop(0.7, col + '2a'); r.addColorStop(1, col + '00');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (halos[col] = h);
}
function brillo(x, y, r, col, a = 1) { c.globalAlpha = a; c.drawImage(halo(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

/* Muro de sillería, con mosaico que se repite sin costura */
const muros = {};
let fondo = null;
function prepararFondo() {
  const n = juego.sala; if (muros[n]) { fondo = muros[n]; return; }
  const m = document.createElement('canvas'); m.width = 1280; m.height = 960; const g = m.getContext('2d'); g.scale(2, 2);
  const r = semilla(77 + n), [base, osc, cla] = SALAS[n].muro;
  g.fillStyle = osc; g.fillRect(0, 0, 640, 480);
  for (let f = 0; f < 8; f++) {
    let x = r() * 60; const fin = x + 640;
    while (x < fin - 1) {
      let w = 60 + r() * 80; if (fin - x - w < 50) w = fin - x;
      const tono = r(), relieve = r();
      for (const d of [0, -640]) {
        const X = x + d + 2, Y = f * 60 + 2, W = w - 4, H = 56;
        g.fillStyle = base; g.beginPath(); g.roundRect(X, Y, W, H, 5); g.fill();
        g.fillStyle = tono > 0.5 ? cla : '#000'; g.globalAlpha = Math.abs(tono - 0.5) * 0.42; g.fill(); g.globalAlpha = 1;
        g.strokeStyle = cla; g.globalAlpha = 0.5; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 4, Y + 1.5); g.lineTo(X + W - 4, Y + 1.5); g.stroke();
        g.strokeStyle = '#000'; g.globalAlpha = 0.28; g.beginPath(); g.moveTo(X + 4, Y + H - 1.5); g.lineTo(X + W - 4, Y + H - 1.5); g.stroke();
        if (relieve < 0.2 && W > 58) { // greca tallada
          const cx = X + W / 2, cy = Y + 28; g.globalAlpha = 0.4; g.lineWidth = 4; g.strokeStyle = '#000';
          g.beginPath(); g.moveTo(cx - 22, cy + 13); g.lineTo(cx - 22, cy - 13); g.lineTo(cx + 18, cy - 13); g.lineTo(cx + 18, cy + 9); g.lineTo(cx - 10, cy + 9); g.lineTo(cx - 10, cy - 1); g.lineTo(cx + 6, cy - 1); g.stroke();
        }
        g.globalAlpha = 1;
      }
      x += w;
    }
  }
  muros[n] = fondo = m;
}

/* ---------- Personajes ---------- */
function tramo(g, pts, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); }
function elefante(g, s = 1) { // el tesoro
  g.save(); g.scale(s, s);
  g.fillStyle = '#b9741a'; [[-15, 0], [9, 0]].forEach(([x]) => { g.beginPath(); g.roundRect(x, -14, 9, 14, 2); g.fill(); });
  g.fillStyle = '#f2b134'; g.beginPath(); g.ellipse(-3, -20, 21, 14, 0, 0, TAU); g.fill();
  [[-20, 0], [3, 0]].forEach(([x]) => { g.beginPath(); g.roundRect(x, -15, 9, 15, 2); g.fill(); });
  g.beginPath(); g.arc(18, -27, 11, 0, TAU); g.fill();
  g.strokeStyle = '#f2b134'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, -25); g.quadraticCurveTo(35, -12, 32, -6); g.quadraticCurveTo(36, -2, 39, -8); g.stroke();
  g.fillStyle = '#d98f1f'; g.beginPath(); g.ellipse(11, -27, 8, 11, 0.25, 0, TAU); g.fill();
  g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse(-8, -28, 9, 3, -0.2, 0, TAU); g.fill();
  g.fillStyle = '#5b2d06'; g.beginPath(); g.arc(22, -30, 1.8, 0, TAU); g.fill();
  g.restore();
}
function dibujarBruno(g, p) {
  g.save(); g.translate(p.x || 0, p.y || 0); g.scale(p.cara, 1);
  const corre = Math.min(1, Math.abs(p.vx || 0) / 150), f = p.fase || 0, bote = p.suelo ? -Math.abs(Math.sin(f)) * 3 * corre : 0;
  const pie = (k) => { if (!p.suelo) return k ? [[0, -36], [13, -26], [6, -10]] : [[0, -36], [-3, -21], [-15, -13]]; const a = f + k * Math.PI, x = Math.sin(a) * 19 * corre + (k ? 4 : -4) * (1 - corre), y = -Math.max(0, Math.cos(a)) * 11 * corre; return [[0, -36 + bote], [x * 0.5 + 5 * corre + 1, -19 + y * 0.6], [x, -4 + y]]; };
  const bota = (q) => { const [x, y] = q[2]; g.fillStyle = '#4a2c1d'; g.beginPath(); g.roundRect(x - 6, y - 5, 17, 9, 4); g.fill(); };
  const mano = p.apunta === null || p.apunta === undefined ? null : p.apunta;
  const pa = pie(1), pb = pie(0);
  tramo(g, pa, 10, '#3c4a56'); bota(pa);
  if (mano === null) tramo(g, [[0, -62 + bote], [Math.sin(f) * 10 * corre + 3, -49 + bote], [Math.sin(f) * 17 * corre + 6, -38 + bote]], 7.5, '#a8895c');
  /* mochila */
  g.fillStyle = '#7a4a2b'; g.beginPath(); g.roundRect(-23, -66 + bote, 17, 31, 6); g.fill();
  g.fillStyle = '#c94f35'; g.beginPath(); g.roundRect(-25, -73 + bote, 21, 9, 4.5); g.fill();
  if (p.tesoro) { g.save(); g.translate(-15, -72 + bote); elefante(g, 0.62); g.restore(); }
  tramo(g, pb, 10.5, '#50616e'); bota(pb);
  /* torso */
  g.fillStyle = '#d8b67c'; g.beginPath(); g.moveTo(-10, -67 + bote); g.quadraticCurveTo(12, -71 + bote, 12, -58 + bote); g.lineTo(10, -34 + bote); g.lineTo(-9, -34 + bote); g.closePath(); g.fill();
  g.fillStyle = '#b8945c'; g.fillRect(-9, -44 + bote, 7, 9);
  g.fillStyle = '#3b2417'; g.fillRect(-10, -38 + bote, 21, 5); g.fillStyle = '#f2b134'; g.fillRect(3, -38 + bote, 5, 5);
  tramo(g, [[-7, -65 + bote], [7, -40 + bote]], 3.5, '#7a4a2b');
  /* pañuelo al viento */
  const vi = Math.sin((juego.t || 0) * 7) * 3; g.fillStyle = '#2f8f86'; g.beginPath(); g.moveTo(-4, -70 + bote); g.quadraticCurveTo(-18, -74 + bote + vi, -29 - corre * 8, -66 + bote - vi); g.lineTo(-24 - corre * 6, -61 + bote + vi); g.quadraticCurveTo(-14, -65 + bote, -2, -63 + bote); g.fill();
  g.beginPath(); g.roundRect(-8, -72 + bote, 19, 8, 4); g.fill();
  /* cabeza */
  g.fillStyle = '#d99a6c'; g.beginPath(); g.arc(3, -82 + bote, 11, 0, TAU); g.fill();
  g.beginPath(); g.arc(14, -81 + bote, 3, 0, TAU); g.fill();
  g.fillStyle = '#5b3520'; g.beginPath(); g.arc(3, -81 + bote, 11.3, 0.25, Math.PI * 0.98); g.quadraticCurveTo(0, -80 + bote, 5, -77 + bote); g.closePath(); g.fill();
  g.fillStyle = '#1f1511'; g.beginPath(); g.arc(8.5, -84 + bote, 1.7, 0, TAU); g.fill();
  /* gorro de explorador con linterna */
  g.fillStyle = '#6f7f4a'; g.beginPath(); g.arc(1.5, -88 + bote, 12.5, Math.PI, TAU); g.fill(); g.beginPath(); g.roundRect(-13, -90 + bote, 33, 5, 2.5); g.fill();
  g.fillStyle = '#3f4a28'; g.fillRect(-11, -93 + bote, 25, 3.5);
  g.fillStyle = '#fff3cf'; g.strokeStyle = '#39424a'; g.lineWidth = 2; g.beginPath(); g.arc(13, -95 + bote, 4.5, 0, TAU); g.fill(); g.stroke();
  /* brazo delantero */
  if (mano !== null) {
    const a = p.cara > 0 ? mano : Math.PI - mano, x = Math.cos(a), y = Math.sin(a), oy = -60 + bote;
    g.save(); g.translate(x * 25, oy + y * 25); g.rotate(a); g.fillStyle = '#39424a'; g.beginPath(); g.roundRect(-5, -5, 23, 8, 3); g.fill(); g.fillRect(-4, 0, 7, 11); g.fillStyle = '#6ff0d0'; g.fillRect(5, -3, 8, 3); g.restore();
    tramo(g, [[1, oy], [x * 13 + 1, oy + y * 13 + 3], [x * 25, oy + y * 25 + 3]], 8, '#d8b67c'); g.fillStyle = '#d99a6c'; g.beginPath(); g.arc(x * 25, oy + y * 25 + 3, 5, 0, TAU); g.fill();
  } else { const b = -Math.sin(f) * corre; tramo(g, [[1, -62 + bote], [b * 11 - 1, -49 + bote], [b * 19 + 5, -38 + bote]], 8, '#d8b67c'); g.fillStyle = '#d99a6c'; g.beginPath(); g.arc(b * 19 + 5, -37 + bote, 4.8, 0, TAU); g.fill(); }
  g.restore();
}
function dibujarTuerca(g, p) {
  g.save(); g.translate(p.x || 0, p.y || 0); g.scale(p.cara, 1);
  const f = p.fase || 0;
  if (p.vuela) { g.fillStyle = '#39424a'; g.beginPath(); g.roundRect(-13, -13, 26, 8, 4); g.fill(); g.fillStyle = '#8fe9ff'; g.beginPath(); g.moveTo(-9, -5); g.lineTo(9, -5); g.lineTo(0, 9 + Math.sin(f * 30) * 5); g.fill(); }
  else { g.fillStyle = '#262d33'; g.beginPath(); g.arc(0, -10, 10, 0, TAU); g.fill(); g.save(); g.translate(0, -10); g.rotate((p.x || 0) * 0.1 * p.cara); g.strokeStyle = '#8b969c'; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); } g.restore(); tramo(g, [[-9, -12], [-9, -20], [9, -20], [9, -12]], 3.5, '#5d6a72'); }
  g.fillStyle = '#e06a3f'; g.beginPath(); g.roundRect(-19, -50, 38, 33, 10); g.fill();
  g.fillStyle = '#b84d29'; g.beginPath(); g.roundRect(-19, -28, 38, 11, [2, 2, 10, 10]); g.fill();
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.roundRect(-14, -25, 12, 5, 2); g.fill();
  g.fillStyle = '#ffd9c2'; g.beginPath(); g.roundRect(-14, -48, 18, 3, 1.5); g.fill();
  g.fillStyle = '#39424a'; g.beginPath(); g.arc(7, -37, 11, 0, TAU); g.fill();
  g.fillStyle = '#6ff0d0'; g.beginPath(); g.arc(8, -37, 7.5, 0, TAU); g.fill();
  if (f % 3.7 < 0.13) { g.fillStyle = '#39424a'; g.fillRect(0, -41, 17, 8); } else { g.fillStyle = '#0d2b2b'; g.beginPath(); g.arc(10.5, -37, 3.4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(11.7, -38.5, 1.3, 0, TAU); g.fill(); }
  tramo(g, [[-7, -50], [-10 + Math.sin(f * 5) * 1.5, -62]], 2.5, '#39424a'); g.fillStyle = '#f2b134'; g.beginPath(); g.arc(-10 + Math.sin(f * 5) * 1.5, -64, 4, 0, TAU); g.fill();
  if (p.vuela) { g.fillStyle = '#39424a'; g.beginPath(); g.roundRect(-4, -23, 28, 8, 3); g.fill(); g.fillStyle = '#6ff0d0'; g.fillRect(20, -21, 4, 4); } else tramo(g, [[-12, -27], [-15, -18], [-9, -15]], 4, '#5d6a72');
  g.restore();
}
function dibujarEnemigo(e) {
  const T = TIPOS[e.t], sube = Math.max(0, e.nace);
  c.save(); c.translate(e.x, e.y + (e.t === 'dron' ? -sube * 160 : 0)); if (sube && e.t !== 'dron') { c.beginPath(); c.rect(-90, -200, 180, 200); c.clip(); c.translate(azar(-1, 1), sube * T.alto * 1.1); }
  c.scale(e.cara, 1); const f = e.fase;
  if (e.t === 'bestia') {
    const ag = e.aviso > 0 ? 7 : 0, a = e.suelo && !e.aviso ? Math.sin(f * 11) : 0;
    const pata = (x, k, col) => tramo(c, e.suelo ? [[x, -22 + ag], [x + a * k * 7 - 3, -11 + ag / 2], [x + a * k * 11, -2]] : [[x, -22], [x + (x > 0 ? 12 : -10), -15], [x + (x > 0 ? 22 : -21), -10]], 7, col);
    pata(-16, 1, '#2b2140'); pata(13, -1, '#2b2140');
    tramo(c, [[-23, -28 + ag], [-36, -36 + Math.sin(f * 6) * 4], [-45, -28 + Math.sin(f * 6) * 7]], 5, '#43325f');
    c.fillStyle = '#5a4580'; c.beginPath(); c.ellipse(-3, -27 + ag, 25, 13, -0.06, 0, TAU); c.fill();
    c.fillStyle = '#9b84c9'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-21 + i * 9, -35 + ag); c.lineTo(-19 + i * 9, -48 + ag); c.lineTo(-13 + i * 9, -36 + ag); c.fill(); }
    pata(-11, -1, '#43325f'); pata(18, 1, '#43325f');
    c.fillStyle = '#5a4580'; c.beginPath(); c.moveTo(14, -41 + ag); c.lineTo(20, -53 + ag); c.lineTo(28, -43 + ag); c.lineTo(45, -33 + ag); c.lineTo(42, -28 + ag); c.lineTo(20, -23 + ag); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(20, -26 + ag); c.lineTo(40, -22 + ag + (ag ? 4 : 0)); c.lineTo(22, -18 + ag); c.fill();
    c.fillStyle = '#f3e9d2'; [27, 33, 39].forEach((x) => { c.beginPath(); c.moveTo(x, -28 + ag); c.lineTo(x + 4, -28 + ag); c.lineTo(x + 2, -22 + ag); c.fill(); });
  } else if (e.t === 'dron') {
    c.rotate(e.vx * 0.0012 * e.cara); c.fillStyle = '#39424a'; [-1, 1].forEach((s) => { c.beginPath(); c.roundRect(s > 0 ? 17 : -37, -16, 20, 6, 3); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.ellipse(s * 29, -19, 19 * Math.abs(Math.sin(f * 40 + s)) + 3, 2.5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; });
    c.fillStyle = '#a8763a'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(20, -20); c.lineTo(23, 4); c.lineTo(9, 23); c.lineTo(-9, 23); c.lineTo(-23, 4); c.closePath(); c.fill();
    c.fillStyle = '#d9a558'; c.fillRect(-15, -17, 30, 5); c.fillStyle = '#6d4820'; c.fillRect(-11, 11, 22, 6); c.fillStyle = '#d9a558'; for (let i = -8; i <= 6; i += 7) c.fillRect(i, 11, 3, 6);
    c.fillStyle = '#23180d'; c.beginPath(); c.roundRect(-16, -8, 32, 13, 4); c.fill();
  } else if (e.t === 'centinela') {
    const a = Math.sin(f * 7) * (e.vx ? 1 : 0); tramo(c, [[-7, -30], [-9 + a * 8, -16], [-9 + a * 12, -3]], 9, '#5a3f22'); tramo(c, [[7, -30], [9 - a * 8, -16], [8 - a * 12, -3]], 9, '#74522c');
    c.fillStyle = '#a8763a'; c.beginPath(); c.moveTo(-23, -66); c.lineTo(23, -66); c.lineTo(14, -28); c.lineTo(-14, -28); c.closePath(); c.fill();
    c.fillStyle = '#d9a558'; c.fillRect(-23, -66, 46, 5); c.fillStyle = '#6d4820'; c.beginPath(); c.arc(0, -47, 8, 0, TAU); c.fill();
    c.fillStyle = '#8d6230'; c.beginPath(); c.roundRect(-14, -88, 28, 21, [9, 9, 3, 3]); c.fill(); c.fillStyle = '#d9a558'; c.beginPath(); c.moveTo(-5, -88); c.lineTo(0, -101); c.lineTo(5, -88); c.fill();
    c.fillStyle = '#23180d'; c.fillRect(-10, -82, 24, 7);
    c.fillStyle = '#5d6a72'; c.beginPath(); c.roundRect(5, -53, 33, 13, 4); c.fill(); c.fillStyle = '#39424a'; c.fillRect(33, -55, 7, 17);
  } else {
    const al = e.aviso > 0 ? (0.8 - e.aviso) / 0.8 : 0, m = Math.sin(f * 3.4) * 3 * (e.vx ? 1 : 0);
    const roca = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * 0.5, y - h * 0.3); c.lineTo(x - w * 0.3, y - h * 0.5); c.lineTo(x + w * 0.35, y - h * 0.48); c.lineTo(x + w * 0.5, y - h * 0.1); c.lineTo(x + w * 0.42, y + h * 0.42); c.lineTo(x - w * 0.36, y + h * 0.5); c.closePath(); c.fill(); };
    roca(-22, -18 + m, 34, 38, '#4c4a5e'); roca(22, -18 - m, 34, 38, '#5c5a70');
    roca(-46, -66 - al * 62, 27, 32, '#4c4a5e'); roca(-52, -36 - al * 92, 34, 34, '#5c5a70');
    roca(0, -72 + m * 0.4, 86, 78, '#6f6c85'); c.fillStyle = '#8b88a3'; c.beginPath(); c.moveTo(-26, -110); c.lineTo(29, -109); c.lineTo(20, -98); c.lineTo(-30, -96); c.fill();
    c.fillStyle = '#4f8a5b'; c.beginPath(); c.ellipse(-18, -110, 19, 5, 0.1, 0, TAU); c.fill();
    roca(9, -118 + m * 0.6, 40, 32, '#7e7b95'); roca(46, -70 - al * 62, 29, 34, '#5c5a70'); roca(54, -38 - al * 95, 38, 38, '#7e7b95');
  }
  c.restore();
}
function brilloEnemigo(e) {
  const k = e.nace > 0 ? 1 - e.nace : 1, s = e.cara, a = e.aviso > 0;
  const ojo = (x, y, w, h, col) => { brillo(e.x + s * x, e.y + y, 26 + (a ? 16 : 0), col, 0.75 * k); c.fillStyle = a ? '#fff' : col; c.globalAlpha = k; c.fillRect(e.x + s * x - w / 2, e.y + y - h / 2, w, h); c.globalAlpha = 1; };
  if (e.nace > 0.35) return;
  if (e.t === 'bestia') ojo(28, -38 + (a ? 7 : 0), 6, 4, '#ffe14d');
  if (e.t === 'dron') ojo(0, -1.5, 20, 5, '#ff5a3c');
  if (e.t === 'centinela') { ojo(3, -78.5, 15, 3.5, '#ff5a3c'); if (a) brillo(e.x + s * 40, e.y - 46, 24, '#ff5a3c'); }
  if (e.t === 'golem') { ojo(16, -120, 6, 5, '#ff9a4d'); ojo(3, -120, 6, 5, '#ff9a4d'); c.strokeStyle = '#ff9a4d'; c.lineWidth = 3; c.beginPath(); [[-22, -88], [-6, -74], [-14, -60], [4, -48]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](e.x + s * x, y)); c.stroke(); brillo(e.x, -70, 60, '#ff9a4d', 0.4); }
  if (e.luz > 0) brillo(e.x, centro(e), TIPOS[e.t].r * 2, '#ffffff', 0.7);
  if (e.vida < e.max) { const w = e.t === 'golem' ? 90 : 42, y = e.y - (e.t === 'dron' ? 40 : TIPOS[e.t].alto + (e.t === 'centinela' ? 36 : 24)); c.fillStyle = 'rgba(10,16,20,.7)'; c.fillRect(e.x - w / 2, y, w, 5); c.fillStyle = '#ff5a3c'; c.fillRect(e.x - w / 2, y, w * e.vida / e.max, 5); }
}

/* ---------- Escenario ---------- */
const ANTORCHAS = () => { const l = []; for (let x = 150; x < sala.ancho; x += 330) if (Math.abs(x - MURO()) > 90) l.push(x); return l; };
function cielo(ho, col) { const g = c.createLinearGradient(0, -V.piso, 0, ho); col.forEach((k, i) => g.addColorStop(i / (col.length - 1), k)); return g; }
function dibujarFondo(cx) {
  const alto = -V.piso, d = sala.deco;
  if (d === 'cielo') {
    c.fillStyle = cielo(0, juego.vuelta || juego.tesoro ? ['#2a1f4d', '#7a3560', '#d9583f', '#f29a4a'] : ['#3f7fb5', '#84b7cf', '#f7d79a', '#f9b36b']); c.fillRect(cx, alto, V.w, V.h);
    brillo(cx + V.w * 0.68, -150, 260, '#fff0b8', 0.8); c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(cx + V.w * 0.68, -150, 38, 0, TAU); c.fill();
    [[0.9, '#8d7fa8', 150, 210], [0.78, '#6d6590', 95, 170]].forEach(([pa, col, h, w], k) => { c.fillStyle = col; for (let i = -1; i < 14; i++) { const x = cx * pa + i * w - 80, q = h * (0.7 + 0.3 * Math.sin(i * 2.3 + k)); c.beginPath(); c.moveTo(x - w * 0.75, 0); c.lineTo(x, -q); c.lineTo(x + w * 0.75, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - w * 0.15, -q * 0.8); c.lineTo(x, -q); c.lineTo(x + w * 0.15, -q * 0.8); c.lineTo(x + w * 0.04, -q * 0.85); c.lineTo(x - w * 0.05, -q * 0.77); c.fill(); c.fillStyle = col; } });
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { const x = ((i * 330 + juego.t * 9) % 2000) - 200 + cx * 0.7, y = -330 - (i % 3) * 70; c.beginPath(); c.ellipse(x, y, 90, 13, 0, 0, TAU); c.ellipse(x + 30, y - 12, 45, 13, 0, 0, TAU); c.fill(); }
    return;
  }
  if (d === 'abismo') {
    c.fillStyle = cielo(V.h - V.piso, ['#0c1a30', '#1d3a5f', '#3b6c94', '#16263f']); c.fillRect(cx, alto, V.w, V.h);
    const wx = cx * 0.6 + 380; const g = c.createLinearGradient(wx - 50, 0, wx + 50, 0); g.addColorStop(0, 'rgba(190,230,255,0)'); g.addColorStop(0.5, 'rgba(210,240,255,.55)'); g.addColorStop(1, 'rgba(190,230,255,0)'); c.fillStyle = g; c.fillRect(wx - 50, alto, 100, V.h);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = alto + ((juego.t * 420 + i * 131) % V.h); c.beginPath(); c.moveTo(wx - 28 + i * 7, y); c.lineTo(wx - 28 + i * 7, y + 60); c.stroke(); }
    c.fillStyle = '#1b3150'; for (let i = 0; i < 12; i++) { const x = cx * 0.45 + i * 190 - 40, h = 120 + (i * 67) % 150; c.beginPath(); c.moveTo(x - 60, alto); c.lineTo(x + 60, alto); c.lineTo(x + 6, alto + h); c.fill(); c.beginPath(); c.moveTo(x + 40, 60); c.lineTo(x + 78, -70 - h * 0.6); c.lineTo(x + 130, 60); c.fill(); }
  } else {
    const off = cx * 0.35; for (let x = Math.floor((cx - off) / 640) * 640 + off; x < cx + V.w; x += 640) for (let y = -480; y > alto - 480; y -= 480) c.drawImage(fondo, x, y, 640, 480);
    const g = c.createLinearGradient(0, alto, 0, -200); g.addColorStop(0, 'rgba(5,8,14,.85)'); g.addColorStop(1, 'rgba(5,8,14,0)'); c.fillStyle = g; c.fillRect(cx, alto, V.w, V.h);
  }
  /* Columnas cercanas */
  const [base, osc, cla] = sala.muro;
  for (let x = 0; x <= sala.ancho; x += 330) {
    if (Math.abs(x - MURO()) < 130) continue;
    c.fillStyle = osc; c.fillRect(x - 32, alto, 64, V.piso); c.fillStyle = base; c.fillRect(x - 26, alto, 44, V.piso); c.fillStyle = cla; c.globalAlpha = 0.6; c.fillRect(x - 22, alto, 8, V.piso); c.globalAlpha = 1;
    c.fillStyle = osc; for (let y = -70; y > alto; y -= 78) c.fillRect(x - 32, y, 64, 5);
    c.fillStyle = base; c.fillRect(x - 40, -24, 80, 24); c.fillStyle = cla; c.fillRect(x - 40, -24, 80, 4);
  }
  if (d === 'hiedra') for (let i = 0; i < 26; i++) { const x = i * 77 + 20, h = 90 + (i * 53) % 170, w = Math.sin(juego.t + i) * 5; c.strokeStyle = '#2f5a36'; c.lineWidth = 4; const y0 = Math.max(alto, -470); c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 8, y0 + h / 2, x + w, y0 + h); c.stroke(); c.fillStyle = i % 2 ? '#4c8a4d' : '#3b7042'; for (let k = 1; k < 7; k++) { c.beginPath(); c.ellipse(x + w * k / 7 + (k % 2 ? 7 : -7), y0 + h * k / 7, 9, 5, k % 2 ? 0.6 : -0.6, 0, TAU); c.fill(); } }
  if (d === 'cadenas') for (let i = 0; i < 9; i++) { const x = 90 + i * 220, l = 130 + (i * 71) % 100, y0 = Math.max(alto, -470), s = Math.sin(juego.t * 0.8 + i) * 8; if (Math.abs(x - MURO()) < 90) continue; c.strokeStyle = '#4a2f20'; c.lineWidth = 4; c.setLineDash([9, 5]); c.beginPath(); c.moveTo(x, y0); c.lineTo(x + s, y0 + l); c.stroke(); c.setLineDash([]); c.fillStyle = '#c98a3c'; c.beginPath(); c.moveTo(x + s - 32, y0 + l); c.lineTo(x + s + 32, y0 + l); c.quadraticCurveTo(x + s, y0 + l + 28, x + s - 32, y0 + l); c.fill(); }
}
const CRISTALES = Array.from({ length: 16 }, (_, i) => ({ x: 60 + i * 121, h: 26 + (i * 37) % 44, a: ((i * 7) % 5 - 2) * 0.13 }));
function dibujarPiso(cx) {
  const [base, osc, cla] = sala.muro, hondo = V.h - V.piso, m = MURO();
  const tramos = sala.foso ? [[-300, m - 105], [m + 105, sala.ancho + 300]] : [[-300, sala.ancho + 300]];
  for (const [a, b] of tramos) {
    c.fillStyle = osc; c.fillRect(a, 0, b - a, hondo); c.fillStyle = sala.piso; c.fillRect(a, 0, b - a, 15); c.fillStyle = cla; c.globalAlpha = 0.75; c.fillRect(a, 0, b - a, 3); c.globalAlpha = 1;
    c.fillStyle = base; for (let f = 0; f * 42 + 20 < hondo; f++) for (let x = Math.max(a, Math.floor(cx / 96) * 96 - 96) + (f % 2 ? 48 : 0); x < Math.min(b, cx + V.w + 96); x += 96) { c.globalAlpha = Math.max(0.12, 0.6 - f * 0.11); c.fillRect(x + 2, 20 + f * 42, Math.min(91, b - x - 2), 38); } c.globalAlpha = 1;
  }
  for (const [x, y, w] of sala.plats) { c.fillStyle = osc; c.beginPath(); c.moveTo(x + 6, y + 12); c.lineTo(x + w - 6, y + 12); c.lineTo(x + w - 24, y + 25); c.lineTo(x + 24, y + 25); c.fill(); c.fillStyle = sala.piso; c.beginPath(); c.roundRect(x, y, w, 15, 4); c.fill(); c.fillStyle = cla; c.fillRect(x + 3, y, w - 6, 3); }
  if (juego.modo !== 'combate') for (const x of sala.pinchos) { const h = pinchoAlto(x) * 27; c.fillStyle = '#1a1f25'; c.fillRect(x - 32, -2, 64, 6); if (h > 0.5) for (let i = 0; i < 5; i++) { const q = x - 26 + i * 13; c.fillStyle = '#c4cdd0'; c.beginPath(); c.moveTo(q - 6, 0); c.lineTo(q, -h); c.lineTo(q + 6, 0); c.fill(); c.fillStyle = '#7d898f'; c.beginPath(); c.moveTo(q, -h); c.lineTo(q + 6, 0); c.lineTo(q + 1, 0); c.fill(); } }
  if (sala.deco === 'cristales') for (const k of CRISTALES) { if (Math.abs(k.x - m) < 100) continue; c.save(); c.translate(k.x, 2); c.rotate(k.a); c.fillStyle = juego.vuelta ? '#554270' : '#b98af0'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-11, -k.h * 0.7); c.lineTo(0, -k.h); c.lineTo(9, -k.h * 0.6); c.lineTo(8, 0); c.fill(); c.fillStyle = juego.vuelta ? '#6d578c' : '#e3c8ff'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-11, -k.h * 0.7); c.lineTo(0, -k.h); c.lineTo(-1, 0); c.fill(); c.restore(); }
}
function dibujarMuroCentral() {
  if (juego.sala === 4) return;
  const m = MURO(), a = juego.abierto, [base, osc, cla] = sala.muro, alto = -V.piso;
  if (sala.foso) {
    for (let i = 0; i < 5; i++) { const k = limitar(a * 2.2 - (juego.vuelta ? 4 - i : i) * 0.3, 0, 1), y = mezcla(260, 0, 1 - (1 - k) ** 3), x = m - 105 + i * 42; if (!a) continue; c.fillStyle = osc; c.fillRect(x + 2, y, 38, 24); c.fillStyle = sala.piso; c.fillRect(x + 2, y, 38, 10); c.fillStyle = cla; c.fillRect(x + 2, y, 38, 3); }
    return;
  }
  c.fillStyle = osc; c.fillRect(m - 74, alto, 148, V.piso - 230); c.fillStyle = base; c.fillRect(m - 74, -250, 148, 22); c.fillStyle = cla; c.fillRect(m - 74, -250, 148, 4);
  c.save(); c.beginPath(); c.rect(m - 74, -230, 148, 230); c.clip(); c.fillStyle = 'rgba(4,7,10,.55)'; c.fillRect(m - 44, -230, 88, 230); c.translate(0, -a * 222);
  if (sala.deco === 'cadenas') { c.strokeStyle = '#d9a26a'; c.lineWidth = 8; for (let x = -36; x <= 36; x += 18) { c.beginPath(); c.moveTo(m + x, -230); c.lineTo(m + x, -5); c.stroke(); } for (let y = -205; y < 0; y += 48) { c.beginPath(); c.moveTo(m - 44, y); c.lineTo(m + 44, y); c.stroke(); } }
  else {
    c.fillStyle = base; c.fillRect(m - 44, -230, 88, 230); c.fillStyle = cla; c.globalAlpha = 0.5; c.fillRect(m - 44, -230, 7, 230); c.globalAlpha = 1; c.strokeStyle = osc; c.lineWidth = 6; c.strokeRect(m - 31, -205, 62, 180);
    c.save(); c.translate(m - 32, -148); c.scale(0.64, 0.64); c.strokeStyle = osc; c.lineWidth = 7; c.stroke(sala.deco === 'cristales' ? GRECA : EMBLEMA); c.restore();
  }
  c.restore();
  c.fillStyle = base; c.fillRect(m - 74, -230, 30, 230); c.fillRect(m + 44, -230, 30, 230); c.fillStyle = cla; c.globalAlpha = 0.5; c.fillRect(m - 74, -230, 5, 230); c.fillRect(m + 44, -230, 5, 230); c.globalAlpha = 1;
}
const EMBLEMA = new Path2D('M8 50s16-26 42-26 42 26 42 26-16 26-42 26S8 50 8 50zM60 50a10 10 0 1 1-20 0 10 10 0 1 1 20 0'), GRECA = new Path2D('M12 12h76v76H28V30h44v42H44V46h14');
function dibujarAparato() {
  if (juego.sala === 4) { const X = X_COFRES; c.fillStyle = '#a96d4e'; c.fillRect(X - 130, -16, 330, 16); c.fillStyle = '#e0ab7c'; c.fillRect(X - 130, -16, 330, 4); COFRES.forEach(([, k], i) => { const x = X - 92 + i * 84, ab = juego.resuelta && i === juego.cofre; c.fillStyle = '#5b3520'; c.beginPath(); c.roundRect(x - 27, -46, 54, 30, 3); c.fill(); c.fillStyle = k; c.fillRect(x - 27, -48, 54, 6); c.save(); c.translate(x, -46); if (ab) c.translate(0, -16); c.fillStyle = '#7a4a2b'; c.beginPath(); c.roundRect(-28, -20, 56, 20, [14, 14, 0, 0]); c.fill(); c.fillStyle = k; c.fillRect(-28, -5, 56, 5); c.fillRect(-4, -20, 8, 20); c.restore(); c.fillStyle = '#f2b134'; c.fillRect(x - 4, -42, 8, 10); }); return; }
  if (juego.arena) return;
  const x = X_APARATO(), [base, osc, cla] = sala.muro; c.fillStyle = osc; c.beginPath(); c.moveTo(x - 22, 0); c.lineTo(x - 15, -50); c.lineTo(x + 15, -50); c.lineTo(x + 22, 0); c.fill(); c.fillStyle = base; c.beginPath(); c.roundRect(x - 25, -66, 50, 18, 4); c.fill(); c.fillStyle = cla; c.fillRect(x - 25, -66, 50, 4);
}
/* Luz: se pinta un mapa chico con halos y se multiplica sobre la escena */
function iluminar(cx, sx, sy) {
  const k = V.s / 5, v = juego.vuelta, d = sala.deco;
  const amb = d === 'cielo' ? (v ? '#c9a2a8' : '#f4ece2') : d === 'abismo' ? (v ? '#4a4058' : '#9fadc2') : d === 'cristales' ? (v ? '#3a3045' : '#a398ba') : v ? '#6a5450' : '#9b9994';
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.fillStyle = amb; lc.fillRect(0, 0, luces.width, luces.height);
  lc.setTransform(k, 0, 0, k, (-cx + sx) * k, (V.piso + sy) * k); lc.globalCompositeOperation = 'lighter';
  const L = (x, y, r, col, a) => { if (x + r < cx || x - r > cx + V.w) return; lc.globalAlpha = a; lc.drawImage(halo(col), x - r, y - r, r * 2, r * 2); };
  if (d !== 'cielo') { const col = v ? '#ff6a45' : sala.luz; ANTORCHAS().forEach((x, i) => L(x, -170, 250 + Math.sin(juego.t * 9 + i * 2) * 9, col, 0.8)); }
  L(bruno.x + bruno.cara * 60, bruno.y - 65, 230, '#ffe9c0', 0.75);
  if (!juego.arena && !juego.resuelta) L(juego.sala === 4 ? X_COFRES + 40 : X_APARATO(), -70, 150, '#f2b134', 0.6);
  if (d === 'cristales' && !v) CRISTALES.forEach((q) => L(q.x, -20, 110, '#b98af0', 0.5));
  balas.forEach((b) => L(b.x, b.y, 80, b.c, 0.7)); enemigos.forEach((e) => { if (e.nace <= 0) L(e.x, centro(e), 110, e.t === 'bestia' ? '#b78cff' : '#ff8a5a', 0.55); }); ondas.forEach((o) => L(o.x, o.y, 260, o.c, Math.min(1, o.t * 2)));
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(luces, 0, 0, lienzo.width, lienzo.height); c.globalCompositeOperation = 'source-over';
}
function dibujarLlamas() {
  if (sala.deco === 'cielo') return;
  const col = juego.vuelta ? '#ff6a45' : sala.luz;
  ANTORCHAS().forEach((x, i) => {
    c.fillStyle = '#2a1c14'; c.fillRect(x - 3, -160, 6, 28); c.fillRect(x - 9, -164, 18, 7); brillo(x, -178, 48, col, 0.75);
    for (let k = 0; k < 3; k++) { const h = 22 - k * 6 + Math.sin(juego.t * (11 + k * 3) + i * 3) * 4, w = 8 - k * 2; c.fillStyle = [col, '#ffe08a', '#fffbe8'][k]; c.beginPath(); c.moveTo(x - w, -165); c.quadraticCurveTo(x - w, -165 - h * 0.6, x + Math.sin(juego.t * 8 + i) * 3, -165 - h); c.quadraticCurveTo(x + w, -165 - h * 0.6, x + w, -165); c.fill(); }
  });
}
function dibujarJuego() {
  if (!fondo) prepararFondo();
  const cx = izquierda(), q = CALMA ? 0 : Math.min(cam.sacudon, 14) * 0.5, sx = azar(-q, q), sy = azar(-q, q);
  const base = () => c.setTransform(V.s, 0, 0, V.s, (-cx + sx) * V.s, (V.piso + sy) * V.s);
  base(); dibujarFondo(cx); dibujarPiso(cx); dibujarMuroCentral(); dibujarAparato();
  if (juego.arena || juego.modo === 'combate') { const x = sala.ancho - 22; c.fillStyle = sala.muro[1]; c.fillRect(x, -V.piso, 60, V.piso); c.fillStyle = sala.muro[2]; c.fillRect(x, -V.piso, 5, V.piso); }
  enemigos.forEach(dibujarEnemigo);
  for (const r of rocas) {
    if (r.onda) { c.fillStyle = '#8b88a3'; for (let i = 0; i < 4; i++) { const h = 28 - Math.abs(i - 1.5) * 9 + Math.sin(juego.t * 30 + i) * 4; c.beginPath(); c.moveTo(r.x - 24 + i * 12, 0); c.lineTo(r.x - 16 + i * 12, -h); c.lineTo(r.x - 8 + i * 12, 0); c.fill(); } continue; }
    if (r.aviso > 0) continue;
    c.save(); c.translate(r.x, r.y); c.rotate(r.g); c.fillStyle = '#8d8578'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, l = r.r * (0.82 + (i * 37 % 10) * 0.03); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l); } c.fill(); c.restore();
  }
  c.fillStyle = 'rgba(0,0,0,.28)'; [[bruno, 20], [tuerca, 16]].forEach(([p, w]) => { c.beginPath(); c.ellipse(p.x, 3, w * (1 + p.y / 500), 4, 0, 0, TAU); c.fill(); });
  dibujarTuerca(c, { ...tuerca, vuela: juego.modo === 'combate' || tuerca.y < -12 });
  if (bruno.inv <= 0 || Math.floor(bruno.inv * 14) % 2 === 0) dibujarBruno(c, { ...bruno, tesoro: juego.tesoro, apunta: juego.modo === 'combate' ? bruno.apunta : null });
  iluminar(cx, sx, sy); base(); dibujarLlamas();
  /* Lo que brilla */
  if (!juego.resuelta && !juego.arena && juego.sala < 4 && juego.modo !== 'combate') { const x = X_APARATO(), y = -92 + Math.sin(juego.t * 2.4) * 5, col = juego.vuelta ? '#ff5a3c' : '#f2b134'; brillo(x, y, 46, col, 0.8); c.fillStyle = '#fff3cf'; c.save(); c.translate(x, y); c.rotate(Math.PI / 4 + juego.t * 0.6); c.fillRect(-8, -8, 16, 16); c.restore(); }
  for (const k of cosas) {
    if (k.t === 'moneda') { const w = Math.abs(Math.cos(juego.t * 3 + k.x * 0.02)); brillo(k.x, k.y, 20, '#f2b134', 0.5); c.fillStyle = '#f2b134'; c.beginPath(); c.ellipse(k.x, k.y, 9 * w + 1.5, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff0b8'; c.beginPath(); c.ellipse(k.x, k.y, 4.5 * w + 0.5, 5, 0, 0, TAU); c.fill(); }
    else { brillo(k.x, k.y, 32, '#ff5a3c', 0.6); c.save(); c.translate(k.x - 13, k.y - 13); c.scale(1.1, 1.1); c.fillStyle = '#ff5a3c'; c.fill(FORMA_CORAZON); c.restore(); }
  }
  for (const r of rocas) if (r.aviso > 0) { c.fillStyle = `rgba(255,90,60,${0.35 + 0.35 * Math.sin(juego.t * 26)})`; c.beginPath(); c.ellipse(r.x, -1, r.r + 9, 6, 0, 0, TAU); c.fill(); }
  enemigos.forEach(brilloEnemigo);
  for (const b of balas) { brillo(b.x, b.y, 24, b.c, 0.8); const l = Math.hypot(b.vx, b.vy); if (b.amiga) tramo(c, [[b.x - b.vx / l * 17, b.y - b.vy / l * 17], [b.x, b.y]], 5, b.c); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.amiga ? 2.6 : 6, 0, TAU); c.fill(); }
  for (const o of ondas) { c.globalAlpha = Math.min(1, o.t * 2.4); c.strokeStyle = o.c; c.lineWidth = 7; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  for (const p of particulas) { c.globalAlpha = limitar(p.t / p.m, 0, 1) * (p.brilla ? 1 : 0.55); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (juego.sala === 4 && juego.modo === 'corte' && !juego.tesoro) { const x = X_COFRES - 8, y = -140 + Math.sin(juego.t * 2) * 6; c.save(); c.translate(x, y - 20); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = `rgba(255,220,120,${i % 2 ? 0.16 : 0.28})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-24, -210); c.lineTo(24, -210); c.fill(); } c.restore(); brillo(x, y - 20, 120, '#ffd76a', 0.7); c.save(); c.translate(x, y + 10); elefante(c, 1.7); c.restore(); }
  if (juego.modo === 'combate' && raton.manda && !TACTIL) { const m = aMundo(raton.x, raton.y); c.strokeStyle = '#ffd76a'; c.lineWidth = 2.5; c.beginPath(); c.arc(m.x, m.y, 12, 0, TAU); c.moveTo(m.x - 18, m.y); c.lineTo(m.x - 7, m.y); c.moveTo(m.x + 7, m.y); c.lineTo(m.x + 18, m.y); c.moveTo(m.x, m.y - 18); c.lineTo(m.x, m.y - 7); c.moveTo(m.x, m.y + 7); c.lineTo(m.x, m.y + 18); c.stroke(); }
  /* Polvo en el aire */
  c.fillStyle = juego.vuelta ? 'rgba(255,170,130,.4)' : 'rgba(255,240,205,.35)'; for (let i = 0; i < 26; i++) { const x = cx + ((i * 97.3 + juego.t * (6 + i % 5 * 3)) % V.w), y = -V.piso + ((i * 61.7 + juego.t * (juego.vuelta ? 34 : 7) * (1 + i % 3)) % V.piso); c.beginPath(); c.arc(x, y, 1 + i % 3 * 0.6, 0, TAU); c.fill(); }
}
const FORMA_CORAZON = new Path2D('M12 21 3.4 12.4a5.4 5.4 0 0 1 7.6-7.6l1 1 1-1a5.4 5.4 0 0 1 7.6 7.6z');

/* La montaña del menú y del final */
function dibujarMontana(final) {
  const normal = V; if (V.h > V.w) V = { ...V, piso: V.h * 0.88 }; pintarMontana(final); V = normal;
}
function pintarMontana(final) {
  c.setTransform(V.s, 0, 0, V.s, 0, V.piso * V.s);
  const W = V.w, alto = -V.piso, vert = V.h > V.w, px = final || vert ? W * 0.5 : W * 0.73, H = Math.min(V.piso * (vert ? 0.28 : 0.7), 520), B = Math.min(H * 0.92, W * (final || vert ? 0.62 : 0.25));
  const g = c.createLinearGradient(0, alto, 0, 0); (final ? ['#16203f', '#3f3768', '#a8557a', '#f29a5a'] : ['#1f3a5f', '#4f6f9a', '#e88a5c', '#f7c46c']).forEach((k, i) => g.addColorStop(i / 3, k)); c.fillStyle = g; c.fillRect(0, alto, W, V.h);
  if (final) { c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(juego.t + i)); c.fillRect((i * 173.3) % W, alto + (i * 71.9) % (V.piso * 0.5), 2, 2); } c.globalAlpha = 1; }
  brillo(px + (final ? B * 0.55 : 0), final ? -60 : -H * 0.72, H * 0.75, final ? '#ffd0a0' : '#fff0b8', 0.8);
  c.fillStyle = final ? '#4c3f6d' : '#8a6a86'; for (let i = -1; i < 8; i++) { const x = i * W / 6, h = 90 + (i * 57 + 60) % 90; c.beginPath(); c.moveTo(x - 160, 0); c.lineTo(x, -h); c.lineTo(x + 160, 0); c.fill(); }
  /* cuerpo escalonado: lado de subida iluminado, lado de bajada en sombra */
  const P = (i) => [px + (i - 4) / 4.4 * B, -H * (1 - Math.abs(4 - i) / 4.6)];
  c.fillStyle = final ? '#7a4a62' : '#c26a48'; c.beginPath(); c.moveTo(px - B * 1.08, 0); for (let i = 0; i <= 4; i++) { const [x, y] = P(i), s = B * 0.105; c.lineTo(x - s, y + H * 0.13); c.lineTo(x - s, y + 6); c.lineTo(x + (i < 4 ? s : 0), y + 6); } c.lineTo(px, 0); c.fill();
  c.fillStyle = final ? '#47304f' : '#7d3f43'; c.beginPath(); c.moveTo(px, 0); c.lineTo(px, P(4)[1] + 6); for (let i = 4; i <= 8; i++) { const [x, y] = P(i), s = B * 0.105; c.lineTo(x + s, y + 6); c.lineTo(x + s, y + H * 0.13); } c.lineTo(px + B * 1.08, 0); c.fill();
  /* camino de ida y de vuelta */
  c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([2, 13]); [[0, 4, '#ffe08a'], [4, 8, final ? '#ffe08a' : '#ff8a65']].forEach(([a, b, col]) => { c.strokeStyle = col; c.beginPath(); for (let i = a; i <= b; i++) { const [x, y] = P(i); c[i > a ? 'lineTo' : 'moveTo'](x, y + 34); } c.stroke(); }); c.setLineDash([]);
  for (let i = 0; i < 9; i++) { const [x, y] = P(i), l = i <= 4 || final, s = B * 0.05; c.fillStyle = '#2a1626'; c.beginPath(); c.roundRect(x - s, y + 6 - s * 2.1, s * 2, s * 2.1, [s, s, 0, 0]); c.fill(); brillo(x, y - s * 0.6, s * 2.4, l ? '#ffc46b' : '#ff5a3c', 0.55 + 0.25 * Math.sin(juego.t * 2 + i)); c.fillStyle = l ? '#ffe08a' : '#ff7a55'; c.beginPath(); c.roundRect(x - s * 0.45, y + 6 - s * 1.2, s * 0.9, s * 1.2, [s * 0.45, s * 0.45, 0, 0]); c.fill(); }
  const [tx, ty] = P(4); if (!final) { c.save(); c.translate(tx, ty - B * 0.1); elefante(c, B / 300); c.restore(); }
  /* primer plano */
  c.fillStyle = final ? '#231a33' : '#2b2233'; c.fillRect(0, 0, W, V.h); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W + 60; x += 60) c.lineTo(x, -8 - 9 * Math.sin(x * 0.013)); c.lineTo(W, 20); c.lineTo(0, 20); c.fill();
  const hx = final ? W * 0.14 : vert ? W * 0.3 : W * 0.9;
  dibujarTuerca(c, { x: hx - 60, y: 6, cara: 1, fase: juego.t, vuela: false }); dibujarBruno(c, { x: hx, y: 6, cara: final || vert ? 1 : -1, fase: 0, suelo: true, vx: 0, tesoro: final });
}

function dibujar() {
  if (juego.modo === 'menu') dibujarMontana(false);
  else if (juego.modo === 'fin' && juego.vuelta && juego.sala === 0 && !juego.arena && juego.corazones > 0) dibujarMontana(true);
  else dibujarJuego();
  if (fundido > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(8,12,16,${fundido})`; c.fillRect(0, 0, lienzo.width, lienzo.height); }
}
let ultimo = 0;
function cuadro(t) {
  const dt = Math.min(0.034, (t - ultimo) / 1000 || 0); ultimo = t;
  if (!juego.pausa) {
    actualizar(dt); sonido.musica();
    const mira = juego.modo === 'corte' ? X_COFRES : bruno.x + bruno.cara * (juego.modo === 'combate' ? 30 : 90);
    cam.x = mezcla(cam.x, mira, Math.min(1, dt * 3.6));
    dibujar();
  }
  requestAnimationFrame(cuadro);
}
menu();
requestAnimationFrame(cuadro);
