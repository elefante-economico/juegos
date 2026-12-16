/* =====================================================================
   Trivia de Capitales del Mundo — 10 etapas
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
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, "").trim();
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/* [país, capital, código ISO (bandera), continente, nivel 1-10, ciudad trampa, nota]
   Se excluyen a propósito los países con capital disputada o compartida
   (Bolivia, Sudáfrica, Esuatini, Nauru, Indonesia, Guinea Ecuatorial, etc.). */
const PAISES = [
  // Nivel 1
  ["España", "Madrid", "es", "Europa", 1, "Barcelona"],
  ["Francia", "París", "fr", "Europa", 1, "Marsella"],
  ["Italia", "Roma", "it", "Europa", 1, "Milán"],
  ["Reino Unido", "Londres", "gb", "Europa", 1, "Mánchester"],
  ["Alemania", "Berlín", "de", "Europa", 1, "Múnich"],
  ["Portugal", "Lisboa", "pt", "Europa", 1, "Oporto"],
  ["Grecia", "Atenas", "gr", "Europa", 1, "Salónica"],
  ["Rusia", "Moscú", "ru", "Europa", 1, "San Petersburgo", "San Petersburgo fue la capital del Imperio ruso entre 1712 y 1918."],
  ["Japón", "Tokio", "jp", "Asia", 1, "Osaka", "Kioto fue la capital imperial durante más de mil años, hasta 1869."],
  ["China", "Pekín", "cn", "Asia", 1, "Shanghái"],
  ["Argentina", "Buenos Aires", "ar", "América", 1, "Córdoba"],
  ["México", "Ciudad de México", "mx", "América", 1, "Guadalajara"],
  ["Estados Unidos", "Washington D. C.", "us", "América", 1, "Nueva York"],
  ["Chile", "Santiago", "cl", "América", 1, "Valparaíso", "El Congreso Nacional chileno, en cambio, sesiona en Valparaíso."],
  ["Perú", "Lima", "pe", "América", 1, "Cuzco", "Cuzco fue la capital del Imperio inca."],
  ["Egipto", "El Cairo", "eg", "África", 1, "Alejandría"],
  // Nivel 2
  ["Colombia", "Bogotá", "co", "América", 2, "Medellín"],
  ["Uruguay", "Montevideo", "uy", "América", 2, "Punta del Este"],
  ["Venezuela", "Caracas", "ve", "América", 2, "Maracaibo"],
  ["Ecuador", "Quito", "ec", "América", 2, "Guayaquil"],
  ["Paraguay", "Asunción", "py", "América", 2, "Ciudad del Este"],
  ["Cuba", "La Habana", "cu", "América", 2, "Santiago de Cuba"],
  ["Irlanda", "Dublín", "ie", "Europa", 2, "Cork"],
  ["Austria", "Viena", "at", "Europa", 2, "Salzburgo"],
  ["Bélgica", "Bruselas", "be", "Europa", 2, "Amberes"],
  ["Países Bajos", "Ámsterdam", "nl", "Europa", 2, "Róterdam", "Ámsterdam es la capital según la Constitución, pero el Gobierno y el Parlamento están en La Haya."],
  ["Suecia", "Estocolmo", "se", "Europa", 2, "Gotemburgo"],
  ["Noruega", "Oslo", "no", "Europa", 2, "Bergen"],
  ["Dinamarca", "Copenhague", "dk", "Europa", 2, "Aarhus"],
  ["Polonia", "Varsovia", "pl", "Europa", 2, "Cracovia", "Cracovia fue la capital del reino polaco hasta fines del siglo XVI."],
  ["Corea del Sur", "Seúl", "kr", "Asia", 2, "Busan"],
  ["Tailandia", "Bangkok", "th", "Asia", 2, "Chiang Mai"],
  ["India", "Nueva Delhi", "in", "Asia", 2, "Bombay"],
  // Nivel 3
  ["Brasil", "Brasilia", "br", "América", 3, "Río de Janeiro", "Brasilia se construyó desde cero y se inauguró en 1960; hasta entonces la capital era Río de Janeiro."],
  ["Canadá", "Ottawa", "ca", "América", 3, "Toronto"],
  ["Australia", "Canberra", "au", "Oceanía", 3, "Sídney", "Canberra se eligió como solución intermedia en la rivalidad entre Sídney y Melbourne."],
  ["Nueva Zelanda", "Wellington", "nz", "Oceanía", 3, "Auckland"],
  ["Turquía", "Ankara", "tr", "Asia", 3, "Estambul", "Ankara es la capital desde 1923; Estambul había sido la capital del Imperio otomano."],
  ["Suiza", "Berna", "ch", "Europa", 3, "Zúrich", "Técnicamente Suiza no tiene capital por ley: Berna es la «ciudad federal», sede del Gobierno."],
  ["Hungría", "Budapest", "hu", "Europa", 3, "Debrecen"],
  ["República Checa", "Praga", "cz", "Europa", 3, "Brno"],
  ["Finlandia", "Helsinki", "fi", "Europa", 3, "Turku"],
  ["Islandia", "Reikiavik", "is", "Europa", 3, null],
  ["Ucrania", "Kiev", "ua", "Europa", 3, "Odesa"],
  ["Marruecos", "Rabat", "ma", "África", 3, "Casablanca"],
  ["Filipinas", "Manila", "ph", "Asia", 3, "Cebú"],
  ["Irán", "Teherán", "ir", "Asia", 3, "Isfahán"],
  ["Irak", "Bagdad", "iq", "Asia", 3, "Basora"],
  ["República Dominicana", "Santo Domingo", "do", "América", 3, "Punta Cana"],
  ["Costa Rica", "San José", "cr", "América", 3, null],
  ["Panamá", "Ciudad de Panamá", "pa", "América", 3, "Colón"],
  // Nivel 4
  ["Rumania", "Bucarest", "ro", "Europa", 4, "Cluj-Napoca"],
  ["Bulgaria", "Sofía", "bg", "Europa", 4, "Varna"],
  ["Serbia", "Belgrado", "rs", "Europa", 4, "Novi Sad"],
  ["Croacia", "Zagreb", "hr", "Europa", 4, "Split"],
  ["Arabia Saudita", "Riad", "sa", "Asia", 4, "Yeda"],
  ["Siria", "Damasco", "sy", "Asia", 4, "Alepo"],
  ["Líbano", "Beirut", "lb", "Asia", 4, null],
  ["Jordania", "Amán", "jo", "Asia", 4, null],
  ["Vietnam", "Hanói", "vn", "Asia", 4, "Ciudad Ho Chi Minh", "Ciudad Ho Chi Minh, la antigua Saigón, es la ciudad más poblada del país."],
  ["Pakistán", "Islamabad", "pk", "Asia", 4, "Karachi", "Islamabad se construyó en los años sesenta para reemplazar a Karachi como capital."],
  ["Afganistán", "Kabul", "af", "Asia", 4, "Kandahar"],
  ["Corea del Norte", "Pionyang", "kp", "Asia", 4, null],
  ["Singapur", "Singapur", "sg", "Asia", 4, null, "Singapur es una ciudad-Estado: el país y su capital comparten nombre."],
  ["Kenia", "Nairobi", "ke", "África", 4, "Mombasa"],
  ["Nigeria", "Abuya", "ng", "África", 4, "Lagos", "Abuya reemplazó a Lagos como capital en 1991."],
  ["Guatemala", "Ciudad de Guatemala", "gt", "América", 4, "Antigua Guatemala"],
  ["Honduras", "Tegucigalpa", "hn", "América", 4, "San Pedro Sula"],
  ["El Salvador", "San Salvador", "sv", "América", 4, null],
  ["Nicaragua", "Managua", "ni", "América", 4, "Granada"],
  ["Jamaica", "Kingston", "jm", "América", 4, "Montego Bay"],
  // Nivel 5
  ["Eslovaquia", "Bratislava", "sk", "Europa", 5, null],
  ["Eslovenia", "Liubliana", "si", "Europa", 5, null],
  ["Lituania", "Vilna", "lt", "Europa", 5, "Kaunas"],
  ["Letonia", "Riga", "lv", "Europa", 5, null],
  ["Estonia", "Tallin", "ee", "Europa", 5, "Tartu"],
  ["Bielorrusia", "Minsk", "by", "Europa", 5, null],
  ["Albania", "Tirana", "al", "Europa", 5, null],
  ["Malta", "La Valeta", "mt", "Europa", 5, null],
  ["Chipre", "Nicosia", "cy", "Europa", 5, "Limasol"],
  ["Luxemburgo", "Luxemburgo", "lu", "Europa", 5, null],
  ["Mónaco", "Mónaco", "mc", "Europa", 5, "Montecarlo", "Mónaco es una ciudad-Estado; Montecarlo es uno de sus barrios."],
  ["Andorra", "Andorra la Vieja", "ad", "Europa", 5, null],
  ["Argelia", "Argel", "dz", "África", 5, "Orán"],
  ["Túnez", "Túnez", "tn", "África", 5, null],
  ["Libia", "Trípoli", "ly", "África", 5, "Bengasi"],
  ["Etiopía", "Adís Abeba", "et", "África", 5, null],
  ["Ghana", "Acra", "gh", "África", 5, "Kumasi"],
  ["Senegal", "Dakar", "sn", "África", 5, null],
  ["Haití", "Puerto Príncipe", "ht", "América", 5, null],
  ["Malasia", "Kuala Lumpur", "my", "Asia", 5, null, "Kuala Lumpur es la capital, aunque buena parte del Gobierno funciona en Putrajaya."],
  ["Nepal", "Katmandú", "np", "Asia", 5, null],
  ["Bangladés", "Daca", "bd", "Asia", 5, "Chittagong"],
  // Nivel 6
  ["Bosnia y Herzegovina", "Sarajevo", "ba", "Europa", 6, "Mostar"],
  ["Macedonia del Norte", "Skopie", "mk", "Europa", 6, null],
  ["Montenegro", "Podgorica", "me", "Europa", 6, null, "Cetinje, la antigua capital real, conserva el título de capital histórica."],
  ["Moldavia", "Chisináu", "md", "Europa", 6, null],
  ["Georgia", "Tiflis", "ge", "Asia", 6, "Batumi"],
  ["Armenia", "Ereván", "am", "Asia", 6, null],
  ["Azerbaiyán", "Bakú", "az", "Asia", 6, null],
  ["Mongolia", "Ulán Bator", "mn", "Asia", 6, null],
  ["Camboya", "Nom Pen", "kh", "Asia", 6, "Siem Riep"],
  ["Catar", "Doha", "qa", "Asia", 6, null],
  ["Emiratos Árabes Unidos", "Abu Dabi", "ae", "Asia", 6, "Dubái"],
  ["Kuwait", "Ciudad de Kuwait", "kw", "Asia", 6, null],
  ["Sudán", "Jartum", "sd", "África", 6, null],
  ["Uganda", "Kampala", "ug", "África", 6, null],
  ["Angola", "Luanda", "ao", "África", 6, null],
  ["Ciudad del Vaticano", "Ciudad del Vaticano", "va", "Europa", 6, null, "Es el Estado soberano más pequeño del mundo, enclavado en Roma."],
  ["Bahamas", "Nasáu", "bs", "América", 6, null],
  ["Guyana", "Georgetown", "gy", "América", 6, null],
  ["Surinam", "Paramaribo", "sr", "América", 6, null],
  // Nivel 7
  ["Kazajistán", "Astaná", "kz", "Asia", 7, "Almaty", "Astaná reemplazó a Almaty en 1997; entre 2019 y 2022 se llamó Nur-Sultán."],
  ["Uzbekistán", "Taskent", "uz", "Asia", 7, "Samarcanda"],
  ["Omán", "Mascate", "om", "Asia", 7, null],
  ["Yemen", "Saná", "ye", "Asia", 7, null, "Por la guerra civil, el gobierno reconocido internacionalmente funciona desde Adén."],
  ["Laos", "Vientián", "la", "Asia", 7, null],
  ["Bahréin", "Manama", "bh", "Asia", 7, null],
  ["Tanzania", "Dodoma", "tz", "África", 7, "Dar es-Salam", "Dodoma es la capital oficial; Dar es-Salam sigue siendo la mayor ciudad y el centro económico."],
  ["Camerún", "Yaundé", "cm", "África", 7, "Duala"],
  ["Zimbabue", "Harare", "zw", "África", 7, "Bulawayo"],
  ["Zambia", "Lusaka", "zm", "África", 7, null],
  ["Mozambique", "Maputo", "mz", "África", 7, null],
  ["Ruanda", "Kigali", "rw", "África", 7, null],
  ["República Democrática del Congo", "Kinsasa", "cd", "África", 7, "Lubumbashi"],
  ["Madagascar", "Antananarivo", "mg", "África", 7, null],
  ["Mali", "Bamako", "ml", "África", 7, "Tombuctú"],
  ["Belice", "Belmopán", "bz", "América", 7, "Ciudad de Belice", "Belmopán se construyó tras el huracán Hattie de 1961 y es capital desde 1970."],
  ["Trinidad y Tobago", "Puerto España", "tt", "América", 7, null],
  ["Barbados", "Bridgetown", "bb", "América", 7, null],
  ["Liechtenstein", "Vaduz", "li", "Europa", 7, null],
  ["San Marino", "San Marino", "sm", "Europa", 7, null],
  ["Fiyi", "Suva", "fj", "Oceanía", 7, null],
  ["Papúa Nueva Guinea", "Puerto Moresby", "pg", "Oceanía", 7, null],
  // Nivel 8
  ["Myanmar", "Naipyidó", "mm", "Asia", 8, "Rangún", "Naipyidó reemplazó a Rangún como capital en 2005."],
  ["Kirguistán", "Biskek", "kg", "Asia", 8, null],
  ["Tayikistán", "Dusambé", "tj", "Asia", 8, null],
  ["Turkmenistán", "Asjabad", "tm", "Asia", 8, null],
  ["Bután", "Timbu", "bt", "Asia", 8, null],
  ["Brunéi", "Bandar Seri Begawan", "bn", "Asia", 8, null],
  ["Timor Oriental", "Dili", "tl", "Asia", 8, null],
  ["Maldivas", "Malé", "mv", "Asia", 8, null],
  ["Namibia", "Windhoek", "na", "África", 8, null],
  ["Botsuana", "Gaborone", "bw", "África", 8, null],
  ["Malaui", "Lilongüe", "mw", "África", 8, "Blantyre"],
  ["República del Congo", "Brazzaville", "cg", "África", 8, null],
  ["Gabón", "Libreville", "ga", "África", 8, null],
  ["Níger", "Niamey", "ne", "África", 8, null],
  ["Chad", "Yamena", "td", "África", 8, null],
  ["Burkina Faso", "Uagadugú", "bf", "África", 8, null],
  ["Mauritania", "Nuakchot", "mr", "África", 8, null],
  ["Guinea", "Conakri", "gn", "África", 8, null],
  ["Sierra Leona", "Freetown", "sl", "África", 8, null],
  ["Liberia", "Monrovia", "lr", "África", 8, null],
  ["Eritrea", "Asmara", "er", "África", 8, null],
  ["Somalia", "Mogadiscio", "so", "África", 8, null],
  ["Yibuti", "Yibuti", "dj", "África", 8, null],
  // Nivel 9
  ["Sri Lanka", "Sri Jayawardenepura Kotte", "lk", "Asia", 9, "Colombo", "Sri Jayawardenepura Kotte es la capital oficial; Colombo es la capital comercial y la ciudad más grande."],
  ["Costa de Marfil", "Yamusukro", "ci", "África", 9, "Abiyán", "Yamusukro es la capital oficial desde 1983; Abiyán sigue siendo el centro económico."],
  ["Benín", "Porto Novo", "bj", "África", 9, "Cotonú", "Porto Novo es la capital oficial; la sede del Gobierno está en Cotonú."],
  ["Burundi", "Gitega", "bi", "África", 9, "Buyumbura", "Gitega es la capital política desde 2019; Buyumbura quedó como capital económica."],
  ["Togo", "Lomé", "tg", "África", 9, null],
  ["Gambia", "Banjul", "gm", "África", 9, null],
  ["Guinea-Bisáu", "Bisáu", "gw", "África", 9, null],
  ["Cabo Verde", "Praia", "cv", "África", 9, "Mindelo"],
  ["Santo Tomé y Príncipe", "Santo Tomé", "st", "África", 9, null],
  ["Comoras", "Moroni", "km", "África", 9, null],
  ["Mauricio", "Port Louis", "mu", "África", 9, null],
  ["Seychelles", "Victoria", "sc", "África", 9, null],
  ["Lesoto", "Maseru", "ls", "África", 9, null],
  ["Sudán del Sur", "Yuba", "ss", "África", 9, null],
  ["República Centroafricana", "Bangui", "cf", "África", 9, null],
  ["Islas Salomón", "Honiara", "sb", "Oceanía", 9, null],
  ["Vanuatu", "Port Vila", "vu", "Oceanía", 9, null],
  ["Samoa", "Apia", "ws", "Oceanía", 9, null],
  ["Tonga", "Nukualofa", "to", "Oceanía", 9, null],
  // Nivel 10
  ["Micronesia", "Palikir", "fm", "Oceanía", 10, null],
  ["Palaos", "Ngerulmud", "pw", "Oceanía", 10, "Koror", "Ngerulmud reemplazó a Koror como capital en 2006."],
  ["Kiribati", "Tarawa Sur", "ki", "Oceanía", 10, null],
  ["Tuvalu", "Funafuti", "tv", "Oceanía", 10, null],
  ["Islas Marshall", "Majuro", "mh", "Oceanía", 10, null],
  ["Santa Lucía", "Castries", "lc", "América", 10, null],
  ["Dominica", "Roseau", "dm", "América", 10, null],
  ["Granada", "Saint George's", "gd", "América", 10, null, "No confundir con la Granada andaluza: este es el país caribeño."],
  ["San Vicente y las Granadinas", "Kingstown", "vc", "América", 10, null],
  ["San Cristóbal y Nieves", "Basseterre", "kn", "América", 10, null],
  ["Antigua y Barbuda", "Saint John's", "ag", "América", 10, null],
].map(([pais, capital, iso, cont, nivel, trampa, nota]) =>
  ({ pais, capital, iso, cont, nivel, trampa: trampa || null, nota: nota || "", clave: "p:" + iso }));

