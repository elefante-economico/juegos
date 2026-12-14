/* =====================================================================
   La Búsqueda del Santo Grial — Escape room de rol
   El Elefante Económico · Sección Juegos
   ===================================================================== */

/* ---------- Utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const barajar = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const elegir = (arr, n) => barajar(arr).slice(0, n);
const normalizar = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[¿?¡!.,;:"'()]/g, "").replace(/\s+/g, " ").trim()
  .replace(/^(el|la|los|las|un|una|unos|unas) /, "");
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const CLAVE_GUARDADO = "elefante_grial_v1";
const guardar = () => { try { localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(estado)); } catch (e) {} };
const cargar = () => { try { return JSON.parse(localStorage.getItem(CLAVE_GUARDADO)); } catch (e) { return null; } };
const borrarGuardado = () => { try { localStorage.removeItem(CLAVE_GUARDADO); } catch (e) {} };

/* ---------- Clases de personaje ---------- */
const CLASES = [
  { id: "caballero", icono: "🛡️", nombre: "Caballero", desc: "Resistente en la batalla. 6 vidas y 2 consejos de Merlín.", vidas: 6, pistas: 2 },
  { id: "aprendiz", icono: "🔮", nombre: "Aprendiz de Merlín", desc: "Sabio pero frágil. 4 vidas y 4 consejos de Merlín.", vidas: 4, pistas: 4 },
  { id: "bardo", icono: "🪕", nombre: "Bardo errante", desc: "Equilibrado y astuto. 5 vidas y 3 consejos de Merlín.", vidas: 5, pistas: 3 },
];

/* =====================================================================
   BANCO DE RETOS
   tipo: "opciones" | "texto" | "piedra" | "caliz"
   ===================================================================== */

// Sala 1 — La Torre de Merlín: matemáticas y lógica numérica
const RETOS_TORRE = [
  { tipo: "texto", cat: "Números", enunciado: "Sobre la puerta de la torre brillan estas cifras. ¿Qué número completa la serie?<span class='grande-txt'>2 · 6 · 12 · 20 · 30 · ?</span>", respuestas: ["42"], pista: "Fíjate en las diferencias entre números: 4, 6, 8, 10…", explica: "Cada término es n·(n+1): 6·7 = 42." },
  { tipo: "texto", cat: "Números", enunciado: "Las runas del umbral siguen la secuencia favorita de los sabios. ¿Qué número falta?<span class='grande-txt'>1 · 1 · 2 · 3 · 5 · 8 · 13 · ?</span>", respuestas: ["21"], pista: "Cada número es la suma de los dos anteriores.", explica: "Es la sucesión de Fibonacci: 8 + 13 = 21." },
  { tipo: "texto", cat: "Lógica", enunciado: "En el caldero de Merlín las burbujas se duplican cada minuto. A los 60 minutos el caldero está lleno. ¿En qué minuto estaba lleno hasta la mitad?", respuestas: ["59", "minuto 59", "en el 59"], pista: "Si se duplica cada minuto… ¿qué pasó justo un minuto antes de llenarse?", explica: "Un minuto antes de llenarse, la mitad: minuto 59." },
  { tipo: "texto", cat: "Lógica", enunciado: "Si 5 magos tardan 5 minutos en lanzar 5 hechizos, ¿cuántos minutos tardan 100 magos en lanzar 100 hechizos?", respuestas: ["5", "cinco", "5 minutos"], pista: "¿Cuánto tarda un solo mago en lanzar un hechizo?", explica: "Cada mago tarda 5 minutos por hechizo; 100 magos lanzan 100 hechizos a la vez en 5 minutos." },
  { tipo: "opciones", cat: "Cálculo", enunciado: "Un búho y su pluma mágica cuestan juntos 1,10 monedas de oro. El búho cuesta 1 moneda más que la pluma. ¿Cuánto cuesta la pluma?", opciones: ["0,10 monedas", "0,05 monedas", "0,01 monedas", "0,15 monedas"], correcta: 1, pista: "Si la pluma cuesta x, el búho cuesta x + 1. Plantea la ecuación.", explica: "x + (x + 1) = 1,10 → 2x = 0,10 → x = 0,05." },
  { tipo: "texto", cat: "Números", enunciado: "Las escaleras de la torre se multiplican al subir. ¿Qué número viene después?<span class='grande-txt'>3 · 9 · 27 · 81 · ?</span>", respuestas: ["243"], pista: "Cada escalón multiplica al anterior por el mismo número.", explica: "Potencias de 3: 81 · 3 = 243." },
  { tipo: "texto", cat: "Cálculo", enunciado: "En la biblioteca de la torre hay libros de hechizos en 3 estantes. El segundo tiene el doble que el primero y el tercero el triple que el primero. En total hay 72 libros. ¿Cuántos libros hay en el primer estante?", respuestas: ["12", "doce"], pista: "Llama x al primer estante: x + 2x + 3x = 72.", explica: "6x = 72 → x = 12." },
];

// Sala 2 — El Bosque de Brocelianda: adivinanzas
const RETOS_BOSQUE = [
  { tipo: "texto", cat: "Adivinanza", enunciado: "Susurra el hada del bosque:<br><em>«Cuanto más me quitas, más grande me hago.»</em><br>¿Qué soy?", respuestas: ["agujero", "hoyo", "pozo", "un agujero", "un hoyo"], pista: "Piensa en cavar la tierra.", explica: "Un agujero: cuanta más tierra le quitas, más grande es." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Grita un cuervo desde la rama:<br><em>«Tengo ciudades pero no casas, bosques pero no árboles, ríos pero no agua.»</em><br>¿Qué soy?", respuestas: ["mapa", "un mapa"], pista: "Todo viajero lo lleva enrollado en su alforja.", explica: "Un mapa." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Canta un ruiseñor encantado:<br><em>«Si me nombras, desaparezco.»</em><br>¿Qué soy?", respuestas: ["silencio", "el silencio"], pista: "En cuanto dices su nombre, ya no existe.", explica: "El silencio." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Murmura un viejo roble:<br><em>«Vuelo sin alas, lloro sin ojos.»</em><br>¿Qué soy?", respuestas: ["nube", "una nube", "las nubes"], pista: "Mira hacia el cielo antes de una tormenta.", explica: "Una nube." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Ríe un duende escondido:<br><em>«Cuanto más seca, más mojada estoy.»</em><br>¿Qué soy?", respuestas: ["toalla", "una toalla"], pista: "La usas después del baño.", explica: "Una toalla: cuanto más seca, más agua absorbe." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Recita la Dama del Lago:<br><em>«Blanca por dentro, verde por fuera; si quieres que te lo diga, espera.»</em><br>¿Qué fruta soy?", respuestas: ["pera", "la pera", "una pera"], pista: "La respuesta está escondida en la propia adivinanza.", explica: "«Es-pera»: la pera." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Silba el viento entre los árboles:<br><em>«Tengo agujas y no sé coser, tengo números y no sé leer.»</em><br>¿Qué soy?", respuestas: ["reloj", "un reloj", "el reloj"], pista: "Marca las horas sin descansar.", explica: "Un reloj." },
  { tipo: "texto", cat: "Adivinanza", enunciado: "Croa una rana sobre una piedra:<br><em>«Cuanto más grande soy, menos se ve.»</em><br>¿Qué soy?", respuestas: ["oscuridad", "la oscuridad", "tiniebla", "tinieblas", "la noche", "noche"], pista: "Llega cuando se apagan las antorchas.", explica: "La oscuridad." },
];

