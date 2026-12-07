// STREET BASKET — resolvé la operación y elegí la casilla correcta antes de que se acabe el reloj.

const CONFIG = {
  vidas: 3,              // tiros errados (o violaciones) antes de que termine el partido
  segundos: 15,          // reloj de posesión
  tripleDesde: 10,       // si contestás con este tiempo o más en el reloj, vale 3 puntos
  encestesPorNivel: 3,   // cada tantos encestes subís de nivel
  pausa: 1500,           // ms entre una posesión y la siguiente
};

const estado = {
  puntos: 0,
  encestes: 0,
  vidas: CONFIG.vidas,
  correcta: 0,
  fase: "jugando",       // "jugando" | "tirando" | "terminado"
  inicio: 0,
  restante: CONFIG.segundos,
  cuadro: null,          // requestAnimationFrame del reloj
  espera: null,          // setTimeout de la siguiente posesión
  recordPrevio: 0,
};

const $ = (id) => document.getElementById(id);
const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const elegir = (lista) => lista[aleatorio(0, lista.length - 1)];

const escribir = (id, texto) => {
  const el = $(id);
  if (el) el.textContent = texto;
};

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = aleatorio(0, i);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

// ---------- Récord (se guarda en el navegador) ----------

const CLAVE_RECORD = "street_basket_record";

function leerRecord() {
  try {
    return Number(localStorage.getItem(CLAVE_RECORD)) || 0;
  } catch (e) {
    return 0;
  }
}

function registrarRecord() {
  if (estado.puntos > leerRecord()) {
    try {
      localStorage.setItem(CLAVE_RECORD, String(estado.puntos));
    } catch (e) {
      /* sin almacenamiento disponible: el juego sigue igual */
    }
  }
}

// ---------- Niveles ----------

const RANGOS = [
  "Novato del barrio",
  "Jugador de la plaza",
  "Titular del potrero",
  "Rey de la cancha",
  "Leyenda del asfalto",
  "MVP callejero",
  "Salón de la Fama",
];

const nivelActual = () => 1 + Math.floor(estado.encestes / CONFIG.encestesPorNivel);
const rangoDe = (nivel) => RANGOS[Math.min(nivel - 1, RANGOS.length - 1)];

// ---------- Operaciones según el nivel ----------

function suma(min, max) {
  const a = aleatorio(min, max), b = aleatorio(min, max);
  return { texto: `${a} + ${b}`, r: a + b };
}

function resta(min, max) {
  const a = aleatorio(min, max), b = aleatorio(2, a - 1);
  return { texto: `${a} − ${b}`, r: a - b };
}

function producto(min, max, min2 = min, max2 = max) {
  const a = aleatorio(min, max), b = aleatorio(min2, max2);
  return { texto: `${a} × ${b}`, r: a * b };
}

function division(maxDivisor, maxCociente) {
  const b = aleatorio(2, maxDivisor), q = aleatorio(2, maxCociente);
  return { texto: `${b * q} ÷ ${b}`, r: q };
}