const bandera = (p, clase = "bandera") =>
  `<img class="${clase}" src="https://flagcdn.com/w320/${p.iso}.png" alt="Bandera de ${escapar(p.pais)}" loading="lazy" onerror="this.style.display='none'">`;

// ¿La capital y el país se parecen tanto que la pregunta inversa sería regalada?
const parecidos = (p) => { const a = norm(p.pais), b = norm(p.capital); return a.includes(b) || b.includes(a) || a.slice(0, 4) === b.slice(0, 4); };

// Elige un país sin usar, priorizando el nivel de la etapa y luego el anterior
function tomarPais(n, usados, filtro) {
  const orden = Math.random() < 0.6 ? [n, n - 1] : [n - 1, n];
  for (let d = 1; d <= 10; d++) orden.push(n - 1 - d, n + d);
  for (const nv of orden) {
    if (nv < 1 || nv > 10) continue;
    const c = PAISES.filter((p) => p.nivel === nv && !usados.has(p.clave) && filtro(p));
    if (c.length) return elegir(c, 1)[0];
  }
  return elegir(PAISES.filter(filtro), 1)[0];
}

function completarOpciones(correcta, candidatas) {
  const vistos = new Set([norm(correcta)]);
  const malas = [];
  for (const c of candidatas) {
    if (malas.length === 3) break;
    if (!c || vistos.has(norm(c))) continue;
    vistos.add(norm(c)); malas.push(c);
  }
  return barajar([{ html: escapar(correcta), ok: true }, ...malas.map((m) => ({ html: escapar(m), ok: false }))]);
}