// Sala 4 — La Mesa Redonda: cultura general y leyenda artúrica
const RETOS_MESA = [
  { tipo: "opciones", cat: "Leyenda", enunciado: "Sir Kay te pone a prueba: ¿por qué la mesa de Arturo era redonda?", opciones: ["Para que ningún caballero se sentara por encima de otro", "Porque así cabían más platos", "Porque Merlín odiaba las esquinas", "Para imitar la forma del Grial"], correcta: 0, pista: "Piensa en la igualdad entre los caballeros.", explica: "Una mesa sin cabecera hacía a todos los caballeros iguales en honor." },
  { tipo: "opciones", cat: "Leyenda", enunciado: "Sir Bedivere pregunta: ¿qué caballero, por su pureza, alcanza el Grial en el relato de Thomas Malory?", opciones: ["Lancelot", "Galahad", "Gawain", "Kay"], correcta: 1, pista: "Es hijo de Lancelot.", explica: "Sir Galahad, el caballero más puro, logra ver el Grial." },
  { tipo: "opciones", cat: "Leyenda", enunciado: "Sir Gawain quiere saber: ¿cómo se llamaba el padre del rey Arturo?", opciones: ["Uther Pendragon", "Vortigern", "Lot de Orkney", "Ector"], correcta: 0, pista: "Su apellido significa «cabeza de dragón».", explica: "Uther Pendragon. Ector fue el padre adoptivo que lo crió." },
  { tipo: "opciones", cat: "Leyenda", enunciado: "Sir Percival pregunta: ¿quién era la reina, esposa de Arturo?", opciones: ["Morgana", "Isolda", "Ginebra", "Viviana"], correcta: 2, pista: "Su nombre también es el de una ciudad suiza.", explica: "La reina Ginebra (Guinevere)." },
  { tipo: "opciones", cat: "Leyenda", enunciado: "Sir Lancelot te desafía: ¿quién escribió <em>Le Morte d'Arthur</em> (1485), la gran recopilación de la leyenda?", opciones: ["Chrétien de Troyes", "Geoffrey de Monmouth", "Thomas Malory", "Alfred Tennyson"], correcta: 2, pista: "Un caballero inglés que la escribió, según se cree, en prisión.", explica: "Sir Thomas Malory." },
  { tipo: "texto", cat: "Leyenda", enunciado: "Sir Tristán pregunta: ¿cómo se llamaba el castillo donde Arturo tenía su corte?", respuestas: ["camelot"], pista: "Empieza por C y tiene siete letras.", explica: "Camelot." },
  { tipo: "opciones", cat: "Ciencia", enunciado: "Sir Gareth, aficionado a los astros: ¿cuál es el planeta más grande del sistema solar?", opciones: ["Saturno", "Júpiter", "Neptuno", "La Tierra"], correcta: 1, pista: "Lleva el nombre del rey de los dioses romanos.", explica: "Júpiter." },
  { tipo: "opciones", cat: "Ciencia", enunciado: "Sir Bors, el alquimista de la mesa: ¿qué elemento químico tiene el símbolo Au?", opciones: ["Plata", "Aluminio", "Oro", "Argón"], correcta: 2, pista: "Viene del latín <em>aurum</em>.", explica: "El oro (aurum)." },
  { tipo: "opciones", cat: "Historia", enunciado: "Sir Lamorak, historiador: ¿en qué siglos sitúa la tradición al Arturo «histórico», defensor de Britania frente a los sajones?", opciones: ["Siglos I–II", "Siglos V–VI", "Siglos XI–XII", "Siglos XIV–XV"], correcta: 1, pista: "Justo después de que Roma abandonara Britania.", explica: "Siglos V–VI, tras la retirada romana de Britania." },
  { tipo: "texto", cat: "Matemáticas", enunciado: "Sir Pellinore dibuja con tiza: ¿cuántos grados suman los ángulos interiores de un triángulo?", respuestas: ["180", "180 grados", "180º", "180°"], pista: "Media vuelta completa.", explica: "180 grados." },
];

// Sala 5 — El Puente del Guardián: lógica
const RETOS_PUENTE = [
  { tipo: "opciones", cat: "Lógica", enunciado: "Ante ti hay dos caminos y dos guardianes. Uno siempre dice la verdad y el otro siempre miente, pero no sabes cuál es cuál. Solo puedes hacer <b>una</b> pregunta a <b>uno</b> de ellos. ¿Qué haces?", opciones: ["Preguntar a cualquiera «¿Qué camino me diría el otro guardián que es el seguro?» y tomar el contrario", "Preguntar «¿Eres el que miente?» y seguir su camino", "Preguntar a uno qué camino es seguro y tomarlo", "Preguntar «¿Cuánto es 2 + 2?» para descubrir quién miente"], correcta: 0, pista: "Haz que la verdad pase por la mentira exactamente una vez.", explica: "Sea a quien sea, la respuesta combina una verdad y una mentira: siempre señala el camino peligroso. Tomas el otro." },
  { tipo: "opciones", cat: "Lógica", enunciado: "Dos guardianes, A y B. Cada uno siempre dice la verdad o siempre miente.<br>A dice: <em>«B es un mentiroso.»</em><br>B dice: <em>«A y yo somos del mismo tipo.»</em><br>¿Qué es cada uno?", opciones: ["A veraz, B mentiroso", "A mentiroso, B veraz", "Ambos veraces", "Ambos mentirosos"], correcta: 0, pista: "Supón que A miente y busca la contradicción.", explica: "Si A mintiera, B sería veraz y afirmaría que ambos son del mismo tipo (ambos veraces): contradicción. Así que A es veraz y B miente." },
  { tipo: "opciones", cat: "Lógica", enunciado: "Tres puertas, solo una lleva al puente. Exactamente <b>una</b> inscripción es verdadera.<br>Puerta 1: <em>«El camino está aquí.»</em><br>Puerta 2: <em>«El camino no está aquí.»</em><br>Puerta 3: <em>«El camino no está tras la puerta 1.»</em><br>¿Qué puerta eliges?", opciones: ["Puerta 1", "Puerta 2", "Puerta 3", "No se puede saber"], correcta: 1, pista: "Prueba cada puerta y cuenta cuántas inscripciones serían verdaderas.", explica: "Solo con el camino en la puerta 2 hay exactamente una inscripción verdadera (la 3)." },
  { tipo: "opciones", cat: "Lógica", enunciado: "Un escudero debe cruzar el río en una barca con un lobo, una oveja y un repollo. Solo cabe él y una cosa más. No puede dejar solos al lobo con la oveja ni a la oveja con el repollo. ¿Cuántos cruces (viajes de una orilla a otra) necesita como mínimo?", opciones: ["5", "7", "9", "11"], correcta: 1, pista: "El truco es llevar la oveja de vuelta en algún momento.", explica: "Oveja (ida), vuelve solo, lobo (ida), oveja (vuelta), repollo (ida), vuelve solo, oveja (ida): 7 cruces." },
  { tipo: "opciones", cat: "Lógica", enunciado: "Todos los dragones escupen fuego. Algunos seres que escupen fuego vuelan. ¿Se deduce que algunos dragones vuelan?", opciones: ["Sí, necesariamente", "No, no se deduce", "Sí, todos los dragones vuelan", "Solo si son dragones rojos"], correcta: 1, pista: "Los que vuelan podrían ser seres que escupen fuego pero no son dragones.", explica: "No se deduce: los seres voladores que escupen fuego podrían no ser dragones." },
  { tipo: "texto", cat: "Lógica", enunciado: "El guardián sonríe: <em>«El padre de Galahad tiene cinco hijos: Uno, Dos, Tres y Cuatro. ¿Cómo se llama el quinto?»</em>", respuestas: ["galahad"], pista: "Vuelve a leer la primera parte de la frase.", explica: "Galahad: es el hijo del que habla el acertijo." },
];

