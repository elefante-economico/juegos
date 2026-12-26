/* La Cuerda Floja — interfaz y escena. El modelo económico está en motor.js */
{
const $ = (s) => document.querySelector(s);
const n1 = (v) => (Math.abs(v) < 0.05 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = (v) => n1(v) + "%";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("cuerda-floja:" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("cuerda-floja:" + k, JSON.stringify(v)); } catch (e) {} },
};
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
let marcas = LS.get("marcas", {}), sonido = LS.get("sonido", true);
let m = null, e = null, hist = [], elegido = 0, conf = false, ocupado = false, esperaFin = 0;

/* ---------- Sonido ---------- */
let ac;
function tono(f, dur, tipo = "triangle", vol = 0.06, en = 0) {
  if (!sonido) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch (err) {}
}
const sonar = {
  tic: () => tono(520, 0.05, "square", 0.02),
  bien: () => { tono(523, 0.15); tono(784, 0.22, "triangle", 0.06, 0.1); },
  mal: () => { tono(220, 0.25, "sawtooth", 0.035); tono(165, 0.35, "sawtooth", 0.035, 0.15); },
  gana: () => [523, 659, 784, 1046].forEach((f, k) => tono(f, 0.25, "triangle", 0.06, k * 0.13)),
  cae: () => [600, 500, 400, 300, 200].forEach((f, k) => tono(f, 0.2, "triangle", 0.05, k * 0.11)),
};

/* ---------- Escena ---------- */
const X0 = 250, X1 = 1330, S0 = 198, S1 = 1402, YC = 330, H = 560, ANCHO = 1600;
const semilla = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function edificios(s, base, alto, color, luz, paso) {
  const r = semilla(s); let o = "", v = "";
  for (let x = -200; x < ANCHO + 200;) {
    const w = paso * (0.7 + r() * 0.8), h = alto * (0.45 + r() * 0.75), y = base - h;
    o += `M${x} ${H}V${y}h${w}V${H}z`;
    if (r() > 0.6) o += `M${x + w * 0.45} ${y}v-${20 + r() * 30}h4V${y}z`;
    if (luz) for (let a = y + 14; a < H - 10; a += 22) for (let b = x + 10; b < x + w - 12; b += 18) if (r() > 0.62) v += `M${b} ${a}h7v10h-7z`;
    x += w + 3;
  }
  return `<path d="${o}" fill="${color}"/>` + (luz ? `<path d="${v}" fill="${luz}"/>` : "");
}
const nube = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0h190a26 26 0 0 0-8-50 44 44 0 0 0-78-22A38 38 0 0 0 42-44 23 23 0 0 0 0 0z" fill="#ffe3c2" opacity=".75"/>`;
const torre = (x, texto, espejo) => {
  let v = ""; for (let a = 392; a < 560; a += 34) for (let b = 22; b < 230; b += 36) v += `M${b} ${a}h18v20h-18z`;
  return `<g transform="translate(${x} 0)"><path d="M0 334h260v240H0z" fill="#0f4351"/><path d="M${espejo ? 0 : 205} 334h55v240h-55z" fill="#0a323d"/><path d="${v}" fill="#ffd166" opacity=".8"/>
  <path d="M-12 322h284v16H-12z" fill="#17687c"/><path d="M10 338h240v34H10z" fill="#0a2e37"/><text x="130" y="362" text-anchor="middle" fill="#ffd166" font-size="20" font-family="Lilita One, sans-serif">${texto}</text></g>`;
};
const balde = (id, color, sombra, nombre) => `<g id="${id}"><path d="M0 0L-34 48M0 0L34 48" stroke="#14282e" stroke-width="3" fill="none"/>
  <g class="cubo"><path d="M-42 46h84l-10 62h-64z" fill="${color}"/><path d="M18 46h24l-10 62H12z" fill="${sombra}"/><path d="M-46 40h92v10h-92z" fill="#fffaf0"/>
  <text class="val" y="90" text-anchor="middle" font-size="25" fill="#14282e" font-family="Lilita One, sans-serif"></text></g>
  <text class="nom" y="130" text-anchor="middle" font-size="20" fill="#fffaf0" stroke="#0a2e37" stroke-width="5" paint-order="stroke" font-family="Lilita One, sans-serif">${nombre}</text></g>`;

