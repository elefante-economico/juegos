/* =====================================================================
   Trivia de Fechas Históricas — 10 etapas (máquina del tiempo)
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
/* Cada era: [hecho (frase nominal), año (negativo = a. C.), dato breve] */
const ERAS = [
  // 1 · Antigüedad
  [
    ["la fundación de Roma, según la tradición", -753, "La leyenda la atribuye a Rómulo; los romanos contaban los años «desde la fundación de la ciudad»."],
    ["la celebración de los primeros Juegos Olímpicos registrados", -776, "Se celebraron en Olimpia, en honor a Zeus, y los griegos usaban las olimpíadas para contar el tiempo."],
    ["la batalla de Maratón", -490, "Los atenienses frenaron la primera invasión persa; de ahí viene el nombre de la carrera."],
    ["la batalla de las Termópilas", -480, "Leónidas y sus espartanos resistieron al ejército de Jerjes en un paso estrecho."],
    ["la muerte de Sócrates", -399, "Condenado por un tribunal ateniense, bebió la cicuta."],
    ["la muerte de Alejandro Magno en Babilonia", -323, "Murió con 32 años, tras crear un imperio que iba de Grecia hasta la India."],
    ["la unificación de China bajo Qin Shi Huang", -221, "Fue el primer emperador de China; su tumba es la del ejército de terracota."],
    ["el cruce de los Alpes por Aníbal", -218, "Al comienzo de la segunda guerra púnica, el cartaginés atravesó los Alpes con elefantes."],
    ["la destrucción de Cartago por Roma", -146, "Fue el final de la tercera guerra púnica: Roma quedó dueña del Mediterráneo occidental."],
    ["el asesinato de Julio César", -44, "Fue apuñalado en el Senado durante los idus de marzo."],
    ["la batalla de Accio (Actium)", -31, "Octavio derrotó a Marco Antonio y Cleopatra y quedó como único dueño de Roma."],
    ["la erupción del Vesubio que sepultó Pompeya", 79, "La ceniza conservó la ciudad casi intacta; Plinio el Joven describió la erupción."],
    ["el Edicto de Milán", 313, "Constantino y Licinio establecieron la tolerancia religiosa hacia los cristianos."],
    ["la división definitiva del Imperio romano en Oriente y Occidente", 395, "A la muerte de Teodosio, el imperio quedó repartido entre sus hijos Arcadio y Honorio."],
    ["el saqueo de Roma por los visigodos de Alarico", 410, "Fue la primera vez en ocho siglos que un enemigo extranjero tomaba la ciudad."],
    ["la caída del Imperio romano de Occidente", 476, "Odoacro depuso a Rómulo Augústulo, el último emperador de Occidente."],
  ],
  // 2 · Edad Media
  [
    ["la Hégira de Mahoma de La Meca a Medina", 622, "Marca el año 1 del calendario islámico."],
    ["el comienzo de la conquista musulmana de la península ibérica", 711, "Tras la batalla de Guadalete se inició casi ocho siglos de presencia musulmana."],
    ["la batalla de Poitiers", 732, "Carlos Martel frenó el avance musulmán en el reino franco."],
    ["la coronación de Carlomagno como emperador", 800, "El papa León III lo coronó en Roma el día de Navidad."],
    ["el Gran Cisma entre la Iglesia de Oriente y la de Occidente", 1054, "Se separaron la Iglesia católica romana y la ortodoxa."],
    ["la batalla de Hastings", 1066, "Guillermo el Conquistador inició la conquista normanda de Inglaterra."],
    ["la fundación de la Universidad de Bolonia, según la tradición", 1088, "Se la considera la universidad más antigua del mundo occidental en funcionamiento."],
    ["la convocatoria de la Primera Cruzada", 1095, "El papa Urbano II la proclamó en el concilio de Clermont."],
    ["la toma de Jerusalén por los cruzados", 1099, "Fue el resultado de la Primera Cruzada y dio origen al Reino de Jerusalén."],
    ["la proclamación de Temujín como Gengis Kan", 1206, "Unificó a las tribus mongolas y fundó el mayor imperio terrestre de la historia."],
    ["la batalla de las Navas de Tolosa", 1212, "La victoria cristiana fue decisiva en la Reconquista."],
    ["la firma de la Carta Magna", 1215, "El rey Juan sin Tierra aceptó límites a su poder frente a los barones ingleses."],
    ["el comienzo de la guerra de los Cien Años", 1337, "Enfrentó a Inglaterra y Francia; en realidad duró 116 años."],
    ["la llegada de la peste negra a Europa", 1347, "Entró por los puertos del Mediterráneo y mató a cerca de un tercio de los europeos."],
    ["la muerte de Juana de Arco en la hoguera", 1431, "Fue quemada en Ruan, acusada de herejía; siglos después sería canonizada."],
    ["la caída de Constantinopla en manos otomanas", 1453, "Mehmed II puso fin al Imperio bizantino; muchos historiadores cierran aquí la Edad Media."],
  ],
  // 3 · Descubrimientos y Renacimiento
  [
    ["la toma de Granada por los Reyes Católicos", 1492, "Boabdil entregó la ciudad el 2 de enero: terminó la Reconquista."],
    ["la llegada de Cristóbal Colón a América", 1492, "Desembarcó el 12 de octubre en una isla de las Bahamas que llamó San Salvador."],
    ["la firma del Tratado de Tordesillas", 1494, "Castilla y Portugal se repartieron las tierras por descubrir con una línea imaginaria."],
    ["la llegada de Vasco da Gama a la India", 1498, "Abrió la ruta marítima a Asia rodeando África."],
    ["la llegada de Pedro Álvares Cabral a Brasil", 1500, "Reclamó el territorio para la corona portuguesa."],
    ["la publicación de las 95 tesis de Lutero", 1517, "Fue el punto de partida de la Reforma protestante."],
    ["la caída de Tenochtitlan", 1521, "Las tropas de Hernán Cortés y sus aliados indígenas tomaron la capital mexica."],
    ["el regreso de Elcano tras la primera vuelta al mundo", 1522, "La nao Victoria volvió a Sanlúcar con 18 sobrevivientes; Magallanes había muerto en Filipinas."],
    ["la captura de Atahualpa en Cajamarca", 1532, "Francisco Pizarro apresó al inca y comenzó la conquista del Perú."],
    ["la primera fundación de Buenos Aires por Pedro de Mendoza", 1536, "La ciudad fue abandonada pocos años después."],
    ["la publicación de «Sobre las revoluciones de las esferas celestes» de Copérnico", 1543, "Planteó que la Tierra gira alrededor del Sol."],
    ["el inicio del Concilio de Trento", 1545, "Fue la respuesta de la Iglesia católica a la Reforma: la Contrarreforma."],
    ["la batalla de Lepanto", 1571, "La Liga Santa venció a la flota otomana; Cervantes perdió allí la movilidad de una mano."],
    ["la segunda fundación de Buenos Aires por Juan de Garay", 1580, "Es la fundación definitiva de la ciudad."],
    ["la adopción del calendario gregoriano", 1582, "Para corregir el desfase se saltaron diez días: del 4 de octubre se pasó al 15."],
    ["la derrota de la Armada Invencible", 1588, "La flota de Felipe II fracasó en su intento de invadir Inglaterra."],
  ],
  // 4 · Siglos XVII y XVIII
  [
    ["la fundación de la Compañía Neerlandesa de las Indias Orientales", 1602, "Se la considera la primera gran sociedad anónima con acciones negociables."],
    ["la publicación de la primera parte del Quijote", 1605, "Miguel de Cervantes la publicó en Madrid; la segunda parte salió en 1615."],
    ["la muerte de Cervantes y de Shakespeare", 1616, "Murieron con pocos días de diferencia, en abril de ese año."],
    ["la llegada del Mayflower a América del Norte", 1620, "Los «padres peregrinos» fundaron la colonia de Plymouth."],
    ["la condena de Galileo por la Inquisición", 1633, "Fue obligado a abjurar de la teoría heliocéntrica."],
    ["el estallido de la burbuja de los tulipanes en Holanda", 1637, "Es considerada una de las primeras burbujas especulativas de la historia."],
    ["la Paz de Westfalia", 1648, "Terminó la guerra de los Treinta Años y nació el sistema moderno de Estados soberanos."],
    ["la ejecución del rey Carlos I de Inglaterra", 1649, "Tras la guerra civil, Inglaterra pasó a ser una república bajo Cromwell."],
    ["el gran incendio de Londres", 1666, "Destruyó buena parte de la ciudad medieval durante cuatro días."],
    ["la publicación de los «Principia» de Newton", 1687, "Allí formuló las leyes del movimiento y la gravitación universal."],
    ["la fundación del Banco de Inglaterra", 1694, "Nació para financiar la guerra contra Francia y es uno de los bancos centrales más antiguos."],
    ["el terremoto de Lisboa", 1755, "Seguido de un tsunami e incendios, destruyó la ciudad y conmovió a los filósofos de la Ilustración."],
    ["la patente de la máquina de vapor mejorada de James Watt", 1769, "Su condensador separado hizo mucho más eficiente la máquina y empujó la Revolución industrial."],
    ["la declaración de independencia de los Estados Unidos", 1776, "Se aprobó el 4 de julio en Filadelfia."],
    ["la publicación de «La riqueza de las naciones» de Adam Smith", 1776, "Es considerada la obra fundacional de la economía moderna."],
    ["la creación del Virreinato del Río de la Plata", 1776, "Buenos Aires pasó a ser su capital."],
    ["la firma de la Constitución de los Estados Unidos", 1787, "Es la constitución escrita más antigua todavía vigente."],
  ],
  // 5 · Era de las revoluciones
  [
    ["la toma de la Bastilla", 1789, "Ocurrió el 14 de julio y simboliza el inicio de la Revolución francesa."],
    ["la ejecución de Luis XVI", 1793, "El rey fue guillotinado en París tras ser juzgado por la Convención."],
    ["la coronación de Napoleón como emperador", 1804, "Se coronó a sí mismo en Notre Dame, en presencia del papa."],
    ["la batalla de Trafalgar", 1805, "La flota británica de Nelson venció a la franco-española; Nelson murió en combate."],
    ["la primera invasión inglesa al Río de la Plata", 1806, "Los británicos tomaron Buenos Aires y fueron expulsados semanas después."],
    ["el levantamiento del 2 de mayo en Madrid", 1808, "El pueblo madrileño se alzó contra las tropas francesas: comenzó la guerra de la Independencia."],
    ["la Revolución de Mayo en Buenos Aires", 1810, "El 25 de mayo se formó la Primera Junta de gobierno."],
    ["el Grito de Dolores en México", 1810, "El cura Miguel Hidalgo llamó a levantarse contra el gobierno virreinal."],
    ["la promulgación de la Constitución de Cádiz", 1812, "Fue llamada «la Pepa» porque se aprobó el día de San José."],
    ["la batalla de Waterloo", 1815, "Fue la derrota definitiva de Napoleón."],
    ["la declaración de la independencia argentina en Tucumán", 1816, "El Congreso la proclamó el 9 de julio."],
    ["el cruce de los Andes por el ejército de San Martín", 1817, "Culminó con la victoria de Chacabuco, en Chile."],
    ["la independencia de Brasil", 1822, "El príncipe Pedro proclamó la independencia y se convirtió en emperador."],
    ["la proclamación de la Doctrina Monroe", 1823, "«América para los americanos»: EE. UU. advirtió a Europa contra nuevas intervenciones."],
    ["la batalla de Ayacucho", 1824, "Selló la independencia de la América del Sur española."],
    ["la inauguración del ferrocarril Liverpool-Mánchester", 1830, "Fue el primer ferrocarril interurbano de pasajeros con locomotoras de vapor."],
    ["la publicación del «Manifiesto comunista»", 1848, "Marx y Engels lo publicaron el mismo año de las revoluciones europeas."],
  ],
  // 6 · Siglo XIX industrial
  [
    ["la batalla de Caseros", 1852, "Urquiza derrotó a Rosas, que partió al exilio en Inglaterra."],
    ["la sanción de la Constitución argentina", 1853, "Fue redactada por el Congreso reunido en Santa Fe."],
    ["la publicación de «El origen de las especies» de Darwin", 1859, "Explicó la evolución por selección natural."],
    ["el inicio de la guerra de Secesión estadounidense", 1861, "Enfrentó a los estados del norte con los confederados del sur."],
    ["el asesinato de Abraham Lincoln", 1865, "Fue baleado en un teatro de Washington pocos días después del fin de la guerra."],
    ["la inauguración del canal de Suez", 1869, "Unió el Mediterráneo con el mar Rojo y acortó la ruta a Asia."],
    ["la proclamación del Imperio alemán en Versalles", 1871, "Culminó la unificación de Alemania bajo Prusia y Bismarck."],
    ["la patente del teléfono de Graham Bell", 1876, "La disputa por la invención con otros inventores siguió durante años."],
    ["la abolición de la esclavitud en Brasil", 1888, "La Ley Áurea convirtió a Brasil en el último país de América en abolirla."],
    ["la inauguración de la torre Eiffel", 1889, "Se construyó para la Exposición Universal de París."],
    ["los primeros Juegos Olímpicos modernos", 1896, "Se celebraron en Atenas, impulsados por Pierre de Coubertin."],
    ["la guerra hispano-estadounidense", 1898, "España perdió Cuba, Puerto Rico y Filipinas."],
    ["la primera entrega de los Premios Nobel", 1901, "Se financian con la fortuna del inventor de la dinamita, Alfred Nobel."],
    ["el primer vuelo de los hermanos Wright", 1903, "Duró 12 segundos en Kitty Hawk, Carolina del Norte."],
    ["la publicación de la relatividad especial de Einstein", 1905, "Fue su «año milagroso»: publicó cuatro artículos que cambiaron la física."],
    ["el lanzamiento del Ford Modelo T", 1908, "La producción en cadena lo convirtió en el primer auto masivo."],
    ["el comienzo de la Revolución mexicana", 1910, "Francisco Madero llamó a levantarse contra Porfirio Díaz."],
    ["el hundimiento del Titanic", 1912, "Chocó con un iceberg en su viaje inaugural; murieron unas 1.500 personas."],
    ["la sanción de la Ley Sáenz Peña", 1912, "Estableció en Argentina el voto secreto y obligatorio para los varones."],
  ],
  // 7 · Guerras mundiales
  [
    ["el asesinato del archiduque Francisco Fernando en Sarajevo", 1914, "Fue la chispa que desató la Primera Guerra Mundial."],
    ["la Revolución rusa de Octubre", 1917, "Los bolcheviques de Lenin tomaron el poder en Petrogrado."],
    ["el armisticio que terminó la Primera Guerra Mundial", 1918, "Se firmó el 11 de noviembre en un vagón de tren, en Compiègne."],
    ["la firma del Tratado de Versalles", 1919, "Impuso duras reparaciones a Alemania; Keynes lo criticó en «Las consecuencias económicas de la paz»."],
    ["el descubrimiento de la penicilina por Alexander Fleming", 1928, "Notó que un hongo había matado las bacterias de una placa de cultivo."],
    ["el crac de la Bolsa de Wall Street", 1929, "El «jueves negro» de octubre dio inicio a la Gran Depresión."],
    ["el primer Mundial de fútbol", 1930, "Se jugó en Uruguay, que fue el campeón al vencer a Argentina en la final."],
    ["la proclamación de la Segunda República española", 1931, "Alfonso XIII partió al exilio tras las elecciones municipales."],
    ["la llegada de Hitler a la cancillería alemana", 1933, "Fue nombrado canciller en enero y en pocos meses instauró la dictadura."],
    ["el comienzo de la Guerra Civil española", 1936, "Se inició con el levantamiento militar del 18 de julio."],
    ["la publicación de la «Teoría general» de Keynes", 1936, "Fundó la macroeconomía moderna y cambió la política económica de posguerra."],
    ["la invasión alemana de Polonia", 1939, "El 1 de septiembre comenzó la Segunda Guerra Mundial."],
    ["el ataque japonés a Pearl Harbor", 1941, "Llevó a Estados Unidos a entrar en la Segunda Guerra Mundial."],
    ["el desembarco de Normandía", 1944, "El «Día D», 6 de junio, los Aliados abrieron un frente en Francia."],
    ["la conferencia de Bretton Woods", 1944, "Allí se crearon el FMI y el Banco Mundial, y un sistema de tipos de cambio fijos atados al dólar."],
    ["las bombas atómicas sobre Hiroshima y Nagasaki", 1945, "Fueron lanzadas en agosto, días antes de la rendición de Japón."],
    ["la fundación de las Naciones Unidas", 1945, "La Carta de la ONU entró en vigor el 24 de octubre."],
  ],
  // 8 · Guerra Fría
  [
    ["la independencia de la India", 1947, "Fue acompañada por la partición con Pakistán."],
    ["la Declaración Universal de los Derechos Humanos", 1948, "La Asamblea General de la ONU la aprobó en París el 10 de diciembre."],
    ["la fundación de la OTAN", 1949, "Doce países firmaron el Tratado del Atlántico Norte en Washington."],
    ["la proclamación de la República Popular China", 1949, "Mao Zedong la proclamó en Pekín el 1 de octubre."],
    ["el lanzamiento del Sputnik", 1957, "La URSS puso en órbita el primer satélite artificial y comenzó la carrera espacial."],
    ["la firma del Tratado de Roma", 1957, "Creó la Comunidad Económica Europea, antecesora de la Unión Europea."],
    ["el triunfo de la Revolución cubana", 1959, "Fidel Castro entró en La Habana tras la huida de Batista."],
    ["la construcción del Muro de Berlín", 1961, "Separó Berlín Este y Berlín Oeste durante 28 años."],
    ["la crisis de los misiles en Cuba", 1962, "Durante trece días el mundo estuvo al borde de una guerra nuclear."],
    ["el asesinato de John F. Kennedy", 1963, "Fue baleado en Dallas el 22 de noviembre."],
    ["la llegada del ser humano a la Luna", 1969, "Neil Armstrong y Buzz Aldrin caminaron sobre la Luna con el Apolo 11."],
    ["el fin de la convertibilidad del dólar en oro", 1971, "Nixon cerró la «ventanilla del oro» y terminó el sistema de Bretton Woods."],
    ["la crisis del petróleo por el embargo de la OPEP", 1973, "El precio del crudo se cuadruplicó en pocos meses."],
    ["el golpe de Estado en Chile", 1973, "El 11 de septiembre las Fuerzas Armadas derrocaron a Salvador Allende."],
    ["la muerte de Francisco Franco", 1975, "Abrió paso a la Transición española."],
    ["el golpe de Estado que dio inicio a la última dictadura argentina", 1976, "Ocurrió el 24 de marzo; la dictadura duró hasta 1983."],
    ["la aprobación de la Constitución española", 1978, "Se ratificó en referéndum el 6 de diciembre."],
    ["la guerra de Malvinas", 1982, "Enfrentó a Argentina y el Reino Unido entre abril y junio."],
    ["la vuelta de la democracia en Argentina", 1983, "Raúl Alfonsín asumió la presidencia el 10 de diciembre."],
    ["el accidente nuclear de Chernóbil", 1986, "Fue el peor accidente nuclear de la historia, en la actual Ucrania."],
    ["la caída del Muro de Berlín", 1989, "La noche del 9 de noviembre los berlineses empezaron a cruzar libremente."],
    ["la disolución de la Unión Soviética", 1991, "Gorbachov renunció el 25 de diciembre y la URSS dejó de existir."],
  ],
  // 9 · Mundo contemporáneo
  [
    ["los Juegos Olímpicos de Barcelona", 1992, "Transformaron la ciudad y abrieron su frente marítimo."],
    ["la firma del Tratado de Maastricht", 1992, "Creó la Unión Europea y fijó el camino hacia el euro."],
    ["la llegada de Nelson Mandela a la presidencia de Sudáfrica", 1994, "Fue el primer presidente elegido en elecciones plenamente democráticas tras el apartheid."],
    ["la presentación de la oveja Dolly", 1997, "Fue el primer mamífero clonado a partir de una célula adulta."],
    ["la fundación de Google", 1998, "Larry Page y Sergey Brin la crearon en un garaje de California."],
    ["el nacimiento del euro como moneda", 1999, "Comenzó a usarse en transferencias y mercados; los billetes llegaron tres años después."],
    ["el lanzamiento de Wikipedia", 2001, "Nació en enero como un proyecto de enciclopedia libre y colaborativa."],
    ["los atentados del 11 de septiembre en Estados Unidos", 2001, "Cayeron las Torres Gemelas de Nueva York."],
    ["el «corralito» en Argentina", 2001, "Se restringió la extracción de depósitos bancarios y estalló la crisis de diciembre."],
    ["la entrada en circulación de los billetes y monedas de euro", 2002, "Desde el 1 de enero, 12 países cambiaron sus monedas nacionales."],
    ["la presentación del primer iPhone", 2007, "Steve Jobs lo presentó en enero y cambió la industria de los teléfonos."],
    ["la quiebra de Lehman Brothers", 2008, "Fue el momento más dramático de la crisis financiera global."],
    ["la publicación del documento técnico de Bitcoin", 2008, "Lo firmó Satoshi Nakamoto, cuya identidad sigue siendo un misterio."],
    ["la elección del papa Francisco", 2013, "Jorge Bergoglio fue el primer papa latinoamericano."],
    ["la firma del Acuerdo de París sobre el clima", 2015, "Casi todos los países se comprometieron a limitar el calentamiento global."],
    ["el referéndum del Brexit", 2016, "El Reino Unido votó salir de la Unión Europea; la salida se concretó en 2020."],
    ["la primera fotografía de un agujero negro", 2019, "El Event Horizon Telescope mostró el agujero negro de la galaxia M87."],
    ["la declaración de la pandemia de coronavirus por la OMS", 2020, "La OMS la declaró pandemia el 11 de marzo."],
    ["el lanzamiento del telescopio espacial James Webb", 2021, "Despegó el 25 de diciembre desde la Guayana Francesa."],
    ["la tercera Copa del Mundo de Argentina", 2022, "Ganó la final a Francia por penales en Catar."],
    ["el lanzamiento de ChatGPT", 2022, "Llegó a 100 millones de usuarios en unos dos meses."],
    ["la elección del papa León XIV", 2025, "Robert Prevost fue el primer papa nacido en Estados Unidos."],
  ],
];