// Sala 6 — El Castillo de Morgana: cifrados (generados al azar)
const PALABRAS = ["ESPADA", "CORONA", "DRAGON", "ESCUDO", "HECHIZO", "CASTILLO", "CALIZ", "MERLIN", "LANZA", "TORRE", "REINO", "VALOR", "MAGIA", "LEYENDA", "CABALLO"];
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function retoCesar() {
  const p = PALABRAS[rnd(0, PALABRAS.length - 1)];
  const k = rnd(1, 4);
  const cifrada = p.split("").map((c) => ABC[(ABC.indexOf(c) + k) % 26]).join("");
  return { tipo: "texto", cat: "Cifrado", enunciado: `En el espejo de Morgana aparece una palabra cifrada. Cada letra fue desplazada unos pasos hacia adelante en el alfabeto (sin la Ñ).<span class='grande-txt'>${cifrada}</span>¿Cuál es la palabra original?`, respuestas: [p], pista: `Morgana desplazó cada letra ${k} ${k === 1 ? "posición" : "posiciones"}. Retrocede ${k}.`, explica: `Desplazamiento de ${k}: ${cifrada} → ${p}.` };
}
function retoAnagrama() {
  const p = PALABRAS[rnd(0, PALABRAS.length - 1)];
  let mezcla = p;
  while (mezcla === p) mezcla = barajar(p.split("")).join("");
  return { tipo: "texto", cat: "Anagrama", enunciado: `Morgana ha revuelto las letras de una palabra para cerrar la puerta. Ordénalas:<span class='grande-txt'>${mezcla.split("").join(" ")}</span>`, respuestas: [p], pista: `La palabra empieza por «${p[0]}» y termina por «${p[p.length - 1]}».`, explica: `${mezcla} → ${p}.` };
}
function retoNumerico() {
  const p = PALABRAS[rnd(0, PALABRAS.length - 1)];
  const nums = p.split("").map((c) => ABC.indexOf(c) + 1).join(" · ");
  return { tipo: "texto", cat: "Código", enunciado: `En el libro de Morgana cada letra se convirtió en su posición en el alfabeto (A = 1, B = 2, … Z = 26, sin la Ñ):<span class='grande-txt'>${nums}</span>¿Qué palabra está escrita?`, respuestas: [p], pista: `La primera letra es «${p[0]}» y la última «${p[p.length - 1]}».`, explica: `${nums} → ${p}.` };
}

/* ---------- Sala 3: La espada en la piedra (generador con solución única) ---------- */
const RUNAS = ["Runa del Sol", "Runa de la Luna", "Runa del Dragón"];
const esPrimo = (n) => n === 2 || n === 3 || n === 5 || n === 7;

function generarPiedra() {
  // Todas las combinaciones posibles (1–9 en cada runa)
  const todas = [];
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) for (let c = 1; c <= 9; c++) todas.push([a, b, c]);

  for (let intento = 0; intento < 200; intento++) {
    const s = [rnd(1, 9), rnd(1, 9), rnd(1, 9)];
    const R = RUNAS;
    const cand = [];
    const suma = s[0] + s[1] + s[2];
    cand.push({ t: `La suma de las tres runas es ${suma}.`, f: (x) => x[0] + x[1] + x[2] === suma, peso: 3 });
    const prod = s[0] * s[1] * s[2];
    cand.push({ t: `El producto de las tres runas es ${prod}.`, f: (x) => x[0] * x[1] * x[2] === prod, peso: 2 });
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (i === j) continue;
        if (s[i] === 2 * s[j]) cand.push({ t: `La ${R[i]} vale el doble que la ${R[j]}.`, f: (x) => x[i] === 2 * x[j], peso: 2 });
        if (s[i] > s[j] && i < j) cand.push({ t: `La ${R[i]} es mayor que la ${R[j]}.`, f: (x) => x[i] > x[j], peso: 1 });
        if (s[i] < s[j] && i < j) cand.push({ t: `La ${R[i]} es menor que la ${R[j]}.`, f: (x) => x[i] < x[j], peso: 1 });
        if (s[i] - s[j] >= 2 && i < j) { const d = s[i] - s[j]; cand.push({ t: `La ${R[i]} supera a la ${R[j]} en ${d}.`, f: (x) => x[i] - x[j] === d, peso: 2 }); }
        if (s[j] - s[i] >= 2 && i < j) { const d = s[j] - s[i]; cand.push({ t: `La ${R[j]} supera a la ${R[i]} en ${d}.`, f: (x) => x[j] - x[i] === d, peso: 2 }); }
      }
      cand.push(s[i] % 2 === 0
        ? { t: `La ${R[i]} es un número par.`, f: (x) => x[i] % 2 === 0, peso: 1 }
        : { t: `La ${R[i]} es un número impar.`, f: (x) => x[i] % 2 === 1, peso: 1 });
      if (esPrimo(s[i])) cand.push({ t: `La ${R[i]} es un número primo.`, f: (x) => esPrimo(x[i]), peso: 1 });
      if ([1, 4, 9].includes(s[i])) cand.push({ t: `La ${R[i]} es un cuadrado perfecto.`, f: (x) => [1, 4, 9].includes(x[i]), peso: 1 });
    }
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      const sp = s[i] + s[j];
      cand.push({ t: `La ${R[i]} y la ${R[j]} suman ${sp}.`, f: (x) => x[i] + x[j] === sp, peso: 2 });
      if (s[i] === s[j]) cand.push({ t: `La ${R[i]} y la ${R[j]} tienen el mismo valor.`, f: (x) => x[i] === x[j], peso: 2 });
    }

    // Empezamos por la suma y añadimos pistas hasta que la solución sea única
    let elegidas = [cand[0]];
    let resto = barajar(cand.slice(1));
    const compatibles = (lista) => todas.filter((x) => lista.every((c) => c.f(x)));
    while (compatibles(elegidas).length > 1 && resto.length) elegidas.push(resto.shift());
    if (compatibles(elegidas).length !== 1) continue;
    // Quitamos pistas redundantes (menos la suma)
    for (let k = elegidas.length - 1; k >= 1; k--) {
      const sin = elegidas.filter((_, idx) => idx !== k);
      if (compatibles(sin).length === 1) elegidas = sin;
    }
    if (elegidas.length < 3 || elegidas.length > 5) continue;
    return {
      tipo: "piedra", cat: "Excalibur",
      pistasRunas: [elegidas[0].t, ...barajar(elegidas.slice(1)).map((c) => c.t)],
      solucion: s,
      pista: `Merlín te susurra: «La ${RUNAS[0]} vale ${s[0]}».`,
      explica: `La combinación era ${s.join(" · ")}.`,
    };
  }
  // Respaldo determinista
  return { tipo: "piedra", cat: "Excalibur", pistasRunas: ["La suma de las tres runas es 15.", "La Runa del Sol vale el doble que la Runa del Dragón.", "La Runa de la Luna es un número primo.", "La Runa del Sol es mayor que la Runa de la Luna.", "La Runa de la Luna y la Runa del Dragón suman 7."], solucion: [8, 4, 3], pista: "Merlín te susurra: «La Runa del Sol vale 8».", explica: "La combinación era 8 · 4 · 3." };
}

/* ---------- Sala 7: los tres cálices ---------- */
const CALICES = ["oro", "plata", "madera"];
const VARIANTES_CALIZ = [
  { regla: "Exactamente <b>una</b> de las inscripciones dice la verdad.", verdaderas: 1,
    textos: ["«El Grial no está en este cáliz.»", "«El Grial está en el cáliz de oro.»", "«El Grial no está en el cáliz de plata.»"],
    f: [(g) => g !== 0, (g) => g === 0, (g) => g !== 1] },
  { regla: "<b>Todas</b> las inscripciones mienten.", verdaderas: 0,
    textos: ["«El Grial está en el cáliz de plata.»", "«El Grial está en este cáliz.»", "«El Grial no está en este cáliz.»"],
    f: [(g) => g === 1, (g) => g === 1, (g) => g !== 2] },
  { regla: "Exactamente <b>dos</b> de las inscripciones dicen la verdad.", verdaderas: 2,
    textos: ["«El Grial está en este cáliz.»", "«El Grial está en este cáliz.»", "«El Grial no está en el cáliz de plata.»"],
    f: [(g) => g === 0, (g) => g === 1, (g) => g !== 1] },
];
function solucionCaliz(v) {
  return [0, 1, 2].filter((g) => v.f.filter((fn) => fn(g)).length === v.verdaderas);
}
function retoCaliz() {
  const idx = rnd(0, VARIANTES_CALIZ.length - 1);
  const v = VARIANTES_CALIZ[idx];
  const sol = solucionCaliz(v);
  return { tipo: "caliz", cat: "El Grial", variante: idx, correcta: sol[0], regla: v.regla, textos: v.textos,
    pista: "Supón que el Grial está en cada cáliz, uno por uno, y cuenta cuántas inscripciones serían verdaderas.",
    explica: `El verdadero Grial estaba en el cáliz de ${CALICES[sol[0]]}.` };
}