$("#escena").innerHTML = `<svg viewBox="0 0 1600 560" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b7f8c"/><stop offset=".45" stop-color="#f2b880"/><stop offset=".85" stop-color="#ee7a55"/></linearGradient>
<radialGradient id="piel" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#b9cbd3"/><stop offset="1" stop-color="#7f9ba8"/></radialGradient></defs>
<g id="fondo"><rect x="-400" width="2400" height="560" fill="url(#cielo)"/><circle cx="800" cy="300" r="150" fill="#ffd166"/><circle cx="800" cy="300" r="195" fill="#ffd166" opacity=".25"/></g>
<g id="nubes">${nube(80, 120, 1)}${nube(520, 80, 0.7)}${nube(930, 150, 1.1)}${nube(1330, 90, 0.85)}</g>
<g id="lejos">${edificios(7, 520, 150, "#c9614c", "", 70)}</g>
<g id="medio">${edificios(23, 545, 135, "#7d4550", "#ffbf6b", 95)}</g>
${edificios(51, 590, 95, "#17404d", "#ffd166", 120)}
${torre(-36, "BANCO CENTRAL", 0)}${torre(1376, "FIN DE MANDATO", 1)}
<path id="soga" fill="none" stroke="#0a2e37" stroke-width="7" stroke-linecap="round"/><path id="soga2" fill="none" stroke="#fffaf0" stroke-width="2" stroke-dasharray="7 7"/>
<g id="viento" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" fill="none" opacity="0"><path d="M0 0h130a20 20 0 1 0-20-20"/><path d="M40 28h150a18 18 0 1 1-18 18"/><path d="M-40 54h110"/></g>
<g id="ele">
  <g id="piernaI"><path d="M-46-62h38V-6q0 6-6 6h-28q-6 0-6-6z" fill="#7f9ba8"/><path d="M-42 0v-7q6-6 10 0 5-6 10 0 5-6 10 0v7z" fill="#f4e7d3"/></g>
  <g id="piernaD"><path d="M8-62h38V-6q0 6-6 6H14q-6 0-6-6z" fill="#6f8b98"/><path d="M12 0v-7q6-6 10 0 5-6 10 0 5-6 10 0v7z" fill="#f4e7d3"/></g>
  <g id="torso">
    <ellipse cy="-92" rx="66" ry="58" fill="url(#piel)"/>
    <path d="M-30-60q30 22 60 0l6-60h-72z" fill="#fffaf0"/><path d="M-66-92q0-50 38-54l12 98q-50-2-50-44zM66-92q0-50-38-54L16-48q50-2 50-44z" fill="#17596a"/>
    <path d="M-9-122h18l-5 12 8 40-12 12-12-12 8-40z" fill="#ee6c4d"/>
    <g id="cabeza">
      <g id="orejaI"><path d="M-34-196q-74-34-88 22-6 54 46 62 34 0 46-36z" fill="#8fa9b5"/><path d="M-42-184q-56-20-64 20-4 38 32 42 24 0 32-26z" fill="#f0a79a"/></g>
      <g id="orejaD"><path d="M34-196q74-34 88 22 6 54-46 62-34 0-46-36z" fill="#7893a0"/><path d="M42-184q56-20 64 20 4 38-32 42-24 0-32-26z" fill="#dd9084"/></g>
      <ellipse cy="-165" rx="52" ry="50" fill="url(#piel)"/>
      <path d="M-26-128q-6 20-16 22 16 6 26-14zM26-128q6 20 16 22-16 6-26-14z" fill="#fffaf0"/>
      <path id="trompa" fill="none" stroke="#94aeb9" stroke-width="25" stroke-linecap="round"/><path id="trompa2" fill="none" stroke="#7a95a2" stroke-width="3" stroke-linecap="round"/>
      <g id="ojos"><ellipse cx="-22" cy="-170" rx="9" ry="11" fill="#fff"/><ellipse cx="22" cy="-170" rx="9" ry="11" fill="#fff"/><g id="pupilas" fill="#14282e"><circle cx="-21" cy="-169" r="5.5"/><circle cx="21" cy="-169" r="5.5"/></g></g>
      <path id="cejas" stroke="#4d6671" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M-56-203q56-16 112 0l-2 9q-54-13-108 0z" fill="#0a2e37"/><path d="M-36-206q-4-44 36-44t36 44q-36-9-72 0z" fill="#14404c"/><path d="M-37-206q37-10 74 0v-10q-37-10-74 0z" fill="#ffd166"/>
    </g>
  </g>
  <g id="vara"><path d="M-215 0H215" stroke="#14282e" stroke-width="11" stroke-linecap="round"/><path d="M-213-2H213" stroke="#ffe3a8" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(-205 0)">${balde("bU", "#ee6c4d", "#d15434", "Desempleo")}</g><g transform="translate(205 0)">${balde("bP", "#ffd166", "#e6b141", "Inflación")}</g></g>
  <g id="manos"><circle cx="-52" cy="-84" r="19" fill="#94aeb9"/><circle cx="52" cy="-84" r="19" fill="#7a95a2"/><path d="M-62-68q4-5 7 0 4-5 7 0M44-68q4-5 7 0 4-5 7 0" stroke="#f4e7d3" stroke-width="4" fill="none"/></g>
</g></svg>`;