const HECHOS = [];
ERAS.forEach((era, i) => era.forEach(([e, y, dato], k) => HECHOS.push({ e, y, dato, era: i, clave: `h:${i}:${k}` })));

// conSufijo: en preguntas donde se mezclan años a. C. y d. C., todos llevan su sufijo
const formatoAnio = (y, conSufijo = false) => (y < 0 ? `${-y} a. C.` : (conSufijo || y < 100) ? `${y} d. C.` : String(y));
const frase = (t) => (t.endsWith(".") ? t : t + ".");
const ANIO_MAX = 2025;

// Amplitud de los distractores por etapa: cuanto más avanza, más cerca están los años
const AMPLITUD = [240, 120, 40, 30, 14, 12, 7, 8, 6, 3];

function aniosFalsos(y, amp) {
  const sep = Math.max(1, Math.round(amp / 5));
  const elegidos = [y];
  let intentos = 0;
  while (elegidos.length < 4 && intentos++ < 500) {
    let d = rnd(-amp, amp);
    if (d === 0) continue;
    let c = y + d;
    if (y > 0 && c <= 0) continue;           // no cruzar a a. C. si el hecho es d. C.
    if (c === 0 || c > ANIO_MAX) continue;
    if (elegidos.some((x) => Math.abs(x - c) < sep)) continue;
    elegidos.push(c);
  }
  let k = 1;
  while (elegidos.length < 4) { const c = y + k * (k % 2 ? 1 : -1) * sep; if (!elegidos.includes(c) && c !== 0 && c <= ANIO_MAX) elegidos.push(c); k++; }
  return elegidos.slice(1);
}