/* =====================================================================
   SALAS
   ===================================================================== */
const SALAS = [
  {
    id: "torre", nombre: "La Torre de Merlín", corto: "Torre",
    intro: [
      "La noche cae sobre Britania. En lo alto de una colina se alza la torre de Merlín, iluminada por una sola ventana. El viejo mago te espera desde hace siglos… o desde mañana: él vive el tiempo al revés.",
      "«Antes de confiarte la búsqueda, demuestra que tu mente es tan afilada como una espada», dice, y la puerta se cubre de números que brillan.",
    ],
    generar: () => elegir(RETOS_TORRE, 2),
    premio: { icono: "📜", nombre: "Pergamino de Merlín", desc: "Un mapa que solo se lee a la luz de la luna. Te guiará hasta el bosque de Brocelianda." },
    escena: () => escenaTorre(),
  },
  {
    id: "bosque", nombre: "El Bosque de Brocelianda", corto: "Bosque",
    intro: [
      "Entre la niebla, los árboles del bosque encantado parecen moverse. Luciérnagas doradas dibujan palabras en el aire.",
      "Las criaturas del bosque no dejan pasar a nadie que no sepa escuchar. Cada una te propone una adivinanza.",
    ],
    generar: () => elegir(RETOS_BOSQUE, 2),
    premio: { icono: "🍃", nombre: "Hoja de roble encantada", desc: "Regalo de las hadas. Abre el camino hacia el patio donde aguarda la piedra." },
    escena: () => escenaBosque(),
  },
  {
    id: "piedra", nombre: "La Espada en la Piedra", corto: "Excalibur",
    intro: [
      "En el patio de una iglesia, sobre un yunque de hierro clavado en una piedra, descansa una espada. Las letras de oro dicen: <em>quien saque esta espada de la piedra será el rey legítimo de toda Britania</em>.",
      "Muchos señores lo intentaron y fracasaron. El joven Arturo se acerca… pero la piedra está sellada con tres runas. Ayúdalo a descubrir la combinación.",
    ],
    generar: () => [generarPiedra()],
    premio: { icono: "⚔️", nombre: "Excalibur", desc: "La espada de los reyes. Arturo te nombra su compañero y te invita a Camelot." },
    escena: () => escenaPiedraFondo(),
  },
  {
    id: "mesa", nombre: "La Mesa Redonda", corto: "Mesa",
    intro: [
      "En el gran salón de Camelot arden las antorchas. Alrededor de la mesa redonda, los caballeros de Arturo te observan con curiosidad.",
      "«Para sentarte entre nosotros debes responder a nuestras preguntas», dice el rey. Y cada caballero formula la suya.",
    ],
    generar: () => elegir(RETOS_MESA, 3),
    premio: { icono: "🛡️", nombre: "Escudo de la Mesa Redonda", desc: "Ya eres caballero de Camelot. Arturo te encomienda partir en busca del Grial." },
    escena: () => escenaMesa(),
  },
  {
    id: "puente", nombre: "El Puente del Guardián", corto: "Puente",
    intro: [
      "Un abismo sin fondo separa Camelot de las tierras salvajes. Sobre él cuelga un puente de cuerdas, custodiado por guardianes encapuchados.",
      "«Solo cruza quien razona sin tropezar», anuncian. Un paso en falso, y el viento te devolverá al principio.",
    ],
    generar: () => elegir(RETOS_PUENTE, 2),
    premio: { icono: "🗝️", nombre: "Llave de hierro negro", desc: "Abre las puertas del castillo de Morgana, la hechicera." },
    escena: () => escenaPuente(),
  },
  {
    id: "morgana", nombre: "El Castillo de Morgana", corto: "Morgana",
    intro: [
      "Una luz verde brota de las ventanas del castillo de Morgana. La hechicera, hermanastra de Arturo, ha escondido el camino a la capilla con hechizos de palabras.",
      "Las puertas solo se abren si descifras sus mensajes ocultos.",
    ],
    generar: () => [retoCesar(), retoAnagrama(), retoNumerico()].sort(() => Math.random() - .5).slice(0, 2),
    premio: { icono: "🪞", nombre: "Espejo de Morgana", desc: "Refleja la verdad. Con él podrás distinguir el verdadero Grial." },
    escena: () => escenaMorgana(),
  },
  {
    id: "capilla", nombre: "La Capilla del Grial", corto: "Grial",
    intro: [
      "Al final del camino, una capilla en ruinas brilla con una luz que no viene de ninguna antorcha. Sobre el altar hay tres cálices: uno de oro, uno de plata y uno de humilde madera.",
      "Solo uno es el Santo Grial. Los otros dos convertirán en polvo a quien los toque con mano equivocada.",
    ],
    generar: () => [retoCaliz()],
    premio: { icono: "🏆", nombre: "El Santo Grial", desc: "Has completado la búsqueda." },
    escena: () => escenaCapilla(),
  },
];

/* =====================================================================
   ESTADO
   ===================================================================== */
let estado = null;
let claseElegida = null;

function nuevoEstado(nombre, clase) {
  return {
    nombre, clase: clase.id, vidas: clase.vidas, maxVidas: clase.vidas, pistas: clase.pistas,
    sala: 0, reto: 0, fase: "intro", retos: null, inventario: [],
    inicio: Date.now(), errores: 0, pistasUsadas: 0, pistaVista: false, terminado: false,
  };
}

/* =====================================================================
   PANTALLAS
   ===================================================================== */