function vecinos(p, n) {
  let pool = n <= 3
    ? PAISES.filter((x) => x !== p && x.nivel <= 5)
    : PAISES.filter((x) => x !== p && x.cont === p.cont && Math.abs(x.nivel - p.nivel) <= 3);
  if (pool.length < 5) pool = PAISES.filter((x) => x !== p && x.cont === p.cont);
  return barajar(pool);
}

function preguntaCapital(p, n) {
  const cands = vecinos(p, n).map((x) => x.capital);
  const conTrampa = n >= 6 && p.trampa;
  if (conTrampa) cands.unshift(p.trampa);
  const palabras = p.capital.split(/\s+/).length;
  const letras = p.capital.replace(/[^A-Za-zÀ-ÿ]/g, "").length;
  return {
    claves: [p.clave], cat: `${p.cont}`,
    visual: bandera(p),
    enunciado: `¿Cuál es la capital de <b>${escapar(p.pais)}</b>?`,
    opciones: completarOpciones(p.capital, cands),
    pista: `Empieza con «${p.capital[0]}» y tiene ${palabras > 1 ? palabras + " palabras" : letras + " letras"}.`,
    explica: `<b>${escapar(p.capital)}</b> es la capital de ${escapar(p.pais)}.` +
      (p.nota ? ` ${p.nota}` : conTrampa ? ` Ojo: ${escapar(p.trampa)} es una ciudad importante, pero no es la capital.` : ""),
  };
}

