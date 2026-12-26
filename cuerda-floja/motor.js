/* =====================================================================
   La Cuerda Floja — Motor económico
   Modelo trimestral sencillo, de inspiración neokeynesiana:

     Demanda    x(t) = 0,75·x(t-1) − 0,45·[postura real] + shock de demanda
     Precios    π(t) = expectativas + 0,45·x(t) + shock de oferta
     Expectat.  E(t) = c·meta + (1−c)·π(t-1)        c = 0,8·credibilidad
     Desempleo  u(t) = 5 − 0,6·x(t)                 (ley de Okun)

   La postura real es (tasa − inflación esperada − 1%), y una suba de tasa
   actúa mitad en el trimestre en curso y mitad en el siguiente.
   ===================================================================== */
const Motor = (() => {
  const NEUTRAL_REAL = 1, U_NATURAL = 5, U_TECHO = 6, BANDA = 1; // la franja verde de inflación es meta ± BANDA, salvo que el mandato indique otra
  const PASOS = [-2, -1, -0.5, 0, 0.5, 1, 2];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Shocks: d = demanda, s = oferta (en puntos porcentuales) */
  const MANDATOS = [
    {
      id: "aprendiz", nombre: "Los primeros pasos", meta: 2, guiado: true,
      bajada: "Brisa suave. La gente gasta de más o de menos, y vos aprendés a compensar.",
      leccion: "Con shocks de demanda, inflación y desempleo se mueven en sentidos opuestos: una sola tasa alcanza para corregir los dos.",
      ini: { pi: 2, x: 0.3, i: 1.5, cred: 65 }, confianza: 75,
      eventos: [
        { t: "Boom de consumo: los comercios no dan abasto", b: "Las familias gastan como si no hubiera mañana.", d: 1.8 },
        { t: "Récord de créditos para autos y viajes", b: "Los bancos prestan y la demanda sigue firme.", d: 1.3 },
        { t: "Semana tranquila en los mercados", b: "Los analistas aprovechan para tomarse un café.", d: 0 },
        { t: "Las familias frenan sus compras", b: "Crece el ahorro por precaución.", d: -1.8 },
        { t: "Las fábricas acumulan stock sin vender", b: "Los pedidos siguen flojos.", d: -1.4 },
        { t: "Vuelve la calma al comercio", b: "Las ventas se estabilizan.", d: 0 },
        { t: "Un mundial de fútbol en casa llena los hoteles", b: "Turistas, camisetas y pantallas gigantes.", d: 1.6 },
        { t: "Termina la fiesta y queda la rutina", b: "La demanda se acomoda.", d: -0.4 },
      ],
    },
    {
      id: "petroleo", nombre: "El invierno del petróleo", meta: 2,
      bajada: "Suben los costos: más inflación y más desempleo a la vez. No hay salida gratis.",
      leccion: "Un shock de oferta empeora las dos cosas a la vez. Si el salto de precios es pasajero y te creen, conviene tolerarlo en parte en lugar de aplastar la economía.",
      ini: { pi: 2.3, x: 0.4, i: 1.5, cred: 60 }, confianza: 75,
      eventos: [
        { t: "Tensión en los puertos petroleros", b: "El barril empieza a encarecerse.", s: 0.7 },
        { t: "El petróleo se dispara en una semana", b: "Transporte y energía trasladan costos a los precios.", s: 2.0, d: -0.8 },
        { t: "Paro de camioneros por el precio del gasoil", b: "Faltan productos en las góndolas.", s: 1.4, d: -0.8 },
        { t: "Los sindicatos piden recuperar lo perdido", b: "Las paritarias miran la inflación pasada.", s: 0.8 },
        { t: "El barril se estabiliza en un precio alto", b: "Ya no sube, pero tampoco baja.", s: 0 },
        { t: "Las empresas postergan inversiones", b: "Nadie se anima a construir con estos costos.", d: -1.5 },
        { t: "Descubren un gran yacimiento", b: "El precio de la energía se desinfla.", s: -1.2, d: 0.4 },
        { t: "Baja la nafta y vuelven los viajes", b: "El bolsillo respira.", s: -0.6, d: 1.4 },
        { t: "Cosecha récord", b: "Los alimentos dan tregua.", s: -0.5 },
        { t: "Trimestre sin sobresaltos", b: "Solo queda llegar a la otra torre.", d: 0.3 },
      ],
    },
    {
      id: "burbuja", nombre: "La burbuja", meta: 2,
      bajada: "Primero la euforia, después el estallido. Y la tasa no puede bajar de cero.",
      leccion: "La tasa tiene piso: cerca del 0% el Banco Central se queda sin margen. Por eso importa actuar temprano y no llegar tarde a la crisis.",
      ini: { pi: 2, x: 0.5, i: 1.5, cred: 70 }, confianza: 75,
      eventos: [
        { t: "Todos quieren comprar un departamento", b: "Los precios de las viviendas suben sin parar.", d: 1.5 },
        { t: "«Esta vez es diferente», aseguran los expertos", b: "La construcción contrata a todo el mundo.", d: 1.6 },
        { t: "Taxistas dan consejos de inversión", b: "La euforia llega a la calle.", d: 1.4 },
        { t: "Primeras dudas sobre los créditos", b: "Un fondo suspende los rescates.", d: 0 },
        { t: "¡Estalla la burbuja!", b: "Se derrumban las viviendas y el crédito se corta.", d: -3.2 },
        { t: "Quiebra un banco grande", b: "Pánico: nadie le presta a nadie.", d: -2.8 },
        { t: "Cierran empresas en cadena", b: "Las colas de empleo dan la vuelta a la manzana.", d: -1.4 },
        { t: "El Gobierno lanza un plan de obras", b: "Primeras grúas en movimiento.", d: 0.8 },
        { t: "Asoman brotes verdes", b: "El crédito vuelve de a poco.", d: 0.9 },
        { t: "La recuperación toma velocidad", b: "Las empresas vuelven a contratar.", d: 1.3 },
        { t: "Se reactiva el consumo", b: "La gente se saca las ganas postergadas.", d: 1.4 },
        { t: "La economía vuelve a la normalidad", b: "Los diarios buscan otro tema.", d: 0 },
      ],
    },
    {
      id: "herencia", nombre: "La herencia", banda: 2, meta: [11.5, 11, 10, 9, 8, 7, 6.5, 6, 5, 4.5, 4, 3.5],
      bajada: "Recibís una inflación del 12% y nadie te cree. Bajala escalón por escalón.",
      leccion: "Sin credibilidad, la gente espera la inflación de ayer y bajarla cuesta más desempleo. Cumplir cada meta hace que la siguiente salga más barata.",
      ini: { pi: 12, x: 0.6, i: 12, cred: 25 }, confianza: 85,
      eventos: [
        { t: "Asume el nuevo directorio del Banco Central", b: "«Otro más que promete», opina la calle.", d: 0.3 },
        { t: "Los comercios remarcan por las dudas", b: "Nadie sabe cuánto vale nada.", s: 0.6 },
        { t: "Ajustan las tarifas de luz y gas", b: "Estaban atrasadas hace años.", s: 1.2, d: -0.4 },
        { t: "Paritarias: los salarios piden alcanzar a los precios", b: "Negociaciones difíciles.", s: 0.6 },
        { t: "Un trimestre en calma", b: "Por primera vez, los precios no son tapa.", d: 0 },
        { t: "Año electoral: aumenta el gasto público", b: "Inauguran hasta las plazas a medio hacer.", d: 1.5 },
        { t: "Corrida contra la moneda", b: "La devaluación encarece lo importado.", s: 1.3, d: -0.4 },
        { t: "Vuelven los créditos en cuotas fijas", b: "Una señal de confianza.", d: 0.8 },
        { t: "Gran cosecha: ingresan divisas", b: "La moneda se fortalece.", s: -0.8 },
        { t: "Las empresas esperan para invertir", b: "Quieren ver si la baja va en serio.", d: -1.0 },
        { t: "Reaparecen las hipotecas a 20 años", b: "Una generación entera no las conocía.", d: 0.9 },
        { t: "Los precios ya no son tema de sobremesa", b: "Se vuelve a hablar de fútbol.", d: 0 },
      ],
    },
    {
      id: "tormenta", nombre: "La tormenta perfecta", meta: 2,
      bajada: "Pandemia, escasez, energía cara y rebote. Todo en un solo mandato.",
      leccion: "Lo difícil es distinguir de qué lado viene el golpe: si es de demanda, compensalo; si es de oferta, cuidá la credibilidad y elegí cuánto dolor repartir.",
      ini: { pi: 1.8, x: 0.2, i: 2.5, cred: 65 }, confianza: 80,
      eventos: [
        { t: "Un virus desconocido cierra aeropuertos", b: "Los mercados caen con fuerza.", d: -1.8 },
        { t: "Cuarentena general", b: "Persianas bajas en todo el país.", d: -3.0, s: 0.3 },
        { t: "El Gobierno reparte ayudas masivas", b: "Hay dinero en los bolsillos y poco para comprar.", d: 1.8, s: 0.4 },
        { t: "Reabren los bares: nadie quiere quedarse en casa", b: "Explota la demanda.", d: 2.4 },
        { t: "Faltan chips, barcos y contenedores", b: "Las fábricas esperan insumos.", s: 1.8, d: 0.4 },
        { t: "Estalla una guerra y sube la energía", b: "El gas multiplica su precio.", s: 1.8, d: -0.6 },
        { t: "Los alimentos siguen el camino de la energía", b: "El changuito cuesta cada vez más.", s: 0.9 },
        { t: "Se descongestionan los puertos", b: "Bajan los fletes.", s: -0.8 },
        { t: "Tiemblan los bancos medianos", b: "Se endurece el crédito.", d: -1.7 },
        { t: "Fiebre inversora por la inteligencia artificial", b: "Se construyen centros de datos por todos lados.", d: 1.6 },
        { t: "Guerra de aranceles", b: "Se encarece lo importado y cae el comercio.", s: 1.1, d: -0.7 },
        { t: "Firman la paz comercial", b: "Último tramo: la torre está ahí.", s: -0.4, d: 0.3 },
      ],
    },
  ];

  /* Mazo para el desafío diario */
  const MAZO = MANDATOS.flatMap((m) => m.id === "herencia" ? [] : m.eventos)
    .filter((e) => !/Asume|mandato|torre|Último/.test(e.t + e.b));

  const bandaDe = (m) => m.banda || BANDA;
  const metaDe = (m, t) => Array.isArray(m.meta) ? m.meta[Math.min(t, m.meta.length - 1)] : m.meta;
  const nuevoEstado = (m) => ({ t: 0, pi: m.ini.pi, x: m.ini.x, u: U_NATURAL - 0.6 * m.ini.x, i: m.ini.i,
    cred: m.ini.cred, confianza: m.confianza, postura: m.ini.i - m.ini.pi - NEUTRAL_REAL, puntos: 0, promesa: null, conferencias: 1 });

  const esperada = (e, meta, conf) => {
    const base = 0.8 * e.cred / 100, c = conf ? (1 + base) / 2 : base;   // la conferencia acerca las expectativas a la meta
    return c * meta + (1 - c) * e.pi;
  };

  /* Avanza un trimestre. No modifica el estado recibido. */
  function avanzar(m, e, delta, conf = false) {
    const ev = m.eventos[e.t], meta = metaDe(m, e.t);
    const i = Math.max(0, e.i + delta);
    const pe = esperada(e, meta, conf);
    const postura = i - pe - NEUTRAL_REAL;
    const efecto = -0.45 * (postura + e.postura) / 2;
    const x = clamp(0.75 * e.x + efecto + (ev.d || 0), -12, 7);
    const pi = pe + 0.45 * x + (ev.s || 0);
    const u = Math.max(1.5, U_NATURAL - 0.6 * x);
    const desvio = Math.abs(pi - meta), excU = Math.max(0, u - U_TECHO), banda = bandaDe(m), excPi = Math.max(0, desvio - banda);
    let cred = e.cred + (desvio <= banda ? 5 : -Math.min(14, 5 * excPi));
    let promesa = conf ? { t: e.t + 1 } : e.promesa, veredicto = null;
    if (promesa && e.t === promesa.t) {                    // al trimestre siguiente se evalúa la promesa
      veredicto = desvio <= banda + 0.25 ? "cumplida" : "rota";
      cred += veredicto === "cumplida" ? 10 : -20;
      promesa = null;
    }
    const dConf = excU === 0 && excPi === 0 ? 6 : -Math.min(25, 7 * excPi + 7 * excU);
    const pts = Math.round(Math.max(0, 100 - 22 * desvio / banda - 22 * Math.max(0, u - U_NATURAL)));
    return {
      t: e.t + 1, pi, x, u, i, cred: clamp(cred, 0, 100), confianza: clamp(e.confianza + dConf, 0, 100),
      postura, puntos: e.puntos + pts, promesa, conferencias: e.conferencias - (conf ? 1 : 0),
      info: { pe, efecto, ev, meta, desvio, excU, excPi, dConf, pts, veredicto, real: i - pe, enBanda: !excU && !excPi },
    };
  }

  /* Pronóstico del equipo técnico. Salvo en el primer mandato, no incluye la noticia del día. */
  function pronostico(m, e, delta, conf) {
    if (m.guiado) return avanzar(m, e, delta, conf);
    const eventos = m.eventos.slice(); eventos[e.t] = {};
    return avanzar({ ...m, eventos }, e, delta, conf);
  }

  /* Regla de Taylor sobre el pronóstico del trimestre, con las mismas
     restricciones que el jugador (pasos y piso 0%) */
  function taylor(m, e) {
    const q = avanzar(m, e, 0), meta = metaDe(m, e.t);
    const obj = NEUTRAL_REAL + q.info.pe + 0.5 * (q.pi - meta) + 0.5 * q.x;
    return PASOS.reduce((a, b) => Math.abs(e.i + b - obj) < Math.abs(e.i + a - obj) ? b : a);
  }
  function simular(m, politica) {
    let e = nuevoEstado(m); const h = [e];
    while (e.t < m.eventos.length && e.confianza > 0) { e = avanzar(m, e, politica(m, e)); h.push(e); }
    return h;
  }
  const estrellas = (m, h) => {
    const e = h[h.length - 1];
    if (e.confianza <= 0) return 0;
    const pr = e.puntos / m.eventos.length, ta = simular(m, taylor).pop().puntos / m.eventos.length;
    return pr >= ta + 4 ? 3 : pr >= ta - 8 ? 2 : 1;
  };

  /* Desafío diario: el mismo para todos según la fecha */
  function azar(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function diario(aaaammdd) {
    for (let k = 0; ; k++) {
      const r = azar(aaaammdd * 31 + k), mazo = MAZO.slice(), eventos = [];
      while (eventos.length < 10) eventos.push(mazo.splice(Math.floor(r() * mazo.length), 1)[0]);
      const m = { id: "diario", nombre: "Desafío del día", meta: 2, confianza: 75, eventos,
        bajada: "Diez noticias al azar, las mismas para todo el mundo hasta la medianoche.",
        leccion: "La misma economía y las mismas noticias: la diferencia la hacen las decisiones.",
        ini: { pi: 1.5 + Math.round(r() * 20) / 10, x: 0, i: 3, cred: 60 } };
      const ta = simular(m, taylor), nada = simular(m, () => 0);
      const a = ta[ta.length - 1], b = nada[nada.length - 1];
      if ((a.t === 10 && a.confianza > 0 && b.puntos < a.puntos - 60) || k > 300) return m;
    }
  }
  return { MANDATOS, PASOS, U_TECHO, U_NATURAL, NEUTRAL_REAL, bandaDe, metaDe, nuevoEstado, esperada, avanzar, pronostico, taylor, simular, estrellas, diario };
})();
if (typeof module !== "undefined") module.exports = Motor;