// Pista: un umbral que deja en pie la correcta y una sola opción incorrecta
function pistaUmbral(correcto, opciones) {
  const s = opciones.slice().sort((a, b) => a - b);
  const idx = s.indexOf(correcto);
  const gap = s[2] - s[1];
  const suf = s[0] < 0;
  if (idx <= 1) return frase(`Ocurrió antes del año ${formatoAnio(s[1] + Math.ceil(gap / 2), suf)}`);
  return frase(`Ocurrió después del año ${formatoAnio(s[1] + Math.floor(gap / 2), suf)}`);
}

function poolEra(i, usados, filtro = () => true) {
  const libres = HECHOS.filter((h) => (i === 9 || h.era === i) && !usados.has(h.clave) && filtro(h));
  return libres.length ? libres : HECHOS.filter((h) => (i === 9 || h.era === i) && filtro(h));
}

function preguntaAnio(h, i) {
  const falsos = aniosFalsos(h.y, AMPLITUD[i]);
  const todos = [h.y, ...falsos];
  return {
    claves: [h.clave], cat: ETAPAS_FECHAS[h.era].corto,
    visual: `<div class="tarjeta-hecho">${mayus(h.e)}</div>`,
    enunciado: `¿En qué año ocurrió?`,
    opciones: barajar(todos.map((y) => ({ html: formatoAnio(y, todos.some((t) => t < 0)), ok: y === h.y }))),
    pista: pistaUmbral(h.y, todos),
    explica: `<b>${mayus(h.e)}</b>: ${frase(formatoAnio(h.y))} ${h.dato}`,
  };
}