const GENERADORES = [
  // Nivel 1: sumas simples
  () => suma(2, 15),
  // Nivel 2: sumas y restas hasta 50
  () => (Math.random() < 0.5 ? suma(10, 30) : resta(15, 50)),
  // Nivel 3: tablas
  () => producto(2, 9),
  // Nivel 4: de todo un poco, con números más grandes
  () => elegir([() => suma(25, 99), () => resta(40, 99), () => producto(3, 12)])(),
  // Nivel 5: multiplicación más suma, divisiones exactas
  () => elegir([
    () => {
      const a = aleatorio(3, 9), b = aleatorio(3, 9), c = aleatorio(5, 25);
      return { texto: `${a} × ${b} + ${c}`, r: a * b + c };
    },
    () => division(9, 12),
  ])(),
  // Nivel 6: paréntesis y restas de productos
  () => elegir([
    () => {
      const a = aleatorio(2, 9), b = aleatorio(2, 9), c = aleatorio(3, 9);
      return { texto: `(${a} + ${b}) × ${c}`, r: (a + b) * c };
    },
    () => {
      const a = aleatorio(4, 12), b = aleatorio(4, 12), c = aleatorio(5, 30);
      return { texto: `${a} × ${b} − ${c}`, r: a * b - c };
    },
  ])(),
  // Nivel 7: dos cifras por una cifra, suma de productos
  () => elegir([
    () => producto(12, 29, 3, 9),
    () => {
      const a = aleatorio(3, 9), b = aleatorio(3, 9), c = aleatorio(3, 9), d = aleatorio(3, 9);
      return { texto: `${a}×${b} + ${c}×${d}`, r: a * b + c * d };
    },
  ])(),
  // Nivel 8 en adelante: dos cifras por dos cifras y combinaciones
  () => elegir([
    () => producto(11, 25),
    () => {
      const a = aleatorio(12, 30), b = aleatorio(2, 11), c = aleatorio(2, 6), d = aleatorio(2, 6);
      return { texto: `(${a} − ${b}) × (${c} + ${d})`, r: (a - b) * (c + d) };
    },
    () => division(15, 15),
  ])(),
];

function generarOperacion(nivel) {
  let op;
  do {
    op = GENERADORES[Math.min(nivel, GENERADORES.length) - 1]();
  } while (op.r < 0);
  return op;
}

// 8 resultados falsos, cada vez más parecidos al correcto a medida que sube el nivel.
function generarOpciones(r, nivel) {
  const opciones = new Set([r]);
  const agregar = (v) => {
    if (opciones.size < 9 && Number.isInteger(v) && v >= 0) opciones.add(v);
  };

  // Errores típicos (desde el nivel 4 aparecen como trampas)
  if (nivel >= 4) {
    agregar(r + 10);
    agregar(r - 10);
    const invertido = Number(String(r).split("").reverse().join(""));
    if (r >= 10 && invertido !== r) agregar(invertido);
  }

  // Distractores cercanos: el rango se achica con el nivel
  let rango = Math.max(5, 14 - 2 * nivel);
  let intentos = 0;
  while (opciones.size < 9) {
    const desvio = aleatorio(1, rango) * (Math.random() < 0.5 ? -1 : 1);
    agregar(r + desvio);
    if (++intentos > 60) rango++; // por si los números son tan chicos que no alcanza
  }
  return mezclar([...opciones]);
}

// ---------- Reloj de posesión ----------

function textoReloj(seg) {
  // Como en la NBA: segundos enteros, y décimas en los últimos 5 segundos
  if (seg <= 0) return "0.0";
  if (seg < 5) return (Math.floor(seg * 10) / 10).toFixed(1);
  return String(Math.ceil(seg));
}

// Display de 7 segmentos: 2 dígitos y un punto decimal, como el reloj de la NBA.
//   a = arriba, b = arriba-derecha, c = abajo-derecha, d = abajo,
//   e = abajo-izquierda, f = arriba-izquierda, g = medio
const DIGITOS = {
  0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc",
  5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", " ": "",
};

function poligonosDigito(x0) {
  const h = (y) => `${x0 + 7},${y} ${x0 + 12},${y - 5} ${x0 + 42},${y - 5} ${x0 + 47},${y} ${x0 + 42},${y + 5} ${x0 + 12},${y + 5}`;
  const v = (x, y1, y2) => `${x},${y1} ${x + 5},${y1 + 5} ${x + 5},${y2 - 5} ${x},${y2} ${x - 5},${y2 - 5} ${x - 5},${y1 + 5}`;
  return {
    a: h(8), g: h(50), d: h(92),
    f: v(x0 + 6, 10, 48), b: v(x0 + 48, 10, 48),
    e: v(x0 + 6, 52, 90), c: v(x0 + 48, 52, 90),
  };
}

const segmentos = [{}, {}];
let puntoDecimal = null;

