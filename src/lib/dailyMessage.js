// Mensajes del día: motivación y sabiduría bíblica sobre el dinero,
// el ahorro y la confianza en Dios.

const MESSAGES = [
  { text: "Ahorrar no es negarte lo de hoy: es asegurarte lo de mañana." },
  {
    text: "Tesoro precioso y aceite hay en la casa del sabio; mas el hombre insensato todo lo disipa.",
    source: "Proverbios 21:20",
  },
  { text: "Un poco cada semana pesa más que la suerte de un día." },
  {
    text: "Las riquezas de vanidad disminuirán; pero el que recoge con mano laboriosa las aumenta.",
    source: "Proverbios 13:11",
  },
  { text: "Quien anota lo que gasta, decide lo que gasta." },
  {
    text: "La bendición de Jehová es la que enriquece, y no añade tristeza con ella.",
    source: "Proverbios 10:22",
  },
  { text: "El mejor blindaje contra la inflación es la disciplina, no la prisa." },
  {
    text: "Porque ¿quién de vosotros, queriendo edificar una torre, no se sienta primero y calcula los gastos?",
    source: "Lucas 14:28",
  },
  {
    text: "Antes te acordarás de Jehová tu Dios; porque él te da el poder para hacer las riquezas.",
    source: "Deuteronomio 8:18",
  },
  { text: "Guardar un poco en tiempo de calma es lo que te sostiene en la tormenta." },
  {
    text: "Mejor es lo poco con el temor de Jehová, que el gran tesoro donde hay turbación.",
    source: "Proverbios 15:16",
  },
  {
    text: "Mi Dios, pues, suplirá todo lo que os falta conforme a sus riquezas en gloria en Cristo Jesús.",
    source: "Filipenses 4:19",
  },
  { text: "Pasar por una tasa no cambia tus metas; tu constancia sí." },
  {
    text: "No os hagáis tesoros en la tierra, donde la polilla y el orín corrompen; haceos tesoros en el cielo.",
    source: "Mateo 6:19-20",
  },
  {
    text: "El rico se enseñorea de los pobres, y el que toma prestado es siervo del que presta.",
    source: "Proverbios 22:7",
  },
  { text: "Dividir el gasto en pequeños pasos es lo que hace posibles los grandes montos." },
  {
    text: "Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.",
    source: "Proverbios 16:3",
  },
  {
    text: "Ve a la hormiga, oh perezoso, mira sus caminos y sé sabio: prepara en el verano su comida.",
    source: "Proverbios 6:6-8",
  },
  { text: "Cada bolívar que guardas es una decisión tuya, no del mercado." },
  {
    text: "El que ama el dinero no se saciará de dinero; y el que ama el mucho tener no sacará fruto.",
    source: "Eclesiastés 5:10",
  },
  {
    text: "Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.",
    source: "Mateo 6:33",
  },
  {
    text: "Honra a Jehová con tus bienes, y con las primicias de todos tus frutos.",
    source: "Proverbios 3:9",
  },
  { text: "La calma también se ahorra: gasta menos de lo que ganas y dormirás mejor." },
  {
    text: "El que confía en sus riquezas caerá; mas los justos reverdecerán como ramas.",
    source: "Proverbios 11:28",
  },
  {
    text: "Pero la piedad con contentamiento es gran ganancia; nada trajimos a este mundo y nada podremos sacar.",
    source: "1 Timoteo 6:6-7",
  },
  { text: "El que planifica con cabeza fría compra tranquilidad, no solo cosas." },
  {
    text: "Con sabiduría se edificará la casa, y con prudencia se afirmará.",
    source: "Proverbios 24:3",
  },
  {
    text: "Sean vuestras costumbres sin avaricia, contentos con lo que tenéis ahora.",
    source: "Hebreos 13:5",
  },
  {
    text: "Porque raíz de todos los males es el amor al dinero.",
    source: "1 Timoteo 6:10",
  },
  {
    text: "Mirad las aves del cielo: vuestro Padre celestial las alimenta. ¿No valéis vosotros mucho más?",
    source: "Mateo 6:26",
  },
  { text: "El que ahorra hoy le compra opciones al mañana." },
  {
    text: "No ahorres lo que queda después de gastar; gasta lo que queda después de ahorrar.",
    source: "Warren Buffett",
  },
  {
    text: "El precio es lo que pagas, el valor es lo que recibes.",
    source: "Warren Buffett",
  },
  {
    text: "Regla número uno: nunca perder dinero. Regla número dos: no olvidar la regla número uno.",
    source: "Warren Buffett",
  },
  {
    text: "Alguien está hoy sentado a la sombra porque otro plantó un árbol hace mucho tiempo.",
    source: "Warren Buffett",
  },
  {
    text: "Si compras cosas que no necesitas, pronto tendrás que vender cosas que sí necesitas.",
    source: "Warren Buffett",
  },
  {
    text: "Nuestro período de tenencia favorito es para siempre.",
    source: "Warren Buffett",
  },
  {
    text: "El gran dinero no está en comprar y vender, sino en esperar.",
    source: "Charlie Munger",
  },
  {
    text: "Un centavo ahorrado es un centavo ganado.",
    source: "Benjamin Franklin",
  },
  {
    text: "Cuida de los pequeños gastos: un pequeño agujero basta para hundir un barco.",
    source: "Benjamin Franklin",
  },
  {
    text: "La inversión en conocimiento paga el mejor interés.",
    source: "Benjamin Franklin",
  },
  {
    text: "Nunca gastes tu dinero antes de tenerlo.",
    source: "Thomas Jefferson",
  },
  {
    text: "Vive hoy como nadie para que mañana puedas vivir como todos.",
    source: "Dave Ramsey",
  },
  {
    text: "Conoce bien lo que tienes y sabrás qué hacer con ello.",
    source: "Peter Lynch",
  },
  {
    text: "Invierte en lo que entiendes, lo que puedas explicar en una sola frase.",
    source: "Peter Lynch",
  },
  {
    text: "Nunca inviertas en un negocio que no entiendes.",
    source: "Warren Buffett",
  },
  {
    text: "El riesgo nace de no saber lo que estás haciendo.",
    source: "Warren Buffett",
  },
  {
    text: "No quería lujos: quería independencia. Esa es la verdadera razón para tener dinero.",
    source: "Charlie Munger",
  },
  {
    text: "El dinero es como un brazo o una pierna: úsalo o piérdelo.",
    source: "Henry Ford",
  },
  {
    text: "No tengas miedo de renunciar a lo bueno para ir por lo grandioso.",
    source: "John D. Rockefeller",
  },
  {
    text: "La pereza camina tan despacio que la pobreza la alcanza pronto.",
    source: "Benjamin Franklin",
  },
  {
    text: "El trabajo constante y la frugalidad hacen crecer la fortuna.",
    source: "Benjamin Franklin",
  },
  {
    text: "Un presupuesto es decirle a tu dinero adónde ir, antes de preguntarte dónde se fue.",
    source: "Dave Ramsey",
  },
  {
    text: "Un activo pone dinero en tu bolsillo; un pasivo lo saca.",
    source: "Robert Kiyosaki",
  },
  {
    text: "No trabajes por dinero: haz que el dinero trabaje para ti.",
    source: "Robert Kiyosaki",
  },
  {
    text: "Una parte de todo lo que ganas es tuya para conservarla.",
    source: "George S. Clason",
  },
  {
    text: "Las tasas suben y bajan; tu presupuesto es lo único que controlas al 100%.",
  },
  { text: "Un gasto pequeño repetido todos los días es un gasto grande al final del año." },
  { text: "Comprar por emoción y pagar con intereses es la vía más rápida a perder." },
  { text: "El presupuesto no te quita libertad: te muestra cuánta tienes." },
  { text: "Tener un fondo de emergencia es dormir tranquilo aunque todo suba." },
  { text: "No compares tu gasto con el de otros: compara tu saldo con tu meta." },
  { text: "Cada deuda pagada es un sueldo futuro que te adelantas." },
  { text: "Antes de invertir, pregúntate qué harías si el precio cae a la mitad." },
  { text: "Tu tiempo también es capital: gástalo donde rinda." },
  { text: "Quien separa primero el ahorro y luego gasta, siempre termina con algo." },
  { text: "Comprar barato por ansiedad suele salir más caro que esperar con calma." },
  { text: "El dinero que no sabes dónde está es dinero que ya estás perdiendo." },
  { text: "Cambiar de hábito rinde más que cambiar de tasa." },
  { text: "Aprender a decir «todavía no» es la herramienta financiera más barata." },
];

// Un mensaje nuevo cada vez que se abre la app (se mantiene durante la sesión).
const SESSION_KEY = "acomoesta_message_session";
const LAST_KEY = "acomoesta_message_last";

function pickIndex() {
  let index = Math.floor(Math.random() * MESSAGES.length);
  try {
    const last = Number(localStorage.getItem(LAST_KEY));
    if (MESSAGES.length > 1 && index === last) index = (index + 1) % MESSAGES.length;
    localStorage.setItem(LAST_KEY, String(index));
  } catch {
    // sin almacenamiento: el mensaje aleatorio basta
  }
  return index;
}

export function dailyMessage() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const stored = raw === null ? NaN : Number(raw);
    if (Number.isInteger(stored) && stored >= 0 && stored < MESSAGES.length) {
      return MESSAGES[stored];
    }
  } catch {
    // sin almacenamiento: se elige uno nuevo
  }

  const index = pickIndex();
  try {
    sessionStorage.setItem(SESSION_KEY, String(index));
  } catch {
    // sin almacenamiento: no pasa nada
  }
  return MESSAGES[index];
}

export default dailyMessage;