function preguntaQueOcurrio(h, i) {
  const ventana = i === 9 ? 40 : 1e9;
  const otros = barajar(HECHOS.filter((x) => (i === 9 || x.era === h.era) && x.y !== h.y && Math.abs(x.y - h.y) <= ventana && x !== h));
  const malos = [];
  for (const x of otros) { if (malos.length === 3) break; if (!malos.some((m) => m.y === x.y)) malos.push(x); }
  if (malos.length < 3) return preguntaAnio(h, i);
  return {
    claves: [h.clave], cat: ETAPAS_FECHAS[h.era].corto,
    visual: `<div class="anio-grande">${formatoAnio(h.y).split("").map((c) => (c === " " ? "<i class='esp'></i>" : `<span>${c}</span>`)).join("")}</div>`,
    enunciado: `¿Qué ocurrió en este año?`,
    opciones: barajar([{ html: mayus(h.e), ok: true }, ...malos.map((x) => ({ html: mayus(x.e), ok: false }))]),
    pista: null,
    explica: `<b>${formatoAnio(h.y)}</b>: ${frase(h.e)} ${h.dato}<br><span class="sub">Las otras: ${malos.map((x) => `${x.e} (${formatoAnio(x.y)})`).join("; ")}.</span>`,
  };
}

function preguntaPrimero(h, i) {
  const ventana = i === 9 ? 60 : 1e9;
  const cand = barajar(HECHOS.filter((x) => (i === 9 || x.era === h.era) && x !== h && Math.abs(x.y - h.y) <= ventana));
  const grupo = [h];
  for (const x of cand) { if (grupo.length === 4) break; if (!grupo.some((g) => g.y === x.y)) grupo.push(x); }
  if (grupo.length < 4) return preguntaAnio(h, i);
  const orden = grupo.slice().sort((a, b) => a.y - b.y);
  const primero = orden[0];
  return {
    claves: [h.clave], cat: "Línea de tiempo",
    visual: `<div class="tarjeta-hecho reloj-arena">⏳ Ordená mentalmente la línea de tiempo</div>`,
    enunciado: `¿Cuál de estos hechos ocurrió <b>primero</b>?`,
    opciones: barajar(grupo.map((x) => ({ html: mayus(x.e), ok: x === primero }))),
    pista: null,
    explica: `El orden correcto es:<ol class="orden">${orden.map((x) => `<li><b>${formatoAnio(x.y)}</b> · ${mayus(x.e)}</li>`).join("")}</ol>`,
  };
}