function construirReloj() {
  const svg = $("reloj");
  const ns = "http://www.w3.org/2000/svg";
  const grupo = document.createElementNS(ns, "g");
  grupo.setAttribute("transform", "skewX(-6) translate(8 0)");
  [4, 70].forEach((x0, i) => {
    const polys = poligonosDigito(x0);
    for (const letra in polys) {
      const p = document.createElementNS(ns, "polygon");
      p.setAttribute("points", polys[letra]);
      p.setAttribute("class", "seg");
      grupo.appendChild(p);
      segmentos[i][letra] = p;
    }
  });
  puntoDecimal = document.createElementNS(ns, "circle");
  puntoDecimal.setAttribute("cx", "62");
  puntoDecimal.setAttribute("cy", "91");
  puntoDecimal.setAttribute("r", "4.5");
  puntoDecimal.setAttribute("class", "seg");
  grupo.appendChild(puntoDecimal);
  svg.appendChild(grupo);
}

function mostrarDigitos(d1, d2, punto) {
  [d1, d2].forEach((d, i) => {
    const encendidos = DIGITOS[d];
    for (const letra in segmentos[i]) {
      segmentos[i][letra].classList.toggle("on", encendidos.includes(letra));
    }
  });
  puntoDecimal.classList.toggle("on", punto);
}

function pintarReloj() {
  const seg = estado.restante;
  if (seg >= 5) {
    // Segundos enteros: "15", " 9"
    const n = String(Math.ceil(seg)).padStart(2, " ");
    mostrarDigitos(n[0], n[1], false);
  } else {
    // Últimos 5 segundos con décimas: "4.9" … "0.0"
    const decimas = Math.max(0, Math.floor(seg * 10));
    mostrarDigitos(String(Math.floor(decimas / 10)), String(decimas % 10), true);
  }
  const caja = document.querySelector(".reloj");
  caja.classList.toggle("urgente", seg > 0 && seg < 5);
  caja.classList.toggle("cero", seg <= 0);
  $("reloj").setAttribute("aria-label", `Reloj de posesión: ${textoReloj(seg)} segundos`);
}

// ---------- Red de cadenas ----------

function construirRed() {
  const red = $("red");
  const ns = "http://www.w3.org/2000/svg";
  const n = 9;
  const arriba = (i) => ({ x: 80 + (i * 80) / (n - 1), y: 142 + Math.sin((i / (n - 1)) * Math.PI) * 6 });
  const abajo = (i) => ({ x: 97 + (i * 46) / (n - 1), y: 188 });
  const medio = (i) => ({ x: 88 + (i * 64) / (n - 1), y: 166 });
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = arriba(i), m = medio(i), b = abajo(i);
    d += `M${a.x} ${a.y} L${m.x} ${m.y} L${b.x} ${b.y} `;
    if (i < n - 1) {
      const a2 = arriba(i + 1), m2 = medio(i + 1), b2 = abajo(i + 1);
      d += `M${a.x} ${a.y} L${m2.x} ${m2.y} M${a2.x} ${a2.y} L${m.x} ${m.y} `;
      d += `M${m.x} ${m.y} L${b2.x} ${b2.y} M${m2.x} ${m2.y} L${b.x} ${b.y} `;
    }
  }
  d += `M97 188 L143 188`;
  // Sombra + eslabones cromados (el patrón de guiones simula los eslabones)
  [["#1a1c20", 3.2, "none"], ["url(#gCromo)", 2.2, "3 1.6"]].forEach(([color, ancho, guiones]) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", color);
    p.setAttribute("stroke-width", ancho);
    p.setAttribute("stroke-linecap", "round");
    if (guiones !== "none") p.setAttribute("stroke-dasharray", guiones);
    else p.setAttribute("opacity", "0.6");
    red.appendChild(p);
  });
}

function correrReloj() {
  detenerReloj();
  estado.inicio = performance.now();
  const tic = (ahora) => {
    estado.restante = Math.max(0, CONFIG.segundos - (ahora - estado.inicio) / 1000);
    pintarReloj();
    if (estado.restante <= 0) {
      violacion();
      return;
    }
    estado.cuadro = requestAnimationFrame(tic);
  };
  estado.cuadro = requestAnimationFrame(tic);
}

function detenerReloj() {
  if (estado.cuadro) cancelAnimationFrame(estado.cuadro);
  estado.cuadro = null;
}