function preguntaPais(p, n) {
  const cands = vecinos(p, n).filter((x) => !norm(x.pais).includes(norm(p.capital))).map((x) => x.pais);
  return {
    claves: [p.clave], cat: `${p.cont}`,
    visual: `<div class="cartel-ciudad"><span>📍</span>${escapar(p.capital)}</div>`,
    enunciado: `¿De qué país es capital esta ciudad?`,
    opciones: completarOpciones(p.pais, cands),
    pista: `El país empieza con «${p.pais[0]}».`,
    explica: `${bandera(p, "bandera-mini")} <b>${escapar(p.capital)}</b> es la capital de <b>${escapar(p.pais)}</b>.${p.nota ? " " + p.nota : ""}`,
  };
}

function preguntaIntrusa(p, n, usados) {
  const otras = barajar(PAISES.filter((x) => x !== p && Math.abs(x.nivel - n) <= 2 && !parecidos(x)))
    .filter((x) => norm(x.capital) !== norm(p.trampa)).slice(0, 3);
  const opciones = barajar([{ html: escapar(p.trampa), ok: true }, ...otras.map((x) => ({ html: escapar(x.capital), ok: false }))]);
  return {
    claves: [p.clave], cat: "La intrusa",
    visual: `<div class="cartel-ciudad intrusa"><span>🕵️</span>¿Cuál no es capital?</div>`,
    enunciado: `Tres de estas ciudades son capitales de un país. <b>¿Cuál NO lo es?</b>`,
    opciones,
    pista: null,
    explica: `${bandera(p, "bandera-mini")} <b>${escapar(p.trampa)}</b> está en ${escapar(p.pais)}, pero la capital es <b>${escapar(p.capital)}</b>.${p.nota ? " " + p.nota : ""}<br><span class="sub">Las otras: ${otras.map((x) => `${escapar(x.capital)} (${escapar(x.pais)})`).join(", ")}.</span>`,
  };
}