function mostrar(id) {
  document.querySelectorAll(".pantalla").forEach((p) => p.classList.remove("activa"));
  $(id).classList.add("activa");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function iniciarPantallaInicio() {
  const cont = $("#clases");
  cont.innerHTML = CLASES.map((c) => `<button class="clase" data-id="${c.id}"><span class="icono">${c.icono}</span><b>${c.nombre}</b><small>${c.desc}</small></button>`).join("");
  cont.querySelectorAll(".clase").forEach((b) => b.addEventListener("click", () => {
    cont.querySelectorAll(".clase").forEach((x) => x.classList.remove("elegida"));
    b.classList.add("elegida");
    claseElegida = CLASES.find((c) => c.id === b.dataset.id);
    validarInicio();
  }));
  $("#nombre").addEventListener("input", validarInicio);
  $("#nombre").addEventListener("keydown", (e) => { if (e.key === "Enter" && !$("#btn-empezar").disabled) empezar(); });
  $("#btn-empezar").addEventListener("click", empezar);

  const previo = cargar();
  if (previo && !previo.terminado && previo.vidas > 0) {
    $("#bloque-continuar").classList.remove("oculto");
    $("#btn-continuar").textContent = `Continuar como ${previo.nombre} (sala ${previo.sala + 1} de 7)`;
    $("#btn-continuar").addEventListener("click", () => { estado = previo; entrarJuego(); });
  }
}
function validarInicio() {
  $("#btn-empezar").disabled = !($("#nombre").value.trim() && claseElegida);
}
function empezar() {
  estado = nuevoEstado($("#nombre").value.trim(), claseElegida);
  guardar();
  entrarJuego();
}
function entrarJuego() {
  $("#hud").classList.remove("oculto");
  $("#camino").classList.remove("oculto");
  actualizarHUD();
  mostrarSala();
}

/* ---------- HUD ---------- */
function actualizarHUD(perdioVida = false) {
  const clase = CLASES.find((c) => c.id === estado.clase);
  $("#hud-heroe").innerHTML = `${clase.icono} ${escapar(estado.nombre)}<small>${clase.nombre}</small>`;
  let h = "";
  for (let i = 0; i < estado.maxVidas; i++) {
    const viva = i < estado.vidas;
    const pierde = perdioVida && i === estado.vidas;
    h += `<span class="corazon ${viva ? "" : "vacio"} ${pierde ? "pierde" : ""}">❤️</span>`;
  }
  $("#hud-vidas").innerHTML = h;
  $("#hud-pistas").innerHTML = `🔮 <span>${estado.pistas}</span>`;
  let inv = "";
  for (let i = 0; i < SALAS.length; i++) {
    const it = estado.inventario[i];
    inv += it
      ? `<span class="item-inv ${it.nuevo ? "nuevo" : ""}" title="${escapar(it.nombre)}">${it.icono}</span>`
      : `<span class="item-inv vacio" title="?">·</span>`;
  }
  $("#hud-inventario").innerHTML = inv;
  estado.inventario.forEach((it) => { if (it) it.nuevo = false; });

  $("#camino").innerHTML = SALAS.map((s, i) => {
    const cls = i < estado.sala ? "hecho" : i === estado.sala ? "actual" : "";
    return `<div class="paso ${cls}"><span class="gema">${i < estado.sala ? "✓" : i + 1}</span>${s.corto}</div>`;
  }).join("");
}

/* ---------- Sala ---------- */
function mostrarSala() {
  const sala = SALAS[estado.sala];
  mostrar("#pantalla-sala");
  $("#escena").innerHTML = sala.escena();
  if (estado.fase === "intro") {
    $("#panel-sala").innerHTML = `
      <div class="sala-titulo"><span class="num">Sala ${estado.sala + 1} de ${SALAS.length}</span><h2>${sala.nombre}</h2></div>
      <div class="narracion">${sala.intro.map((p) => `<p>${p}</p>`).join("")}</div>
      <div class="centrado"><button class="btn btn-oro" id="btn-entrar">Aceptar el desafío</button></div>`;
    $("#btn-entrar").addEventListener("click", () => {
      estado.retos = sala.generar();
      estado.reto = 0;
      estado.fase = "retos";
      estado.pistaVista = false;
      guardar();
      mostrarReto();
    });
  } else {
    if (!estado.retos) estado.retos = sala.generar();
    mostrarReto();
  }
}

function cabeceraReto(r) {
  const total = estado.retos.length;
  return `<div class="sala-titulo"><span class="num">Sala ${estado.sala + 1} · ${SALAS[estado.sala].nombre}</span></div>
    <div class="reto-cabecera"><span class="tipo-reto">${r.cat}</span><span class="contador-reto">Reto ${estado.reto + 1} de ${total}</span></div>`;
}
function pieReto() {
  return `<div id="mensaje" class="mensaje"></div>
    <div class="acciones-reto">
      <button class="btn btn-sec" id="btn-pista" ${estado.pistas <= 0 ? "disabled" : ""}>🔮 Pedir consejo a Merlín</button>
      <span id="hueco-continuar"></span>
    </div>`;
}

function mostrarReto() {
  const r = estado.retos[estado.reto];
  const panel = $("#panel-sala");
  if (r.tipo === "opciones") renderOpciones(panel, r);
  else if (r.tipo === "texto") renderTexto(panel, r);
  else if (r.tipo === "piedra") renderPiedra(panel, r);
  else if (r.tipo === "caliz") renderCaliz(panel, r);
  $("#btn-pista").addEventListener("click", () => usarPista(r));
  if (estado.pistaVista) mensaje("pista", `🔮 ${r.pista}`);
}

function mensaje(tipo, html) {
  const m = $("#mensaje");
  m.className = `mensaje ${tipo} visible`;
  m.innerHTML = html;
}

function usarPista(r) {
  if (estado.pistas <= 0 || estado.pistaVista) { if (estado.pistaVista) mensaje("pista", `🔮 ${r.pista}`); return; }
  estado.pistas--;
  estado.pistasUsadas++;
  estado.pistaVista = true;
  guardar();
  actualizarHUD();
  mensaje("pista", `🔮 ${r.pista}`);
  $("#btn-pista").disabled = true;
}

function fallo(textoError, elemento) {
  estado.vidas--;
  estado.errores++;
  guardar();
  actualizarHUD(true);
  const panel = elemento || $("#panel-sala");
  panel.classList.remove("temblor"); void panel.offsetWidth; panel.classList.add("temblor");
  if (estado.vidas <= 0) { setTimeout(derrota, 900); mensaje("error", textoError); return false; }
  mensaje("error", `${textoError} Pierdes una vida.`);
  return true;
}

function acierto(r) {
  mensaje("exito", `✨ ¡Correcto! ${r.explica || ""}`);
  const ultimo = estado.reto >= estado.retos.length - 1;
  $("#hueco-continuar").innerHTML = `<button class="btn btn-oro" id="btn-seguir">${ultimo ? "Abrir la puerta" : "Siguiente reto"} →</button>`;
  $("#btn-pista").disabled = true;
  $("#btn-seguir").addEventListener("click", () => {
    estado.pistaVista = false;
    if (ultimo) completarSala();
    else { estado.reto++; guardar(); mostrarReto(); }
  });
  $("#btn-seguir").focus();
}

/* ---------- Tipos de reto ---------- */
function renderOpciones(panel, r) {
  const orden = barajar(r.opciones.map((_, i) => i));
  panel.innerHTML = `${cabeceraReto(r)}<p class="enunciado">${r.enunciado}</p>
    <div class="opciones">${orden.map((i) => `<button class="opcion" data-i="${i}">${r.opciones[i]}</button>`).join("")}</div>${pieReto()}`;
  panel.querySelectorAll(".opcion").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.i);
    if (i === r.correcta) {
      b.classList.add("bien");
      panel.querySelectorAll(".opcion").forEach((x) => (x.disabled = true));
      acierto(r);
    } else {
      b.classList.add("mal"); b.disabled = true;
      fallo("Esa no es la respuesta.");
    }
  }));
}

function renderTexto(panel, r) {
  panel.innerHTML = `${cabeceraReto(r)}<p class="enunciado">${r.enunciado}</p>
    <div class="fila-respuesta"><input type="text" id="resp" placeholder="Escribe tu respuesta…" autocomplete="off"><button class="btn btn-oro" id="btn-resp">Responder</button></div>${pieReto()}`;
  const input = $("#resp");
  const enviar = () => {
    const v = normalizar(input.value);
    if (!v) return;
    if (r.respuestas.some((x) => normalizar(x) === v)) {
      input.disabled = true; $("#btn-resp").disabled = true;
      acierto(r);
    } else {
      fallo(`«${escapar(input.value.trim())}» no abre la puerta.`);
      input.select();
    }
  };
  $("#btn-resp").addEventListener("click", enviar);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") enviar(); });
  setTimeout(() => input.focus(), 50);
}

function renderPiedra(panel, r) {
  if (!r.valores) r.valores = [5, 5, 5];
  panel.innerHTML = `${cabeceraReto(r)}
    <p class="enunciado">Cada runa de la piedra puede valer de <b>1 a 9</b>. Merlín ha dejado grabadas estas pistas. Gira las runas hasta la combinación correcta y ayuda a Arturo a sacar la espada.</p>
    <div class="piedra-zona">
      <div><ul class="pistas-runas">${r.pistasRunas.map((t) => `<li>${t}</li>`).join("")}</ul></div>
      <div>
        ${svgEspadaPiedra()}
        <div class="diales">${RUNAS.map((n, i) => `
          <div class="dial">
            <button data-d="${i}" data-s="1" aria-label="Subir ${n}">▲</button>
            <div class="valor" id="dial-${i}">${r.valores[i]}</div>
            <button data-d="${i}" data-s="-1" aria-label="Bajar ${n}">▼</button>
            <span class="nombre-runa">${n.replace("Runa ", "")}</span>
          </div>`).join("")}</div>
        <div class="centrado"><button class="btn btn-oro" id="btn-sacar">⚔️ Sacar la espada</button></div>
      </div>
    </div>${pieReto()}`;
  panel.querySelectorAll(".dial button").forEach((b) => b.addEventListener("click", () => {
    const d = Number(b.dataset.d);
    r.valores[d] = ((r.valores[d] - 1 + Number(b.dataset.s) + 9) % 9) + 1;
    $(`#dial-${d}`).textContent = r.valores[d];
  }));
  $("#btn-sacar").addEventListener("click", () => {
    const ok = r.valores.every((v, i) => v === r.solucion[i]);
    if (ok) {
      $("#btn-sacar").disabled = true;
      panel.querySelectorAll(".dial button").forEach((b) => (b.disabled = true));
      $("#halo-espada").classList.add("on");
      $("#espada-grupo").classList.add("sale");
      setTimeout(() => acierto({ explica: `Arturo tira con suavidad… ¡y la espada se desliza fuera de la piedra! ${r.explica}` }), 1800);
    } else {
      fallo("La espada no se mueve ni un milímetro.", $("#espada-svg"));
    }
  });
}