// ---------- Pelota ----------

let animacion = null;

// Posición de un punto (centro de un elemento) relativa a la cancha
function centroDe(el, fx = 0.5, fy = 0.5) {
  const c = $("cancha").getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x: r.left - c.left + r.width * fx, y: r.top - c.top + r.height * fy };
}

function tamPelota() {
  return $("pelota").getBoundingClientRect().width || 40;
}

function posicionMano() {
  const t = tamPelota();
  const p = centroDe($("mano"), 0.5, 0.08);
  return { x: p.x - t / 2, y: p.y - t / 2 };
}

function posicionAro() {
  const t = tamPelota();
  const aro = $("aro").getBoundingClientRect();
  const c = $("cancha").getBoundingClientRect();
  return {
    x: aro.left - c.left + aro.width / 2 - t / 2,
    y: aro.top - c.top + aro.height / 2 - t / 2,
    ancho: aro.width,
  };
}

function ubicarPelotaEnMano() {
  if (animacion) animacion.cancel();
  animacion = null;
  const p = posicionMano();
  $("pelota").style.transform = `translate(${p.x}px, ${p.y}px)`;
}

// Puntos de una parábola (curva de Bézier cuadrática) entre dos posiciones
function parabola(desde, hasta, altura, pasos, escalaFinal = 1) {
  const control = { x: (desde.x + hasta.x) / 2, y: Math.min(desde.y, hasta.y) - altura };
  const puntos = [];
  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const x = (1 - t) ** 2 * desde.x + 2 * (1 - t) * t * control.x + t ** 2 * hasta.x;
    const y = (1 - t) ** 2 * desde.y + 2 * (1 - t) * t * control.y + t ** 2 * hasta.y;
    const s = 1 + (escalaFinal - 1) * t;
    puntos.push({ transform: `translate(${x}px, ${y}px) rotate(${t * 540}deg) scale(${s})`, opacity: 1 });
  }
  return puntos;
}

function lanzar(encesta, alTerminar) {
  const mano = $("mano");
  mano.classList.remove("tira");
  void mano.offsetWidth; // reinicia la animación de la mano
  mano.classList.add("tira");

  const desde = posicionMano();
  const aro = posicionAro();
  const t = tamPelota();
  const altura = Math.max(80, (desde.y - aro.y) * 0.55);
  let cuadros;

  if (encesta) {
    // Entra limpia: llega arriba del aro y cae por la red
    const arriba = { x: aro.x, y: aro.y - t * 0.55 };
    cuadros = parabola(desde, arriba, altura, 14, 0.8);
    cuadros.push({ transform: `translate(${aro.x}px, ${aro.y + t * 0.9}px) rotate(560deg) scale(0.78)`, opacity: 1 });
    cuadros.push({ transform: `translate(${aro.x}px, ${aro.y + t * 1.6}px) rotate(570deg) scale(0.78)`, opacity: 0 });
  } else {
    // Pega en el borde del aro y sale despedida hacia un costado
    const lado = Math.random() < 0.5 ? -1 : 1;
    const borde = { x: aro.x + lado * aro.ancho * 0.45, y: aro.y - t * 0.6 };
    cuadros = parabola(desde, borde, altura, 14, 0.8);
    const fuera = { x: borde.x + lado * aro.ancho * 1.4, y: aro.y + t * 2.5 };
    cuadros.push(...parabola(borde, fuera, t * 1.2, 6, 1).slice(1));
    cuadros[cuadros.length - 1].opacity = 0;
  }

  if (animacion) animacion.cancel();
  animacion = $("pelota").animate(cuadros, { duration: 950, easing: "linear", fill: "forwards" });
  animacion.onfinish = () => {
    if (encesta) {
      const red = $("red");
      red.classList.remove("mueve");
      void red.getBoundingClientRect();
      red.classList.add("mueve");
    }
    if (alTerminar) alTerminar();
  };
}

// ---------- Ronda ----------

