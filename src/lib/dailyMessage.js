// Mensajes del día: sabiduría bíblica y reflexiones sobre dinero, consumo e inversión.

const MESSAGES = [
  { text: "Quien ama el dinero, de dinero no se sacia. Quien ama las riquezas nunca tiene suficiente. ¡También esto es vanidad!", source: "Eclesiastés 5:10" },
  { text: "Los que quieren enriquecerse caen en la tentación y se vuelven esclavos de sus muchos deseos. Estos afanes insensatos y dañinos hunden a la gente en la ruina y en la destrucción.", source: "1 Timoteo 6:9" },
  { text: "¡Tengan cuidado! Absténganse de toda avaricia; la vida de una persona no depende de la abundancia de sus bienes.", source: "Lucas 12:15" },
  { text: "Porque el amor al dinero es la raíz de toda clase de males. Por codiciarlo, algunos se han desviado de la fe y se han causado muchísimos sinsabores.", source: "1 Timoteo 6:10" },
  { text: "¿De qué le sirve a uno ganar el mundo entero si se pierde la vida?", source: "Marcos 8:36" },
  { text: "No acumulen para sí tesoros en la tierra, donde la polilla y el óxido destruyen. Más bien, acumulen tesoros en el cielo.", source: "Mateo 6:19-20" },
  { text: "Todo el día se lo pasa codiciando, pero el justo da con generosidad.", source: "Proverbios 21:26" },
  { text: "El dinero mal habido pronto se acaba; quien ahorra, poco a poco se enriquece.", source: "Proverbios 13:11" },
  { text: "No te afanes acumulando riquezas; no te obsesiones con ellas.", source: "Proverbios 23:4" },
  { text: "Nadie puede servir a dos señores. Ustedes no pueden servir a la vez a Dios y a las riquezas.", source: "Mateo 6:24" },
  { text: "Inclina mi corazón hacia tus mandatos y no hacia las ganancias deshonestas.", source: "Salmo 119:36" },
  { text: "Manténganse libres del amor al dinero y conténtense con lo que tienen, porque Dios ha dicho: «Nunca los dejaré; jamás los abandonaré».", source: "Hebreos 13:5" },
  { text: "La bendición del Señor trae riquezas que no vienen acompañadas de tristezas.", source: "Proverbios 10:22" },
  { text: "Honra al Señor con tus riquezas y con los primeros frutos de tus cosechas.", source: "Proverbios 3:9" },
  { text: "Más vale tener poco, con temor del Señor, que muchas riquezas con grandes angustias.", source: "Proverbios 15:16" },
  { text: "Porque donde esté tu tesoro, allí estará también tu corazón.", source: "Mateo 6:21" },
  { text: "Más vale adquirir sabiduría que oro; más vale adquirir inteligencia que plata.", source: "Proverbios 16:16" },
  { text: "Su señor respondió: «¡Hiciste bien, siervo bueno y fiel! En lo poco has sido fiel; te pondré a cargo de mucho más».", source: "Mateo 25:21" },
  { text: "Aleja de mí la falsedad y la mentira; no me des pobreza ni riquezas, sino solo el pan de cada día.", source: "Proverbios 30:8" },
  { text: "Más vale lo poco de un justo que la abundancia de muchos malvados.", source: "Salmo 37:16" },
  { text: "Vale más la buena fama que las muchas riquezas, y la buena reputación más que la plata y el oro.", source: "Proverbios 22:1" },
  { text: "Supongamos que alguno de ustedes quiere construir una torre. ¿Acaso no se sienta primero a calcular el costo para ver si tiene suficiente dinero para terminarla?", source: "Lucas 14:28" },
  { text: "Sé lo que es vivir en la pobreza y lo que es vivir en la abundancia. He aprendido a vivir en todas y cada una de las circunstancias.", source: "Filipenses 4:12" },
  { text: "Más vale tener poco con justicia que ganar mucho con injusticia.", source: "Proverbios 16:8" },
  { text: "Los malvados piden prestado y no pagan, pero los justos dan con generosidad.", source: "Salmo 37:21" },
  { text: "Los ricos son los amos de los pobres; los deudores son esclavos de sus acreedores.", source: "Proverbios 22:7" },
  { text: "La riqueza del rico es su baluarte, y este cree que sus muros son inalcanzables.", source: "Proverbios 18:11" },
  { text: "Me regocijo en el camino de tus mandatos más que en todas las riquezas.", source: "Salmo 119:14" },
  { text: "Las riquezas mal habidas no sirven de nada, pero la justicia libra de la muerte.", source: "Proverbios 10:2" },
  { text: "Donde abundan los bienes, sobra quien se los gaste; ¿y qué saca de esto su dueño, aparte de contemplarlos?", source: "Eclesiastés 5:11" },
  { text: "A quien Dios concede abundancia y riquezas, también concede comer de ellas y disfrutar de sus afanes, pues esto es don de Dios.", source: "Eclesiastés 5:19" },
  { text: "Si compras cosas que no necesitas, pronto tendrás que vender cosas que necesitas.", source: "Warren Buffett" },
  { text: "Cuida de los pequeños gastos; un pequeño agujero hunde un gran barco.", source: "Benjamin Franklin" },
  { text: "Demasiada gente gasta dinero que no ha ganado, para comprar cosas que no quiere, para impresionar a gente que no le cae bien.", source: "Will Rogers" },
  { text: "No es pobre el que tiene poco, sino el que codicia más.", source: "Séneca" },
  { text: "Nunca gastes tu dinero antes de tenerlo.", source: "Thomas Jefferson" },
  { text: "El mercado de valores está lleno de individuos que conocen el precio de todo, pero el valor de nada.", source: "George Daniels" },
  { text: "La paz financiera no es la adquisición de cosas. Es aprender a vivir con menos de lo que ganas, para que puedas devolver el dinero y tener dinero para invertir.", source: "Dave Ramsey" },
  { text: "Hay una gran diferencia entre ganar mucho dinero y ser rico.", source: "Marlene Dietrich" },
  { text: "No es cuánto dinero ganas, sino cuánto dinero conservas, qué tan duro trabaja para ti y para cuántas generaciones lo conservas.", source: "Robert Kiyosaki" },
  { text: "La sabiduría es la organización de la vida; la economía es la organización del presupuesto.", source: "Immanuel Kant" },
  { text: "El interés compuesto es la octava maravilla del mundo. Aquel que lo entiende, lo gana; aquel que no, lo paga.", source: "Albert Einstein" },
  { text: "Alguien está sentado en la sombra hoy porque alguien plantó un árbol hace mucho tiempo.", source: "Warren Buffett" },
  { text: "El principal problema del inversor, e incluso su peor enemigo, es probablemente él mismo.", source: "Benjamin Graham" },
  { text: "¿Cuántos millonarios conoces que se hayan vuelto ricos invirtiendo en cuentas de ahorro?", source: "Robert G. Allen" },
  { text: "Detrás de cada acción hay una empresa. Averigua qué está haciendo.", source: "Peter Lynch" },
  { text: "El gran dinero no está en la compra y la venta, sino en la espera.", source: "Charlie Munger" },
  { text: "No busques la aguja en el pajar. Simplemente compra el pajar.", source: "John Bogle" },
  { text: "Si no estás fallando, no estás superando tus límites, y si no estás superando tus límites, no estás maximizando tu potencial.", source: "Ray Dalio" },
  { text: "Invierte en la preparación, no en la predicción.", source: "Nassim Nicholas Taleb" },
  { text: "La ocupación desplaza a la preocupación, y los problemas, al enfrentarlos, desaparecen.", source: "Carlos Slim" },
  { text: "La riqueza es la capacidad de experimentar plenamente la vida.", source: "Henry David Thoreau" },
  { text: "El dinero es solo una herramienta. Te llevará a donde desees, pero no te reemplazará como el conductor.", source: "Ayn Rand" },
  { text: "Un hombre sabio debería tener dinero en su cabeza, pero no en su corazón.", source: "Jonathan Swift" },
  { text: "Si no sabes cómo ganar dinero mientras duermes, trabajarás hasta que mueras.", source: "Naval Ravikant" },
  { text: "El tiempo es más valioso que el dinero. Puedes obtener más dinero, pero no puedes obtener más tiempo.", source: "Jim Rohn" },
  { text: "El mejor momento para plantar un árbol fue hace 20 años. El segundo mejor momento es ahora.", source: "Proverbio chino" },
  { text: "La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.", source: "Epicteto" },
  { text: "Invertir debería ser más como ver cómo se seca la pintura o ver cómo crece la hierba.", source: "Paul Samuelson" },
  { text: "Hacer dinero requiere asumir riesgos, ser optimista y exponerse. Mantener el dinero requiere lo contrario: humildad y el miedo de que te lo puedan quitar.", source: "Morgan Housel" },
  { text: "El dinero es hermoso cuando se gasta para el bien común, pero es peligroso cuando se acumula por codicia.", source: "Boecio" },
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