const ETAPAS_FECHAS = [
  { icono: "🏛️", nombre: "Antigüedad", corto: "Antigüedad", sub: "Griegos, romanos y los primeros imperios, hasta la caída de Roma en el 476." },
  { icono: "🏰", nombre: "Edad Media", corto: "Edad Media", sub: "Del islam a las cruzadas, la peste negra y la caída de Constantinopla." },
  { icono: "⛵", nombre: "Descubrimientos y Renacimiento", corto: "Siglos XV-XVI", sub: "Colón, Magallanes, Lutero y Copérnico. Aparece la pregunta inversa: te damos el año." },
  { icono: "📜", nombre: "Siglos XVII y XVIII", corto: "Siglos XVII-XVIII", sub: "Newton, la Ilustración, las primeras burbujas y el nacimiento de la economía moderna." },
  { icono: "⚔️", nombre: "Era de las revoluciones", corto: "1789-1850", sub: "De la Bastilla a las independencias americanas." },
  { icono: "🚂", nombre: "El siglo del vapor", corto: "1850-1913", sub: "Ferrocarriles, inventos y nuevas naciones. Llega la línea de tiempo: ¿qué pasó primero?" },
  { icono: "🪖", nombre: "Guerras mundiales", corto: "1914-1945", sub: "Dos guerras, una revolución y la Gran Depresión, con los años muy cerca entre sí." },
  { icono: "🚀", nombre: "Guerra Fría", corto: "1946-1991", sub: "La carrera espacial, el muro y las dictaduras. Solo 15 segundos por pregunta." },
  { icono: "🌐", nombre: "El mundo de hoy", corto: "1992-hoy", sub: "Del euro a ChatGPT: la historia que vivimos." },
  { icono: "⌛", nombre: "Gran final", corto: "Todas las épocas", sub: "Mezcla de todas las épocas con los años casi pegados. Necesitás 4 aciertos de 5." },
];