function renderCaliz(panel, r) {
  panel.innerHTML = `${cabeceraReto(r)}
    <p class="enunciado">Cada cáliz lleva una inscripción. Una voz resuena en la capilla: <em>${r.regla}</em><br>¿Cuál es el verdadero Santo Grial?</p>
    <div class="calices">${CALICES.map((c, i) => `
      <button class="caliz" data-i="${i}">${svgCaliz(c)}<b>Cáliz de ${c}</b><span class="inscripcion">${r.textos[i]}</span></button>`).join("")}</div>${pieReto()}`;
  panel.querySelectorAll(".caliz").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.i);
    if (i === r.correcta) {
      b.classList.add("ganador");
      panel.querySelectorAll(".caliz").forEach((x) => (x.disabled = x !== b));
      acierto(r);
    } else {
      b.disabled = true;
      fallo(`El cáliz de ${CALICES[i]} se convierte en polvo entre tus manos.`);
    }
  }));
}

/* ---------- Progreso ---------- */
function completarSala() {
  const sala = SALAS[estado.sala];
  estado.inventario[estado.sala] = { ...sala.premio, nuevo: true };
  if (estado.sala === SALAS.length - 1) {
    estado.terminado = true;
    estado.fin = Date.now();
    estado.sala = SALAS.length;
    guardar();
    actualizarHUD();
    victoria();
    return;
  }
  // Recompensa: una vida de regalo tras Excalibur
  let extra = "";
  if (sala.id === "piedra" && estado.vidas < estado.maxVidas) { estado.vidas++; extra = "<p><b>Arturo te cura las heridas: recuperas una vida ❤️</b></p>"; }
  if (sala.id === "mesa") { estado.pistas++; extra = "<p><b>Merlín te concede un consejo extra 🔮</b></p>"; }
  abrirModal(`<span class="gran-icono">${sala.premio.icono}</span>
    <h3>¡Has obtenido: ${sala.premio.nombre}!</h3>
    <p>${sala.premio.desc}</p>${extra}
    <button class="btn btn-oro" id="btn-modal">Continuar el viaje</button>`);
  estado.sala++;
  estado.fase = "intro";
  estado.retos = null;
  estado.reto = 0;
  guardar();
  actualizarHUD();
  $("#btn-modal").addEventListener("click", () => { cerrarModal(); mostrarSala(); });
}

function abrirModal(html) { $("#modal-caja").innerHTML = html; $("#modal").classList.remove("oculto"); }
function cerrarModal() { $("#modal").classList.add("oculto"); }