const svg = $("#escena svg");
const A = { x: X0, ang: 0, vel: 0, y: 0, peso: 0, wU: 1, wP: 1, paso: 0, cae: 0, vy: 0, giro: 0, aire: 0, vDir: 1 };
const O = { x: X0, ang: 0, peso: 0, wU: 1, wP: 1, nervio: 0, humor: 1 };
const tr = (id, v) => $(id).setAttribute("transform", v);

function fijarObjetivo(st, meta, banda, prog) {
  const dp = (st.pi - meta) / banda, du = st.u - 5;
  O.x = X0 + (X1 - X0) * prog;
  O.ang = clamp(8 * dp - 8 * du, -27, 27);
  O.peso = clamp(Math.max(0, dp) + Math.max(0, du), 0, 6);
  O.wU = clamp(1 + 0.11 * du, 0.72, 1.4); O.wP = clamp(1 + 0.11 * dp, 0.72, 1.4);
  O.nervio = 1 - st.confianza / 100; O.humor = clamp(st.confianza / 50 - 1, -1, 1);
  $("#bU .val").textContent = pct(st.u); $("#bP .val").textContent = pct(st.pi);
}
function rafaga(ev) {
  const f = (ev.d || 0) + (ev.s || 0);
  if (Math.abs(f) < 0.5) return;
  A.vel += clamp(f * 28, -85, 85); A.aire = 1; A.vDir = Math.sign(f);
}
let previo = 0;
function cuadro(ms) {
  const dt = Math.min(0.04, (ms - previo) / 1000 || 0.016), t = ms / 1000; previo = ms;
  const k = quieto ? 1 : 1 - Math.exp(-dt * 2.6);
  const dx = O.x - A.x; A.x += dx * k;
  for (const c of ["peso", "wU", "wP"]) A[c] += (O[c] - A[c]) * k;
  if (quieto) { A.ang = O.ang; A.vel = 0; }
  else { A.vel += ((O.ang - A.ang) * 30 - A.vel * 4.2) * dt; A.ang += A.vel * dt; }
  if (Math.abs(dx) > 2 && !quieto) A.paso += dt * 9;
  const osc = quieto ? 0 : Math.sin(t * 2.1) * (1 + O.nervio * 3.5) + Math.sin(t * 5.3) * O.nervio * 1.8;
  const ang = A.ang + osc;
  const s = (A.x - S0) / (S1 - S0), yc = YC + (28 + 9 * A.peso) * 4 * s * (1 - s) + 0;
  if (A.cae) { A.vy += 900 * dt; A.y += A.vy * dt; A.giro += 170 * dt * A.cae; }
  const and = Math.abs(dx) > 2 && !quieto ? Math.sin(A.paso) : 0;
  tr("#ele", `translate(${A.x} ${yc - 3 + A.y}) rotate(${A.giro + ang * 0.28})`);
  tr("#piernaI", `translate(0 ${-Math.max(0, and) * 12})`); tr("#piernaD", `translate(0 ${-Math.max(0, -and) * 12})`);
  tr("#torso", `rotate(${-ang * 0.35}) translate(0 ${-Math.abs(and) * 3})`);
  tr("#cabeza", `rotate(${-ang * 0.3} 0 -130)`);
  const vara = ang * 0.72;
  tr("#vara", `translate(0 -88) rotate(${vara})`); tr("#manos", `rotate(${vara} 0 -88)`);
  for (const [id, w] of [["#bU", A.wU], ["#bP", A.wP]]) {
    tr(id, `rotate(${-(vara + ang * 0.28 + A.giro) + (quieto ? 0 : Math.sin(t * 2.4 + w * 9) * (2 + O.nervio * 4))})`);
    $(id + " .cubo").setAttribute("transform", `translate(0 46) scale(${w}) translate(0 -46)`);
    $(id + " .nom").setAttribute("y", 46 + 84 * w);
  }
  const orej = quieto ? 0 : Math.sin(t * 1.7) * 4 + A.vel * 0.05;
  tr("#orejaI", `rotate(${orej} -36 -165)`); tr("#orejaD", `rotate(${-orej} 36 -165)`);
  const q = quieto ? 0 : Math.sin(t * 1.9) * 9, sube = O.humor > 0.2 ? 1 : 0;
  $("#trompa").setAttribute("d", sube ? `M0-150C0-112 ${6 + q}-92 ${34 + q}-96` : `M0-150C0-118 ${q * 0.5}-100 ${q}-74`);
  $("#trompa2").setAttribute("d", `M-9-138q9 5 18 0M-8-125q9 5 18 0`);
  $("#cejas").setAttribute("d", `M-33 ${-188 + O.humor * 3}L-13 ${-188 - (1 - O.humor) * 4}M33 ${-188 + O.humor * 3}L13 ${-188 - (1 - O.humor) * 4}`);
  tr("#pupilas", `translate(${clamp(ang * 0.14, -3, 3)} 1)`);
  tr("#ojos", !quieto && t % 4.3 < 0.13 ? "translate(0 -153) scale(1 .1)" : "");
  const soga = A.cae ? `M${S0} ${YC}Q800 ${YC + 60} ${S1} ${YC}` : `M${S0} ${YC}L${A.x} ${yc}L${S1} ${YC}`;
  $("#soga").setAttribute("d", soga); $("#soga2").setAttribute("d", soga);
  A.aire = Math.max(0, A.aire - dt * 0.8);
  $("#viento").setAttribute("opacity", quieto ? 0 : Math.sin(A.aire * Math.PI) * 0.9);
  tr("#viento", `translate(${A.x + A.vDir * (260 - A.aire * 480)} 110) scale(${A.vDir} 1)`);
  const w = H * (svg.clientWidth || 1000) / (svg.clientHeight || 350);
  let cam = 800, ancho = Math.min(w, ANCHO - 20), alto = H;
  if (ancho < w) alto = H * ancho / w;
  cam = clamp(A.x, ancho / 2 + 10, ANCHO - ancho / 2 - 10);
  const y0 = alto < H ? clamp(H - alto - 20, 0, 60) : 0;
  svg.setAttribute("viewBox", `${cam - ancho / 2} ${y0} ${ancho} ${alto}`);
  tr("#fondo", `translate(${(cam - 800) * 0.85} 0)`); tr("#lejos", `translate(${(cam - 800) * 0.5} 0)`); tr("#medio", `translate(${(cam - 800) * 0.25} 0)`);
  tr("#nubes", `translate(${(cam - 800) * 0.7 + (quieto ? 0 : Math.sin(t * 0.05) * 60)} 0)`);
  requestAnimationFrame(cuadro);
}