function nuevaRonda() {
  clearTimeout(estado.espera);
  const nivel = nivelActual();
  const op = generarOperacion(nivel);
  estado.correcta = op.r;
  estado.fase = "jugando";
  estado.restante = CONFIG.segundos;

  escribir("operacion", `${op.texto} = ?`);
  escribir("mensaje", "");

  const contenedor = $("casillas");
  contenedor.innerHTML = "";
  generarOpciones(op.r, nivel).forEach((valor) => {
    const boton = document.createElement("button");
    boton.className = "casilla";
    boton.textContent = valor;
    boton.dataset.valor = valor;
    boton.addEventListener("click", () => responder(valor, boton));
    contenedor.appendChild(boton);
  });

  ubicarPelotaEnMano();
  actualizarTablero();
  pintarReloj();
  correrReloj();
}

function bloquearCasillas() {
  document.querySelectorAll(".casilla").forEach((b) => {
    b.disabled = true;
    if (Number(b.dataset.valor) === estado.correcta) b.classList.add("correcta");
  });
}

function responder(valor, boton) {
  if (estado.fase !== "jugando") return;
  detenerReloj();
  estado.fase = "tirando";
  const restante = estado.restante;
  const acierto = valor === estado.correcta;
  if (!acierto) boton.classList.add("incorrecta");
  bloquearCasillas();

  lanzar(acierto, () => {
    if (acierto) {
      const triple = restante >= CONFIG.tripleDesde;
      const nivelAntes = nivelActual();
      estado.puntos += triple ? 3 : 2;
      estado.encestes++;
      let mensaje = triple ? "🔥 ¡TRIPLE desde la calle! +3" : "🏀 ¡Swish! +2";
      if (nivelActual() > nivelAntes) mensaje += ` — ⬆️ ¡Subiste a ${rangoDe(nivelActual())}!`;
      escribir("mensaje", mensaje);
      siguientePosesion();
    } else {
      perderVida(`❌ ¡Pegó en el aro! Era ${estado.correcta}.`);
    }
  });
}

function violacion() {
  if (estado.fase !== "jugando") return;
  detenerReloj();
  estado.fase = "tirando";
  estado.restante = 0;
  pintarReloj();
  bloquearCasillas();
  perderVida(`⏱️ ¡Violación de posesión! Era ${estado.correcta}.`);
}

function perderVida(mensaje) {
  estado.vidas--;
  actualizarTablero();
  if (estado.vidas <= 0) {
    terminar(mensaje);
  } else {
    escribir("mensaje", mensaje);
    siguientePosesion();
  }
}

function siguientePosesion() {
  actualizarTablero();
  estado.espera = setTimeout(nuevaRonda, CONFIG.pausa);
}

function terminar(mensaje) {
  estado.fase = "terminado";
  registrarRecord();
  let texto = `${mensaje} 🏁 Se terminó el partido: ${estado.puntos} puntos.`;
  if (estado.puntos > estado.recordPrevio) texto += " 🏆 ¡Nuevo récord!";
  escribir("mensaje", texto);
  actualizarTablero();
}

function actualizarTablero() {
  const nivel = nivelActual();
  escribir("nivel", `Nivel ${nivel} · ${rangoDe(nivel)}`);
  escribir("puntos", `🏀 Puntos: ${estado.puntos}`);
  escribir("vidas", `Vidas: ${"❤️".repeat(Math.max(estado.vidas, 0))}${"🖤".repeat(CONFIG.vidas - Math.max(estado.vidas, 0))}`);
  escribir("record", `🏆 Récord: ${Math.max(leerRecord(), estado.puntos)}`);
}

function nuevaPartida() {
  detenerReloj();
  clearTimeout(estado.espera);
  estado.puntos = 0;
  estado.encestes = 0;
  estado.vidas = CONFIG.vidas;
  estado.recordPrevio = leerRecord();
  nuevaRonda();
}

// Si cambia el tamaño de la pantalla, la pelota vuelve a la mano
window.addEventListener("resize", () => {
  if (estado.fase === "jugando") ubicarPelotaEnMano();
});

construirReloj();
construirRed();
nuevaPartida();