const JUEGO = {
  titulo: "Fechas Históricas · Trivia",
  clave: "elefante_fechas_v1",
  etiquetaRango: "Época alcanzada",
  iconoVida: "⏳",
  iconoHecho: "✔",
  iconoVictoria: "🏆",
  tituloVictoria: "¡Dueño del tiempo!",
  textoVictoria: "Recorriste 2.800 años de historia en la máquina del tiempo y volviste al presente sin un solo desvío.",
  coloresConfeti: ["#d9a441", "#f3e4c0", "#8c3b2a", "#3f7a6b", "#ffffff"],
  frasesOk: ["¡Correcto!", "¡Exacto!", "¡Muy bien!", "¡En el año justo!", "¡Bien ahí!"],
  frasesMal: ["Incorrecto", "Ups, no era esa fecha", "La máquina se desvió", "Casi…"],
  etapas: ETAPAS_FECHAS,
  textoEtapaSuperada(i) {
    return elegir([
      "La máquina del tiempo calienta motores para saltar a la próxima época.",
      "Los engranajes giran: siguiente parada en la historia.",
      "Ajustá el dial: nos vamos unos siglos (o unas décadas) hacia adelante.",
    ], 1)[0];
  },
  generarRonda(i, usadosGlobal, cant) {
    const usados = new Set(usadosGlobal), out = [];
    for (let q = 0; q < cant; q++) {
      const r = Math.random();
      let tipo = "anio";
      if (i === 9) tipo = r < 0.45 ? "anio" : r < 0.75 ? "primero" : "ocurrio";
      else if (i >= 5) tipo = r < 0.6 ? "anio" : r < 0.8 ? "ocurrio" : "primero";
      else if (i >= 2) tipo = r < 0.75 ? "anio" : "ocurrio";
      const h = elegir(poolEra(i, usados), 1)[0];
      usados.add(h.clave);
      out.push(tipo === "anio" ? preguntaAnio(h, i) : tipo === "ocurrio" ? preguntaQueOcurrio(h, i) : preguntaPrimero(h, i));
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