/* ---------- Pantallas ---------- */
function ver(id) {
  for (const s of ["menu", "partida", "fin"]) $("#" + s).hidden = s !== id;
  $("#hud").hidden = id !== "partida"; $("#btn-menu").hidden = id === "menu";
}
const estrellasHTML = (n) => `<span class="est" role="img" aria-label="${n} de 3 estrellas"><b>${"★".repeat(n)}</b>${"★".repeat(3 - n)}</span>`;
const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

function menu() {
  clearTimeout(esperaFin); ocupado = false; m = null; ver("menu");
  $("#lista").innerHTML = Motor.MANDATOS.map((q, k) => {
    const libre = k === 0 || (marcas[Motor.MANDATOS[k - 1].id]?.est || 0) > 0, r = marcas[q.id];
    return `<li><button data-k="${k}" ${libre ? "" : "disabled"}><b>${q.nombre}</b>${libre ? estrellasHTML(r?.est || 0) : `<span>Bloqueado</span>`}
      <small>${libre ? q.bajada + (r ? ` Tu mejor nota: ${r.nota}.` : "") : "Se abre cuando completes el mandato anterior."}</small></button></li>`;
  }).join("");
  const d = marcas["d" + hoy()];
  $("#btn-diario").innerHTML = `<b>Desafío del día</b><span>${d ? `Tu mejor nota de hoy: ${d.nota}. ¿La mejorás?` : "Diez noticias, las mismas para todos los lectores del blog."}</span>`;
  reponer(); fijarObjetivo({ pi: 2, u: 5, confianza: 90 }, 2, 1, 0.5); A.x = O.x;
}
function reponer() { Object.assign(A, { cae: 0, y: 0, vy: 0, giro: 0, ang: 0, vel: 0 }); }