const JUEGO = {
  titulo: "Capitales del Mundo · Trivia",
  clave: "elefante_capitales_v1",
  etiquetaRango: "Rango alcanzado",
  iconoVida: "✈️",
  iconoHecho: "✔",
  iconoVictoria: "🌐",
  tituloVictoria: "¡Ciudadano del mundo!",
  textoVictoria: "Completaste las 10 etapas y diste la vuelta al planeta sin perderte en ninguna capital. Tu pasaporte está lleno de sellos.",
  coloresConfeti: ["#ffc83d", "#3fa7ff", "#ff6b6b", "#41d39a", "#ffffff"],
  frasesOk: ["¡Correcto!", "¡Exacto!", "¡Muy bien!", "¡Aterrizaje perfecto!", "¡Bien ahí!"],
  frasesMal: ["Incorrecto", "Ups, no era esa", "Destino equivocado", "Casi…"],
  etapas: [
    { icono: "🛫", nombre: "Despegue", sub: "Las capitales que todo el mundo conoce. Ideal para calentar motores." },
    { icono: "🧳", nombre: "Primera escala", sub: "Grandes países de Europa, América y Asia." },
    { icono: "🗺️", nombre: "Viajero frecuente", sub: "Empiezan las trampas clásicas: ¿la capital es la ciudad más famosa?" },
    { icono: "🎒", nombre: "Mochilero", sub: "Ahora las opciones son del mismo continente, y también te damos la ciudad para que adivines el país." },
    { icono: "🌍", nombre: "Trotamundos", sub: "Bálticos, Balcanes, norte de África y microestados." },
    { icono: "🧭", nombre: "Explorador", sub: "Cáucaso, Golfo Pérsico y el corazón de África. Aparecen las ciudades trampa." },
    { icono: "📐", nombre: "Cartógrafo", sub: "Asia Central, el Caribe y capitales que cambiaron de lugar. Llega «la intrusa»." },
    { icono: "🤝", nombre: "Diplomático", sub: "Capitales que pocos saben ubicar. Solo 15 segundos por pregunta." },
    { icono: "🎖️", nombre: "Embajador", sub: "Islas del Pacífico, África occidental y capitales con dos sedes." },
    { icono: "🌐", nombre: "Ciudadano del mundo", sub: "La etapa final: los países más pequeños y remotos. Necesitás 4 aciertos de 5." },
  ],
  textoEtapaSuperada(i) {
    return elegir([
      "Sellaste otra página del pasaporte. Próximo destino a la vista.",
      "Aterrizaje impecable. Abrochate el cinturón para la siguiente escala.",
      "Las aduanas te dejan pasar sin problemas. ¡Seguimos viaje!",
    ], 1)[0];
  },
  generarRonda(i, usadosGlobal, cant) {
    const n = i + 1, usados = new Set(usadosGlobal), out = [];
    for (let q = 0; q < cant; q++) {
      const r = Math.random();
      let tipo = "capital";
      if (n >= 7) tipo = r < 0.5 ? "capital" : r < 0.8 ? "pais" : "intrusa";
      else if (n >= 4) tipo = r < 0.65 ? "capital" : "pais";
      let p;
      if (tipo === "intrusa") p = tomarPais(n, usados, (x) => !!x.trampa);
      if (tipo === "pais") p = tomarPais(n, usados, (x) => !parecidos(x));
      if (!p) { tipo = "capital"; p = tomarPais(n, usados, () => true); }
      usados.add(p.clave);
      out.push(tipo === "capital" ? preguntaCapital(p, n) : tipo === "pais" ? preguntaPais(p, n) : preguntaIntrusa(p, n, usados));
    }
    return out;
  },
};

/* =====================================================================
   MOTOR DE TRIVIA — 10 etapas · El Elefante Económico
   (común a las trivias; cada juego define el objeto JUEGO más arriba)
   ===================================================================== */

const N_ETAPAS = JUEGO.etapas.length;
const PREG_POR_ETAPA = 5;
const VIDAS_INICIALES = 3;
const LETRAS = ["A", "B", "C", "D"];

const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const CLAVE_PARTIDA = JUEGO.clave + "_partida";
const CLAVE_RECORD = JUEGO.clave + "_record";
const CLAVE_SONIDO = JUEGO.clave + "_sonido";

const minimoEtapa = (i) => (i === N_ETAPAS - 1 ? 4 : 3);
const tiempoEtapa = (i) => (i >= 7 ? 15 : 20);
const multiplicador = (i) => 1 + i * 0.15;
const fmt = (n) => Math.round(n).toLocaleString("es-AR");

let estado = null;   // partida en curso (se guarda entre etapas)
let ronda = null;    // etapa en curso
let preg = null;     // pregunta en curso
let reloj = null, finReloj = 0, totalReloj = 1, ultimoSeg = null;
let sonidoOn = LS.get(CLAVE_SONIDO) !== false;

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
let actx = null;
function tono(freq, dur, tipo = "sine", vol = 0.07, delay = 0) {
  if (!sonidoOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + delay;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.03);
  } catch (e) {}
}
const sonar = {
  ok() { tono(660, 0.12, "triangle"); tono(990, 0.2, "triangle", 0.07, 0.1); },
  mal() { tono(196, 0.35, "sawtooth", 0.045); },
  tic() { tono(1250, 0.04, "square", 0.025); },
  etapa() { [523, 659, 784, 1046].forEach((f, i) => tono(f, 0.22, "triangle", 0.06, i * 0.12)); },
  pierde() { [392, 330, 262].forEach((f, i) => tono(f, 0.3, "sawtooth", 0.035, i * 0.2)); },
  comodin() { tono(880, 0.08, "sine", 0.05); tono(1320, 0.1, "sine", 0.05, 0.07); },
};