function formatoTiempo(ms) {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function victoria() {
  mostrar("#pantalla-final");
  $("#escena-final").innerHTML = escenaVictoria();
  const tiempo = (estado.fin || Date.now()) - estado.inicio;
  let rango;
  if (estado.errores === 0 && estado.pistasUsadas === 0) rango = "✦ Galahad, el Caballero Perfecto ✦";
  else if (estado.errores <= 2) rango = "Caballero de la Mesa Redonda";
  else if (estado.errores <= 4) rango = "Caballero andante";
  else rango = "Escudero valiente";
  $("#panel-final").innerHTML = `
    <div class="sala-titulo"><span class="num">Fin de la búsqueda</span><h2>¡${escapar(estado.nombre)} ha encontrado el Santo Grial!</h2></div>
    <div class="narracion"><p>La luz del cáliz llena la capilla y viaja hasta Camelot. Las cosechas vuelven a crecer, las heridas sanan y Arturo, con Excalibur en alto, proclama tu nombre ante toda la corte. Merlín sonríe: él ya sabía que lo lograrías… porque, para él, esto ocurrió hace mucho tiempo.</p></div>
    <p class="rango">${rango}</p>
    <div class="estadisticas">
      <div class="estadistica"><b>${formatoTiempo(tiempo)}</b><span>Tiempo</span></div>
      <div class="estadistica"><b>${estado.vidas}/${estado.maxVidas}</b><span>Vidas restantes</span></div>
      <div class="estadistica"><b>${estado.errores}</b><span>Errores</span></div>
      <div class="estadistica"><b>${estado.pistasUsadas}</b><span>Consejos usados</span></div>
    </div>
    <div class="centrado"><button class="btn btn-oro" id="btn-otra">Nueva aventura</button></div>
    <p class="nota">Los retos cambian en cada partida. ¿Podrás llegar a ser Galahad, sin errores ni consejos?</p>`;
  $("#btn-otra").addEventListener("click", reiniciar);
  borrarGuardado();
}

function derrota() {
  const sala = SALAS[estado.sala];
  borrarGuardado();
  abrirModal(`<span class="gran-icono">💀</span>
    <h3>Morgana te ha encerrado</h3>
    <p>Has caído en <b>${sala.nombre}</b>. Tu búsqueda termina aquí… por ahora. Merlín, que vive el tiempo al revés, puede devolverte al principio.</p>
    <button class="btn btn-oro" id="btn-modal">Volver a intentarlo</button>`);
  $("#btn-modal").addEventListener("click", () => { cerrarModal(); reiniciar(); });
}

function reiniciar() {
  estado = null;
  borrarGuardado();
  $("#hud").classList.add("oculto");
  $("#camino").classList.add("oculto");
  $("#bloque-continuar").classList.add("oculto");
  $("#nombre").value = "";
  claseElegida = null;
  document.querySelectorAll(".clase").forEach((x) => x.classList.remove("elegida"));
  validarInicio();
  mostrar("#pantalla-inicio");
}

/* =====================================================================
   ILUSTRACIONES SVG
   ===================================================================== */
function estrellas(n, w, h, semilla) {
  let s = semilla, out = "";
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) {
    const x = (r() * w).toFixed(0), y = (r() * h).toFixed(0), rad = (r() * 1.3 + .3).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`;
  }
  return out;
}
const VB = 'viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"';

function escenaTorre() {
  return `<svg ${VB}>
    <defs>
      <linearGradient id="cT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0b2a"/><stop offset="1" stop-color="#3b2470"/></linearGradient>
      <radialGradient id="lunaT"><stop offset="0" stop-color="#fffbe6"/><stop offset=".7" stop-color="#f3e3a0"/><stop offset="1" stop-color="#f3e3a0" stop-opacity="0"/></radialGradient>
      <radialGradient id="venT"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="800" height="300" fill="url(#cT)"/>${estrellas(90, 800, 200, 7)}
    <circle cx="640" cy="70" r="60" fill="url(#lunaT)" opacity=".5"/><circle cx="640" cy="70" r="34" fill="#fdf4cf"/>
    <path d="M0 250 Q200 190 400 225 T800 215 V300 H0Z" fill="#1a1238"/>
    <path d="M0 270 Q250 235 500 260 T800 250 V300 H0Z" fill="#0f0b22"/>
    <g fill="#120d26">
      <rect x="340" y="90" width="80" height="170"/>
      <polygon points="330,92 380,10 430,92"/>
      <rect x="325" y="88" width="110" height="12"/>
      <rect x="420" y="160" width="50" height="100"/><polygon points="414,162 445,120 476,162"/>
    </g>
    <circle cx="380" cy="140" r="30" fill="url(#venT)" class="rayo"/>
    <path d="M370 150 v-18 a10 10 0 0 1 20 0 v18z" fill="#ffd56b"/>
    <path d="M374 245 v-24 a6 6 0 0 1 12 0 v24z" fill="#3a2a15"/>
    <g fill="#ffd56b" opacity=".9"><text x="290" y="205" font-family="Cinzel" font-size="16" class="luciernaga">7</text><text x="455" y="110" font-family="Cinzel" font-size="14" class="luciernaga" style="animation-delay:1s">π</text><text x="300" y="120" font-family="Cinzel" font-size="13" class="luciernaga" style="animation-delay:2s">∞</text><text x="480" y="210" font-family="Cinzel" font-size="15" class="luciernaga" style="animation-delay:.5s">3</text></g>
    <path d="M560 100 q8 -6 16 0 q8 -6 16 0" stroke="#0b0820" stroke-width="2" fill="none"/>
  </svg>`;
}

function escenaBosque() {
  let arboles = "";
  const pos = [[40, 1.2], [130, .9], [210, 1.3], [560, 1.1], [650, 1.4], [740, 1], [300, .7], [480, .75]];
  pos.forEach(([x, e], i) => {
    const col = e < .8 ? "#1d3a2a" : "#0e2418";
    arboles += `<g transform="translate(${x},${300 - 40 * e}) scale(${e})" fill="${col}">
      <rect x="-8" y="-60" width="16" height="70"/>
      <polygon points="0,-210 -60,-90 60,-90"/><polygon points="0,-170 -70,-40 70,-40"/><polygon points="0,-120 -80,10 80,10"/></g>`;
  });
  let luces = "";
  for (let i = 0; i < 22; i++) luces += `<circle cx="${(i * 97) % 780 + 10}" cy="${(i * 53) % 170 + 90}" r="2.4" fill="#f9e27a" class="luciernaga" style="animation-delay:${(i % 7) * .45}s"/>`;
  return `<svg ${VB}>
    <defs><linearGradient id="cB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07131a"/><stop offset="1" stop-color="#1f4a3c"/></linearGradient>
    <radialGradient id="claro"><stop offset="0" stop-color="#bfe7c4" stop-opacity=".5"/><stop offset="1" stop-color="#bfe7c4" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="300" fill="url(#cB)"/>${estrellas(40, 800, 120, 3)}
    <ellipse cx="400" cy="230" rx="220" ry="80" fill="url(#claro)"/>
    ${arboles}
    <path d="M330 300 Q400 240 470 300Z" fill="#2c5a3d"/>
    <g class="niebla" opacity=".25" fill="#d9f0e6"><ellipse cx="200" cy="270" rx="200" ry="18"/><ellipse cx="600" cy="280" rx="220" ry="16"/></g>
    ${luces}
  </svg>`;
}

function escenaPiedraFondo() {
  return `<svg ${VB}>
    <defs><linearGradient id="cP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2250"/><stop offset=".7" stop-color="#7a5a8a"/><stop offset="1" stop-color="#e3a46b"/></linearGradient>
    <radialGradient id="haloP"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="300" fill="url(#cP)"/>${estrellas(40, 800, 110, 11)}
    <g fill="#2a1b2e"><rect x="80" y="120" width="110" height="140"/><polygon points="70,122 135,50 200,122"/><rect x="128" y="20" width="14" height="40"/><rect x="118" y="30" width="34" height="8"/></g>
    <path d="M0 260 Q400 225 800 260 V300 H0Z" fill="#2b2233"/>
    <circle cx="420" cy="170" r="90" fill="url(#haloP)"/>
    <path d="M360 262 Q355 220 380 205 L460 205 Q485 220 480 262Z" fill="#5d5868"/>
    <rect x="385" y="190" width="70" height="18" rx="3" fill="#3d3a44"/>
    <g transform="translate(420,0)">
      <rect x="-4" y="70" width="8" height="125" fill="#dfe6f0"/><polygon points="-4,195 4,195 0,205" fill="#dfe6f0"/>
      <rect x="-26" y="62" width="52" height="9" rx="3" fill="#c9962e"/>
      <rect x="-4" y="30" width="8" height="32" fill="#6b3c1e"/><circle cy="27" r="7" fill="#c9962e"/>
    </g>
  </svg>`;
}

function svgEspadaPiedra() {
  return `<svg id="espada-svg" viewBox="0 -80 300 340" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="haloE"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="hoja" x1="0" x2="1"><stop offset="0" stop-color="#9aa6b8"/><stop offset=".5" stop-color="#f4f8ff"/><stop offset="1" stop-color="#9aa6b8"/></linearGradient>
    <clipPath id="clipE"><rect x="0" y="-100" width="300" height="296"/></clipPath></defs>
    <circle id="halo-espada" cx="150" cy="110" r="110" fill="url(#haloE)"/>
    <g clip-path="url(#clipE)"><g id="espada-grupo">
      <rect x="144" y="80" width="12" height="150" fill="url(#hoja)"/>
      <rect x="149" y="82" width="2" height="140" fill="#7d889a"/>
      <rect x="112" y="70" width="76" height="12" rx="4" fill="#d4a23a" stroke="#8a6414"/>
      <rect x="143" y="30" width="14" height="40" rx="3" fill="#6b3c1e"/>
      <circle cx="150" cy="26" r="9" fill="#d4a23a" stroke="#8a6414"/><circle cx="150" cy="76" r="4" fill="#b3263a"/>
    </g></g>
    <rect x="105" y="180" width="90" height="22" rx="4" fill="#3b3843"/>
    <path d="M60 258 Q50 210 90 198 L210 198 Q250 210 240 258Z" fill="#6a6575"/>
    <path d="M80 240 q30 -10 60 0 M160 230 q25 -8 50 4" stroke="#55505f" stroke-width="3" fill="none"/>
    <text x="150" y="235" text-anchor="middle" font-family="Cinzel" font-size="14" fill="#f4d27a" letter-spacing="10">ᛋ ᛗ ᚦ</text>
  </svg>`;
}

function escenaMesa() {
  let sillas = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = 400 + Math.cos(a) * 230, y = 210 + Math.sin(a) * 62;
    sillas += `<rect x="${x - 12}" y="${y - 34}" width="24" height="34" rx="4" fill="#4a2c16" opacity="${Math.sin(a) < 0 ? .7 : 1}"/>`;
  }
  const banner = (x, c) => `<path d="M${x} 30 h50 v90 l-25 -16 l-25 16z" fill="${c}"/><circle cx="${x + 25}" cy="65" r="11" fill="#f4d27a" opacity=".8"/>`;
  return `<svg ${VB}>
    <defs><linearGradient id="cM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a170c"/><stop offset="1" stop-color="#5a3519"/></linearGradient>
    <radialGradient id="antM"><stop offset="0" stop-color="#ffb24a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb24a" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="300" fill="url(#cM)"/>
    <g stroke="#3a2010" stroke-width="2" opacity=".5">${[60, 120, 180].map((y) => `<line x1="0" y1="${y}" x2="800" y2="${y}"/>`).join("")}</g>
    ${banner(110, "#8e1f2a")}${banner(250, "#1f3d8e")}${banner(500, "#1f6b3a")}${banner(640, "#8e1f2a")}
    <circle cx="40" cy="110" r="60" fill="url(#antM)"/><circle cx="760" cy="110" r="60" fill="url(#antM)"/>
    <path d="M36 115 q4 -18 4 -22 q4 6 4 22z" fill="#ffd27a" class="llama"/><path d="M756 115 q4 -18 4 -22 q4 6 4 22z" fill="#ffd27a" class="llama"/>
    ${sillas}
    <ellipse cx="400" cy="215" rx="210" ry="55" fill="#7a4a22" stroke="#3a2010" stroke-width="4"/>
    <ellipse cx="400" cy="210" rx="200" ry="50" fill="#9a6230"/>
    <g stroke="#7a4a22" stroke-width="2">${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<line x1="400" y1="210" x2="${400 + Math.cos(a) * 200}" y2="${210 + Math.sin(a) * 50}"/>`; }).join("")}</g>
    <ellipse cx="400" cy="210" rx="34" ry="9" fill="#d4a23a"/>
  </svg>`;
}

function escenaPuente() {
  let tablas = "";
  for (let i = 0; i <= 20; i++) {
    const x = 170 + i * 23, y = 150 + Math.sin((i / 20) * Math.PI) * 38;
    tablas += `<rect x="${x}" y="${y}" width="16" height="7" fill="#6b4a2a" transform="rotate(${(10 - i) * -1.2} ${x} ${y})"/>`;
  }
  const guardia = (x) => `<g fill="#0b0818" transform="translate(${x},90)"><path d="M0 0 q20 -10 40 0 l8 80 h-56z"/><circle cx="20" cy="6" r="13"/><circle cx="15" cy="7" r="2" fill="#ff5a3a"/><circle cx="25" cy="7" r="2" fill="#ff5a3a"/><rect x="44" y="-30" width="4" height="110"/><polygon points="46,-44 40,-28 52,-28"/></g>`;
  return `<svg ${VB}>
    <defs><linearGradient id="cPu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1f3d"/><stop offset="1" stop-color="#6c4d78"/></linearGradient>
    <linearGradient id="abismo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1030"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
    <rect width="800" height="300" fill="url(#cPu)"/>${estrellas(50, 800, 120, 21)}
    <circle cx="150" cy="60" r="22" fill="#e9e2ff" opacity=".85"/>
    <rect x="0" y="170" width="800" height="130" fill="url(#abismo)"/>
    <path d="M0 160 L170 155 L150 300 H0Z" fill="#241a30"/><path d="M800 160 L630 155 L650 300 H800Z" fill="#241a30"/>
    <path d="M170 128 Q400 190 630 128" stroke="#a5835a" stroke-width="3" fill="none"/>
    <path d="M170 154 Q400 210 630 154" stroke="#a5835a" stroke-width="2" fill="none"/>
    ${tablas}
    ${guardia(70)}${guardia(680)}
    <g class="niebla" opacity=".18" fill="#c8b8ff"><ellipse cx="400" cy="260" rx="330" ry="22"/></g>
  </svg>`;
}

function escenaMorgana() {
  return `<svg ${VB}>
    <defs><linearGradient id="cMo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050d0a"/><stop offset="1" stop-color="#173a2b"/></linearGradient>
    <radialGradient id="verde"><stop offset="0" stop-color="#6dff9e" stop-opacity=".8"/><stop offset="1" stop-color="#6dff9e" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="300" fill="url(#cMo)"/>${estrellas(50, 800, 140, 33)}
    <path d="M520 40 a32 32 0 1 0 22 54 a26 26 0 1 1 -22 -54z" fill="#d9f5e3" opacity=".8"/>
    <path d="M0 260 Q400 230 800 265 V300 H0Z" fill="#06120c"/>
    <g fill="#0a1611">
      <rect x="250" y="120" width="300" height="150"/>
      <rect x="220" y="70" width="60" height="200"/><polygon points="212,72 250,0 288,72"/>
      <rect x="520" y="70" width="60" height="200"/><polygon points="512,72 550,0 588,72"/>
      <rect x="370" y="60" width="60" height="70"/><polygon points="362,62 400,-10 438,62"/>
      ${Array.from({ length: 10 }, (_, i) => `<rect x="${255 + i * 30}" y="108" width="16" height="14"/>`).join("")}
    </g>
    <circle cx="250" cy="130" r="40" fill="url(#verde)" class="rayo"/><circle cx="550" cy="130" r="40" fill="url(#verde)" class="rayo" style="animation-delay:1.5s"/><circle cx="400" cy="95" r="40" fill="url(#verde)" class="rayo" style="animation-delay:.8s"/>
    <rect x="243" y="118" width="14" height="22" rx="7" fill="#7dffaa"/><rect x="543" y="118" width="14" height="22" rx="7" fill="#7dffaa"/><rect x="393" y="83" width="14" height="22" rx="7" fill="#7dffaa"/>
    <path d="M375 270 v-50 a25 25 0 0 1 50 0 v50z" fill="#020604"/>
    <g fill="#6dff9e" font-family="Cinzel" font-size="16" opacity=".8"><text x="120" y="200" class="luciernaga">ᚠ</text><text x="660" y="190" class="luciernaga" style="animation-delay:1s">ᛉ</text><text x="160" y="110" class="luciernaga" style="animation-delay:2s">ᚹ</text><text x="680" y="100" class="luciernaga" style="animation-delay:.6s">ᛟ</text></g>
  </svg>`;
}

function escenaCapilla() {
  return `<svg ${VB}>
    <defs><linearGradient id="cC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1430"/><stop offset="1" stop-color="#4a3a2a"/></linearGradient>
    <linearGradient id="rayoC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c0" stop-opacity=".7"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></linearGradient></defs>
    <rect width="800" height="300" fill="url(#cC)"/>
    <path d="M250 300 V120 Q400 -20 550 120 V300" fill="#2a2030" stroke="#5a4a5a" stroke-width="6"/>
    <path d="M330 300 V150 Q400 70 470 150 V300" fill="#120c1a"/>
    <polygon points="380,40 420,40 520,300 280,300" fill="url(#rayoC)" class="rayo"/>
    <rect x="320" y="230" width="160" height="70" fill="#3a2e3a"/><rect x="310" y="222" width="180" height="12" fill="#5a4a50"/>
    <g transform="translate(355,180) scale(.45)">${calizForma("#e0b040", "#8a6414")}</g>
    <g transform="translate(400,180) scale(.45)">${calizForma("#d6dbe4", "#7d8696")}</g>
    <g transform="translate(445,180) scale(.45)">${calizForma("#8a5a32", "#4a2e16")}</g>
    <g fill="#ffd27a"><path d="M200 230 q5 -20 5 -26 q5 8 5 26z" class="llama"/><path d="M590 230 q5 -20 5 -26 q5 8 5 26z" class="llama"/></g>
    <rect x="198" y="230" width="14" height="40" fill="#e8dcc0"/><rect x="588" y="230" width="14" height="40" fill="#e8dcc0"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${300 + (i * 37) % 200}" cy="${60 + (i * 29) % 150}" r="1.8" fill="#fff6c8" class="luciernaga" style="animation-delay:${(i % 5) * .6}s"/>`).join("")}
  </svg>`;
}

function calizForma(c1, c2) {
  return `<g transform="translate(-50,-60)">
    <path d="M10 10 h80 q0 50 -40 58 q-40 -8 -40 -58z" fill="${c1}" stroke="${c2}" stroke-width="3"/>
    <rect x="44" y="66" width="12" height="30" fill="${c1}" stroke="${c2}" stroke-width="2"/>
    <ellipse cx="50" cy="104" rx="28" ry="8" fill="${c1}" stroke="${c2}" stroke-width="3"/>
    <ellipse cx="50" cy="12" rx="40" ry="6" fill="${c2}" opacity=".5"/></g>`;
}
function svgCaliz(tipo) {
  const col = { oro: ["#e0b040", "#8a6414"], plata: ["#d6dbe4", "#7d8696"], madera: ["#8a5a32", "#4a2e16"] }[tipo];
  return `<svg viewBox="-55 -70 110 130">${calizForma(col[0], col[1])}</svg>`;
}

function escenaVictoria() {
  let rayos = "";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 360;
    rayos += `<polygon points="400,150 ${400 + Math.cos((a - 4) * Math.PI / 180) * 600},${150 + Math.sin((a - 4) * Math.PI / 180) * 600} ${400 + Math.cos((a + 4) * Math.PI / 180) * 600},${150 + Math.sin((a + 4) * Math.PI / 180) * 600}" fill="#fff3c0" opacity=".12"/>`;
  }
  return `<svg ${VB}>
    <defs><radialGradient id="cV"><stop offset="0" stop-color="#fff6d0"/><stop offset=".35" stop-color="#e7b54a"/><stop offset="1" stop-color="#2a1a40"/></radialGradient></defs>
    <rect width="800" height="300" fill="url(#cV)"/>
    <g class="rayo">${rayos}</g>
    <g transform="translate(400,160) scale(1.25)">${calizForma("#f2c654", "#8a6414")}</g>
    ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 71) % 800}" cy="${(i * 43) % 300}" r="2.2" fill="#fff" class="luciernaga" style="animation-delay:${(i % 6) * .5}s"/>`).join("")}
  </svg>`;
}

/* ---------- Cielo estrellado de fondo ---------- */
function crearCielo() {
  const c = $("#cielo");
  let h = "";
  for (let i = 0; i < 70; i++) {
    h += `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`;
  }
  c.innerHTML = h;
}

/* ---------- Arranque ---------- */
crearCielo();
iniciarPantallaInicio();