function empezar(q) {
  m = q; e = Motor.nuevoEstado(m); hist = [e]; ocupado = false; reponer();
  ver("partida"); A.x = X0; objetivo(); trimestre(null); scrollTo({ top: 0 });
}
const objetivo = () => fijarObjetivo(e, Motor.metaDe(m, Math.max(0, e.t - 1)), Motor.bandaDe(m), e.t / m.eventos.length);

/* ---------- Trimestre ---------- */
function indicadores() {
  const meta = Motor.metaDe(m, e.t), b = Motor.bandaDe(m), tope = Math.max(8, Math.ceil(m.ini.pi + 4));
  const min = -2, pos = (v, a, z) => clamp((v - a) / (z - a) * 100, 1, 99);
  const ind = (nom, val, nota, mal, a, z, v, g0, g1) => `<div class="ind"><div class="fila"><span>${nom}</span><strong>${val}</strong></div>
    <div class="riel"><i style="left:${pos(g0, a, z)}%;right:${100 - pos(g1, a, z)}%"></i><u class="${mal ? "mal" : ""}" style="left:${pos(v, a, z)}%"></u></div><small>${nota}</small></div>`;
  $("#indicadores").innerHTML =
    ind("Desempleo", pct(e.u), `Verde: hasta ${Motor.U_TECHO}%`, e.u > Motor.U_TECHO, 0, 12, e.u, 0, Motor.U_TECHO) +
    ind("Inflación", pct(e.pi), `Verde: ${n1(meta - b)} a ${n1(meta + b)}%`, Math.abs(e.pi - meta) > b, min, tope, e.pi, meta - b, meta + b) +
    ind("Credibilidad", Math.round(e.cred), e.cred >= 60 ? "Creen en tu meta" : e.cred >= 35 ? "Creen a medias" : "Miran la inflación pasada", e.cred < 35, 0, 100, e.cred, 60, 100);
}
function trimestre(balance) {
  const ev = m.eventos[e.t]; elegido = 0; conf = false;
  $("#hud-trim").textContent = `Trimestre ${e.t + 1} de ${m.eventos.length}`;
  $("#hud-conf-txt").textContent = `Confianza ${Math.round(e.confianza)}`;
  $("#hud-conf").style.width = e.confianza + "%"; $("#hud-conf").className = e.confianza < 35 ? "baja" : "";
  $("#n-fecha").textContent = `Año ${Math.floor(e.t / 4) + 1}, trimestre ${e.t % 4 + 1}`;
  $("#n-titulo").textContent = ev.t; $("#n-bajada").textContent = ev.b;
  $("#n-balance").innerHTML = balance || (m.guiado ? "<b>Tu equipo:</b> en este primer mandato, el pronóstico ya incluye la noticia del día. Más adelante vas a tener que estimarla vos." : `<b>Tu equipo:</b> ${m.bajada}`);
  indicadores(); tablero();
}
function tablero() {
  const q = Motor.pronostico(m, e, elegido, conf), nueva = q.i;
  $("#t-tasa").textContent = elegido ? `${pct(e.i)} → ${pct(nueva)}` : pct(e.i);
  $("#t-postura").textContent = q.postura > 0.5 ? "Enfría la economía" : q.postura < -0.5 ? "Estimula la economía" : "Casi neutral";
  $("#pasos").innerHTML = Motor.PASOS.map((d) => `<button data-d="${d}" aria-pressed="${d === elegido}" ${ocupado || (d < 0 && e.i + d < -0.01) ? "disabled" : ""}>${d > 0 ? "+" : d < 0 ? "−" : ""}${String(Math.abs(d)).replace(".", ",")}</button>`).join("");
  $("#t-pronostico").innerHTML = `Pronóstico para este trimestre${m.guiado ? "" : ", <u>sin contar la noticia</u>"}: inflación <b>${pct(q.pi)}</b>, desempleo <b>${pct(q.u)}</b>.`;
  const c = $("#btn-conf"); c.disabled = ocupado || !e.conferencias; c.setAttribute("aria-pressed", conf);
  c.querySelector("span").textContent = e.conferencias ? "Una vez por mandato. Acerca las expectativas a la meta; si el próximo trimestre no cumplís, perdés credibilidad."
    : e.promesa ? "Ya prometiste: este trimestre se mide si cumplís la meta." : "Ya la usaste en este mandato.";
  $("#btn-decidir").disabled = ocupado;
}
function contar(q) {
  const f = q.info, p = [];
  if (f.efecto <= -0.3) p.push("tu tasa enfrió el gasto"); else if (f.efecto >= 0.3) p.push("tu tasa impulsó el gasto");
  const d = f.ev.d || 0, s = f.ev.s || 0;
  if (d >= 0.7) p.push("la noticia sumó demanda"); if (d <= -0.7) p.push("la noticia restó demanda");
  if (s >= 0.4) p.push(`los costos agregaron ${n1(s)} puntos de inflación`); if (s <= -0.4) p.push(`los costos restaron ${n1(-s)} puntos de inflación`);
  if (!p.length) p.push("no hubo grandes sacudones");
  let t = p.join(", "); t = t[0].toUpperCase() + t.slice(1) + ".";
  t += f.enBanda ? ` Todo en verde: confianza +${f.dConf}.` : ` ${f.excPi && f.excU ? "Inflación y desempleo" : f.excPi ? "La inflación" : "El desempleo"} fuera de la franja: confianza −${Math.round(-f.dConf)}.`;
  if (f.veredicto) t += f.veredicto === "cumplida" ? " Cumpliste lo prometido y te creen más." : " No cumpliste lo prometido y perdiste credibilidad.";
  return `<b>El trimestre pasado:</b> ${t}`;
}
function decidir() {
  if (ocupado || !m) return;
  ocupado = true;
  const q = Motor.avanzar(m, e, elegido, conf), cayo = q.confianza <= 0, ultimo = q.t >= m.eventos.length;
  e = q; hist.push(e); rafaga(q.info.ev); objetivo();
  q.info.enBanda ? sonar.bien() : sonar.mal();
  if (cayo || ultimo) {
    indicadores(); $("#btn-decidir").disabled = true; $("#btn-conf").disabled = true;
    document.querySelectorAll("#pasos button").forEach((b) => (b.disabled = true));
    $("#hud-conf-txt").textContent = `Confianza ${Math.round(e.confianza)}`; $("#hud-conf").style.width = e.confianza + "%";
    if (cayo) { const quien = m; setTimeout(() => { if (m === quien && ocupado) { A.cae = Math.sign(O.ang) || 1; sonar.cae(); } }, 700); }
    esperaFin = setTimeout(() => fin(cayo), quieto ? 300 : 2100);
  } else { ocupado = false; trimestre(contar(q)); if (scrollY > 60) scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" }); }
}

/* ---------- Resultado ---------- */
function fin(cayo) {
  const N = m.eventos.length, nota = Math.round(e.puntos / N), est = Motor.estrellas(m, hist);
  const ta = Motor.simular(m, Motor.taylor), tu = ta[ta.length - 1], notaT = Math.round(tu.puntos / N);
  const clave = m.id === "diario" ? "d" + hoy() : m.id, ant = marcas[clave];
  if (!ant || nota > ant.nota || est > ant.est) { marcas[clave] = { nota: Math.max(nota, ant?.nota || 0), est: Math.max(est, ant?.est || 0) }; LS.set("marcas", marcas); }
  if (!cayo) sonar.gana();
  const k = Motor.MANDATOS.indexOf(m), sig = k >= 0 && !cayo && Motor.MANDATOS[k + 1];
  const cual = O.ang > 0 ? "del lado de la inflación" : "del lado del desempleo";
  ver("fin");
  $("#fin").innerHTML = `<div>
    <h2 tabindex="-1">${cayo ? "Te caíste " + cual : ["", "Llegaste raspando", "Buen mandato", "Equilibrio magistral"][est]}</h2>
    ${estrellasHTML(est)}
    <p>${cayo ? `Perdiste la confianza del público en el trimestre ${e.t} de ${N}.` : est === 3 ? "Le ganaste con claridad a la regla de Taylor." : est === 2 ? "Rendiste parecido a la regla de Taylor. Superala por 4 puntos y sumás la tercera estrella." : "Cruzaste la cuerda. Para la segunda estrella, acercate a la nota de Taylor."}</p>
    <div class="notas"><div><strong>${nota}</strong><span>tu nota, de 100</span></div><div><strong>${notaT}</strong><span>${tu.confianza > 0 ? "la regla de Taylor" : `Taylor: cayó en el trimestre ${tu.t}`}</span></div></div>
    <p class="leccion">${m.leccion}</p>
    <div class="botones">${sig ? `<button class="principal" id="f-sig">Siguiente mandato</button><button class="sec" id="f-otra">Repetir</button>` : `<button class="principal" id="f-otra">Jugar de nuevo</button>`}
    <button class="sec" id="f-comp">Copiar resultado</button></div><p id="f-msg" role="status"></p></div>
    <div><div class="ley"><span><i style="background:var(--vos)"></i>Vos</span><span><i style="background:var(--taylor)"></i>Regla de Taylor</span><span><i style="background:#bfe3cd;height:12px"></i>Franja verde</span></div>
    <div class="graf" id="g1"><h3>Inflación</h3><svg></svg></div><div class="graf" id="g2"><h3>Desempleo</h3><svg></svg></div>
    <details><summary>Ver los números y qué es la regla de Taylor</summary><p>Es una fórmula propuesta por el economista John Taylor en 1993: subir la tasa cuando la inflación supera la meta o la economía se recalienta, y bajarla en el caso contrario. Acá se aplica sobre el pronóstico del trimestre, noticia incluida, y con tus mismos límites.</p>
    <div class="tabla"><table><tr><th>Trim.</th><th>Tu tasa</th><th>Inflación</th><th>Desempleo</th><th>Tasa Taylor</th></tr>${m.eventos.map((_, j) => `<tr><td>${j + 1}</td>${hist[j + 1] ? `<td>${pct(hist[j + 1].i)}</td><td>${pct(hist[j + 1].pi)}</td><td>${pct(hist[j + 1].u)}</td>` : "<td>–</td><td>–</td><td>–</td>"}<td>${ta[j + 1] ? pct(ta[j + 1].i) : "–"}</td></tr>`).join("")}</table></div></details></div>`;
  const b = Motor.bandaDe(m), mt = (j) => Motor.metaDe(m, Math.max(0, j - 1));
  const dib = () => { if ($("#fin").hidden) return; grafico("#g1", ta, "pi", (j) => mt(j) - b, (j) => mt(j) + b); grafico("#g2", ta, "u", () => 0, () => Motor.U_TECHO); };
  dib(); redibujar = dib;
  const q = m;
  $("#f-otra").onclick = () => empezar(q); if (sig) $("#f-sig").onclick = () => empezar(sig);
  $("#f-comp").onclick = () => {
    const txt = `${cayo ? `Me caí de la cuerda floja en el trimestre ${hist.length - 1}` : `Crucé la cuerda floja con ${"★".repeat(est)}`} en «${q.nombre}» (nota: ${nota}/100, Taylor: ${notaT}). ¿Podés manejar mejor el Banco Central? https://elefante-economico.github.io/juegos/cuerda-floja/`;
    const no = () => ($("#f-msg").textContent = txt);
    try { navigator.clipboard.writeText(txt).then(() => ($("#f-msg").textContent = "Copiado. Pegalo donde quieras."), no); } catch (err) { no(); }
  };
  $("#fin h2").focus({ preventScroll: true });
}
let redibujar = () => {};
addEventListener("resize", () => redibujar());

function grafico(id, ta, c, lo, hi) {
  const s = $(id + " svg"), W = s.clientWidth, h = 170, N = m ? m.eventos.length : hist.length - 1, I = 44, D = 12, T = 12, B = 26;
  const js = [...Array(N + 1).keys()], todos = [...hist, ...ta].map((q) => q[c]).concat(js.map(hi), js.map(lo));
  const min = Math.floor(Math.min(0, ...todos)), max = Math.ceil(Math.max(...todos) + 0.3);
  const X = (j) => I + (W - I - D) * j / N, Y = (v) => T + (h - T - B) * (1 - (v - min) / (max - min));
  const linea = (a) => a.map((q, j) => `${j ? "L" : "M"}${X(j).toFixed(1)} ${Y(q[c]).toFixed(1)}`).join("");
  const banda = "M" + js.map((j) => `${X(j)} ${Y(hi(j))}`).join("L") + "L" + js.slice().reverse().map((j) => `${X(j)} ${Y(lo(j))}`).join("L") + "z";
  const paso = max - min > 12 ? 5 : max - min > 6 ? 3 : 2, marc = []; for (let v = Math.ceil(min / paso) * paso; v <= max; v += paso) marc.push(v);
  const z = hist.length - 1;
  s.innerHTML = `<path d="${banda}" fill="#bfe3cd"/>` + marc.map((v) => `<path d="M${I} ${Y(v)}H${W - D}" stroke="#14282e" stroke-opacity=".12"/><text x="${I - 8}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`).join("") +
    js.filter((j) => j && (N <= 8 || j % 2 === 0)).map((j) => `<text x="${X(j)}" y="${h - 6}" text-anchor="middle">${j}</text>`).join("") +
    `<path d="${linea(ta)}" fill="none" stroke="var(--taylor)" stroke-width="2" stroke-linejoin="round"/><path d="${linea(hist)}" fill="none" stroke="var(--vos)" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="${X(z)}" cy="${Y(hist[z][c])}" r="5" fill="var(--vos)" stroke="#fffaf0" stroke-width="2"/><path class="cruz" stroke="#14282e" stroke-opacity=".5"/>`;
  $(id + " .globo")?.remove();
  const g = document.createElement("div"); g.className = "globo"; g.hidden = true; $(id).append(g);
  s.onpointermove = (ev) => {
    const j = clamp(Math.round((ev.clientX - s.getBoundingClientRect().left - I) / (W - I - D) * N), 0, N);
    s.querySelector(".cruz").setAttribute("d", `M${X(j)} ${T}V${h - B}`); g.hidden = false;
    g.textContent = `${j ? "Trim. " + j : "Inicio"} · Vos ${hist[j] ? pct(hist[j][c]) : "–"} · Taylor ${ta[j] ? pct(ta[j][c]) : "–"}`;
    g.style.left = clamp(X(j) - g.offsetWidth / 2, 0, W - g.offsetWidth) + "px";
  };
  s.onpointerleave = () => { g.hidden = true; s.querySelector(".cruz").removeAttribute("d"); };
}

/* ---------- Eventos ---------- */
$("#lista").onclick = (ev) => { const b = ev.target.closest("button"); if (b && !b.disabled) empezar(Motor.MANDATOS[+b.dataset.k]); };
$("#btn-diario").onclick = () => empezar(Motor.diario(hoy()));
$("#btn-menu").onclick = menu;
$("#pasos").onclick = (ev) => {
  const b = ev.target.closest("button"); if (!b || b.disabled) return;
  elegido = +b.dataset.d; sonar.tic(); tablero(); $(`#pasos [data-d="${elegido}"]`).focus({ preventScroll: true });
};
$("#btn-conf").onclick = () => { conf = !conf; sonar.tic(); tablero(); };
$("#btn-decidir").onclick = decidir;
const ponerSonido = () => { $("#btn-sonido").textContent = `Sonido: ${sonido ? "sí" : "no"}`; $("#btn-sonido").setAttribute("aria-pressed", sonido); };
$("#btn-sonido").onclick = () => { sonido = !sonido; LS.set("sonido", sonido); ponerSonido(); };
document.addEventListener("keydown", (ev) => {
  if ($("#partida").hidden || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const k = "1234567".indexOf(ev.key);
  if (k >= 0) $("#pasos").children[k].click();
  else if (ev.key === "Enter" && !ev.repeat && (!ev.target.closest("button, a") || ev.target.closest("#pasos"))) { ev.preventDefault(); decidir(); }
});

ponerSonido(); menu(); requestAnimationFrame(cuadro);
}