/* ---------- Pantallas y HUD ---------- */
function pantalla(id) {
  document.querySelectorAll(".pantalla").forEach((p) => p.classList.toggle("activa", p.id === id));
  $("#hud").classList.toggle("oculto", id === "pantalla-inicio" || id === "pantalla-final");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function hud() {
  if (!estado) return;
  const n = Math.min(estado.etapa + 1, N_ETAPAS);
  $("#hud-etapa").innerHTML = `<small>Etapa</small> ${n}<small>/${N_ETAPAS}</small>`;
  let v = "";
  for (let i = 0; i < VIDAS_INICIALES; i++) v += `<span class="vida ${i < estado.vidas ? "" : "perdida"}">${JUEGO.iconoVida}</span>`;
  $("#hud-vidas").innerHTML = v;
  $("#hud-puntos").innerHTML = `${fmt(estado.puntos)} <small>pts</small>`;
  const enJuego = preg && !preg.respondida && $("#pantalla-pregunta").classList.contains("activa");
  const bm = $("#btn-mitad"), bp = $("#btn-pista");
  bm.querySelector("b").textContent = estado.comodines.mitad;
  bp.querySelector("b").textContent = estado.comodines.pista;
  bm.disabled = !enJuego || estado.comodines.mitad <= 0 || preg.usoMitad;
  bp.disabled = !enJuego || estado.comodines.pista <= 0 || preg.usoPista;
  $("#btn-sonido").textContent = sonidoOn ? "🔊" : "🔇";
}

/* ---------- Inicio ---------- */
function mostrarInicio() {
  const guardada = LS.get(CLAVE_PARTIDA);
  const rec = LS.get(CLAVE_RECORD);
  $("#bloque-continuar").classList.toggle("oculto", !guardada);
  if (guardada) {
    $("#txt-continuar").textContent =
      `Tenés una partida guardada en la etapa ${guardada.etapa + 1} con ${fmt(guardada.puntos)} puntos.`;
  }
  $("#txt-record").textContent = rec ? `Tu récord: ${fmt(rec)} puntos` : "";
  pantalla("pantalla-inicio");
}

function nuevaPartida() {
  estado = {
    etapa: 0, vidas: VIDAS_INICIALES, puntos: 0,
    comodines: { mitad: 2, pista: 2 },
    usados: [], aciertos: 0, respondidas: 0, reintento: false,
  };
  LS.set(CLAVE_PARTIDA, estado);
  mostrarMapa();
}

function continuarPartida() {
  estado = LS.get(CLAVE_PARTIDA);
  if (!estado) return nuevaPartida();
  mostrarMapa();
}

/* ---------- Mapa / ruta de etapas ---------- */
function mostrarMapa() {
  preg = null;
  const i = estado.etapa, e = JUEGO.etapas[i];
  $("#ruta").innerHTML = JUEGO.etapas.map((et, k) => {
    const cls = k < i ? "hecho" : k === i ? "actual" : "bloqueado";
    return `<li class="nodo ${cls}" title="Etapa ${k + 1}: ${escapar(et.nombre)}">
      <span class="nodo-icono">${k < i ? JUEGO.iconoHecho : et.icono}</span>
      <span class="nodo-num">${k + 1}</span>
      <span class="nodo-nombre">${et.nombre}</span></li>`;
  }).join("");
  $("#etapa-intro").innerHTML = `
    <div class="intro-icono">${e.icono}</div>
    <p class="intro-num">Etapa ${i + 1} de ${N_ETAPAS}</p>
    <h2>${e.nombre}</h2>
    <p class="intro-sub">${e.sub}</p>
    <ul class="intro-reglas">
      <li><b>${PREG_POR_ETAPA}</b> preguntas</li>
      <li><b>${tiempoEtapa(i)}</b> s por pregunta</li>
      <li>Necesitás <b>${minimoEtapa(i)}</b> aciertos</li>
      <li>Puntos ×<b>${multiplicador(i).toFixed(2).replace(".", ",")}</b></li>
    </ul>
    ${estado.reintento ? `<p class="aviso">Segundo intento: vas a recibir preguntas nuevas.</p>` : ""}
    <button class="btn btn-principal grande" id="btn-etapa">${estado.reintento ? "Reintentar la etapa" : "Comenzar la etapa"}</button>`;
  $("#btn-etapa").onclick = empezarEtapa;
  pantalla("pantalla-mapa");
  hud();
  setTimeout(() => { const a = document.querySelector(".nodo.actual"); if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, 250);
}

/* ---------- Etapa y preguntas ---------- */
function empezarEtapa() {
  const usados = new Set(estado.usados);
  ronda = { preguntas: JUEGO.generarRonda(estado.etapa, usados, PREG_POR_ETAPA), i: 0, aciertos: 0, res: [] };
  mostrarPregunta();
}

function mostrarPregunta() {
  preg = ronda.preguntas[ronda.i];
  preg.respondida = false; preg.usoMitad = false; preg.usoPista = false;
  const i = estado.etapa;
  $("#preg-meta").innerHTML = `<span>Etapa ${i + 1} · Pregunta ${ronda.i + 1} de ${PREG_POR_ETAPA}</span><span class="chip">${preg.cat}</span>`;
  let pts = "";
  for (let k = 0; k < PREG_POR_ETAPA; k++) {
    const r = ronda.res[k];
    pts += `<i class="${r === true ? "bien" : r === false ? "mal" : k === ronda.i ? "ahora" : ""}"></i>`;
  }
  $("#preg-progreso").innerHTML = pts;
  $("#preg-visual").innerHTML = preg.visual || "";
  $("#preg-visual").classList.toggle("oculto", !preg.visual);
  $("#preg-enunciado").innerHTML = preg.enunciado;
  $("#preg-pista").classList.add("oculto");
  $("#opciones").innerHTML = preg.opciones.map((o, k) =>
    `<button class="opcion" data-k="${k}"><span class="tecla">${LETRAS[k]}</span><span class="txt">${o.html}</span></button>`).join("");
  document.querySelectorAll(".opcion").forEach((b) => (b.onclick = () => responder(+b.dataset.k)));
  $("#feedback").classList.add("oculto");
  pantalla("pantalla-pregunta");
  iniciarReloj();
  hud();
}

function iniciarReloj() {
  pararReloj();
  totalReloj = tiempoEtapa(estado.etapa) * 1000;
  finReloj = performance.now() + totalReloj;
  ultimoSeg = null;
  $("#reloj").classList.remove("urgente");
  const paso = () => {
    const rest = Math.max(0, finReloj - performance.now());
    const seg = Math.ceil(rest / 1000);
    $("#reloj-barra").style.width = (100 * rest / totalReloj) + "%";
    $("#reloj-num").textContent = seg;
    $("#reloj").classList.toggle("urgente", seg <= 5);
    if (seg !== ultimoSeg && seg <= 5 && seg > 0) sonar.tic();
    ultimoSeg = seg;
    if (rest <= 0) responder(null);
  };
  paso();
  reloj = setInterval(paso, 100);
}
function pararReloj() { if (reloj) { clearInterval(reloj); reloj = null; } }

function responder(k) {
  if (!preg || preg.respondida) return;
  if (k !== null && preg.opciones[k].eliminada) return;
  preg.respondida = true;
  pararReloj();
  const restante = Math.max(0, finReloj - performance.now()) / 1000;
  const okIdx = preg.opciones.findIndex((o) => o.ok);
  const acierto = k === okIdx;
  document.querySelectorAll(".opcion").forEach((b, j) => {
    b.disabled = true;
    if (j === okIdx) b.classList.add("correcta");
    else if (j === k) b.classList.add("incorrecta");
  });
  estado.respondidas++;
  let titulo, ganados = 0;
  if (acierto) {
    ronda.aciertos++; estado.aciertos++;
    ganados = Math.round((100 + Math.round(restante * 5)) * multiplicador(estado.etapa));
    estado.puntos += ganados;
    titulo = `<span class="fb-ok">${elegir(JUEGO.frasesOk, 1)[0]}</span> <span class="fb-pts">+${fmt(ganados)} pts</span>`;
    sonar.ok();
  } else {
    titulo = k === null ? `<span class="fb-mal">⏱ ¡Se acabó el tiempo!</span>` : `<span class="fb-mal">${elegir(JUEGO.frasesMal, 1)[0]}</span>`;
    sonar.mal();
  }
  ronda.res.push(acierto);
  const fallos = ronda.res.filter((r) => !r).length;
  const sinChance = fallos > PREG_POR_ETAPA - minimoEtapa(estado.etapa);
  const ultima = ronda.i === PREG_POR_ETAPA - 1 || sinChance;
  $("#feedback").innerHTML = `
    <p class="fb-titulo">${titulo}</p>
    <div class="fb-explica">${preg.explica}</div>
    <button class="btn btn-principal" id="btn-siguiente">${ultima ? "Ver resultado de la etapa" : "Siguiente pregunta"} <kbd>↵</kbd></button>`;
  $("#feedback").classList.remove("oculto");
  $("#btn-siguiente").onclick = () => (ultima ? finEtapa() : (ronda.i++, mostrarPregunta()));
  setTimeout(() => $("#feedback").scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
  // actualizar puntitos de progreso
  const dots = document.querySelectorAll("#preg-progreso i");
  if (dots[ronda.i]) dots[ronda.i].className = acierto ? "bien" : "mal";
  hud();
}

/* ---------- Comodines ---------- */
function usarMitad() {
  if (!preg || preg.respondida || preg.usoMitad || estado.comodines.mitad <= 0) return;
  preg.usoMitad = true; estado.comodines.mitad--;
  const malas = preg.opciones.map((o, k) => k).filter((k) => !preg.opciones[k].ok && !preg.opciones[k].eliminada);
  elegir(malas, Math.min(2, malas.length - 1)).forEach(eliminarOpcion);
  sonar.comodin(); hud();
}
function usarPista() {
  if (!preg || preg.respondida || preg.usoPista || estado.comodines.pista <= 0) return;
  preg.usoPista = true; estado.comodines.pista--;
  if (preg.pista) {
    $("#preg-pista").innerHTML = `💡 ${preg.pista}`;
    $("#preg-pista").classList.remove("oculto");
  } else {
    const malas = preg.opciones.map((o, k) => k).filter((k) => !preg.opciones[k].ok && !preg.opciones[k].eliminada);
    if (malas.length > 1) eliminarOpcion(elegir(malas, 1)[0]);
    $("#preg-pista").innerHTML = `💡 Descartamos una opción incorrecta.`;
    $("#preg-pista").classList.remove("oculto");
  }
  sonar.comodin(); hud();
}
function eliminarOpcion(k) {
  preg.opciones[k].eliminada = true;
  const b = document.querySelector(`.opcion[data-k="${k}"]`);
  if (b) { b.classList.add("eliminada"); b.disabled = true; }
}

/* ---------- Fin de etapa ---------- */
function finEtapa() {
  const i = estado.etapa, e = JUEGO.etapas[i];
  const min = minimoEtapa(i);
  ronda.preguntas.forEach((p) => estado.usados.push(...p.claves));
  const total = ronda.res.length;
  let html;
  if (ronda.aciertos >= min) {
    let bonus = 0;
    if (ronda.aciertos === PREG_POR_ETAPA) bonus = Math.round(250 * multiplicador(i));
    estado.puntos += bonus;
    estado.etapa++;
    estado.reintento = false;
    sonar.etapa();
    if (estado.etapa >= N_ETAPAS) return finJuego(true);
    LS.set(CLAVE_PARTIDA, estado);
    html = `
      <div class="sello-grande">${e.icono}</div>
      <p class="intro-num">Etapa ${i + 1} superada</p>
      <h2>${e.nombre}</h2>
      <p class="resumen-num">${ronda.aciertos} de ${PREG_POR_ETAPA} aciertos</p>
      ${bonus ? `<p class="bonus">⭐ ¡Etapa perfecta! +${fmt(bonus)} pts de bonus</p>` : ""}
      <p class="intro-sub">${JUEGO.textoEtapaSuperada(i)}</p>
      <button class="btn btn-principal grande" id="btn-resumen">Seguir a la etapa ${i + 2} →</button>`;
  } else {
    estado.vidas--;
    estado.reintento = true;
    sonar.pierde();
    if (estado.vidas <= 0) return finJuego(false);
    LS.set(CLAVE_PARTIDA, estado);
    html = `
      <div class="sello-grande fallido">${JUEGO.iconoVida}</div>
      <p class="intro-num">Etapa ${i + 1} no superada</p>
      <h2>${e.nombre}</h2>
      <p class="resumen-num">${ronda.aciertos} de ${total} aciertos — necesitabas ${min}</p>
      <p class="intro-sub">Perdiste una vida. Te quedan <b>${estado.vidas}</b>. Vas a repetir la etapa con preguntas nuevas.</p>
      <button class="btn btn-principal grande" id="btn-resumen">Volver a intentarlo</button>`;
  }
  $("#resumen-etapa").innerHTML = html;
  $("#btn-resumen").onclick = mostrarMapa;
  pantalla("pantalla-resumen");
  hud();
}

/* ---------- Fin del juego ---------- */
function finJuego(victoria) {
  preg = null;
  LS.del(CLAVE_PARTIDA);
  const anterior = LS.get(CLAVE_RECORD) || 0;
  const nuevoRecord = estado.puntos > anterior;
  if (nuevoRecord) LS.set(CLAVE_RECORD, estado.puntos);
  const pct = estado.respondidas ? Math.round(100 * estado.aciertos / estado.respondidas) : 0;
  const etapas = victoria ? N_ETAPAS : estado.etapa;
  const rango = etapas > 0 ? JUEGO.etapas[etapas - 1].nombre : "—";
  $("#final").innerHTML = `
    <div class="final-icono">${victoria ? JUEGO.iconoVictoria : "💔"}</div>
    <h2>${victoria ? JUEGO.tituloVictoria : "Fin del juego"}</h2>
    <p class="intro-sub">${victoria ? JUEGO.textoVictoria : `Te quedaste sin vidas en la etapa ${estado.etapa + 1}: «${JUEGO.etapas[estado.etapa].nombre}».`}</p>
    <div class="estadisticas">
      <div><b>${fmt(estado.puntos)}</b><span>puntos</span></div>
      <div><b>${etapas}/${N_ETAPAS}</b><span>etapas</span></div>
      <div><b>${pct}%</b><span>aciertos</span></div>
    </div>
    <p class="rango">${etapas > 0 ? `${JUEGO.etiquetaRango}: <b>${rango}</b>` : ""}</p>
    ${nuevoRecord ? `<p class="bonus">🏅 ¡Nuevo récord personal!</p>` : `<p class="nota">Tu récord: ${fmt(Math.max(anterior, estado.puntos))} puntos</p>`}
    <div class="botones">
      <button class="btn btn-principal grande" id="btn-otra">Jugar de nuevo</button>
      <button class="btn btn-sec" id="btn-compartir">Compartir resultado</button>
    </div>
    <p class="nota" id="txt-compartido"></p>`;
  $("#btn-otra").onclick = nuevaPartida;
  $("#btn-compartir").onclick = () => compartir(victoria, etapas);
  pantalla("pantalla-final");
  if (victoria) confeti();
}

function compartir(victoria, etapas) {
  const txt = victoria
    ? `🏆 Superé las 10 etapas de «${JUEGO.titulo}» con ${fmt(estado.puntos)} puntos. ¿Te animás? ${location.href}`
    : `Llegué a la etapa ${etapas + 1} de 10 en «${JUEGO.titulo}» con ${fmt(estado.puntos)} puntos. ¿Me superás? ${location.href}`;
  if (navigator.share) { navigator.share({ title: JUEGO.titulo, text: txt }).catch(() => {}); return; }
  const ok = () => ($("#txt-compartido").textContent = "¡Copiado al portapapeles!");
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, () => ($("#txt-compartido").textContent = txt));
  else $("#txt-compartido").textContent = txt;
}

function confeti() {
  const c = $("#confeti");
  c.innerHTML = "";
  const colores = JUEGO.coloresConfeti;
  for (let k = 0; k < 90; k++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "vw";
    s.style.background = colores[k % colores.length];
    s.style.animationDelay = Math.random() * 1.2 + "s";
    s.style.animationDuration = 2.4 + Math.random() * 1.8 + "s";
    s.style.transform = `rotate(${rnd(0, 360)}deg)`;
    c.appendChild(s);
  }
  setTimeout(() => (c.innerHTML = ""), 5000);
}

/* ---------- Eventos ---------- */
document.addEventListener("keydown", (ev) => {
  if (!$("#pantalla-pregunta").classList.contains("activa") || !preg) return;
  const k = ev.key.toUpperCase();
  const idx = ["1", "2", "3", "4"].indexOf(k) >= 0 ? +k - 1 : LETRAS.indexOf(k);
  if (!preg.respondida && idx >= 0 && idx < preg.opciones.length) { ev.preventDefault(); responder(idx); }
  else if (preg.respondida && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); const b = $("#btn-siguiente"); if (b) b.click(); }
});

$("#btn-empezar").onclick = () => {
  if (LS.get(CLAVE_PARTIDA) && !confirm("¿Empezar de cero? Se va a borrar la partida guardada.")) return;
  nuevaPartida();
};
$("#btn-continuar").onclick = continuarPartida;
$("#btn-mitad").onclick = usarMitad;
$("#btn-pista").onclick = usarPista;
$("#btn-sonido").onclick = () => { sonidoOn = !sonidoOn; LS.set(CLAVE_SONIDO, sonidoOn); hud(); };
$("#btn-salir").onclick = () => {
  if (!confirm("¿Salir al inicio? La partida queda guardada al comienzo de la etapa actual.")) return;
  pararReloj(); preg = null; mostrarInicio();
};

mostrarInicio();
