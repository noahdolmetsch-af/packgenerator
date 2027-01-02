// «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C der Skizze «Tourenplanung: der ideale Ablauf»): eine ruhige Karte auf Heute statt der losen Zeilen, solange keine Tour geplant ist
export default {
  title: 'One idea for today',
  lead: 'While no tour is planned, Today names one idea that fits today, with one button to plan it.',
  points: [
    { text: 'The card «Suggestion of the day» replaces the loose lines for dreams and municipalities: a dream that fits, the dream of the week, a trip tip, a ride to a new municipality or a round from home, by weather, free time and your body', go: { href: '#/', steps: [{ sel: '[data-vorschlag]' }], where: 'Today › under the first cards, while no tour is planned and an idea fits.' } },
    { text: '«Plan it» opens the planner with the name and the day filled in', go: { href: '#/', steps: [{ sel: '[data-vorschlag]' }, { sel: '[data-vorschlag-planen]' }], where: 'Today › «Suggestion of the day» › Plan it.' } },
  ],
  small: [
    { box: 'new', text: '«Not today» puts the card away until tomorrow' },
    { box: 'new', text: 'On a day your numbers ask for rest, the card stays away' },
  ],
  ohneBild: 'The card needs a dream with a trigger or date, the municipalities count of Neuland or a home place, which the fictional data set of the picture tool does not bring.',
  test: [
    'Open Today while no tour is planned and a dream fits (Touren › Träume): the card «Suggestion of the day» stands under the first cards.',
    'Tap «Plan it»: the planner opens with the name and the day filled in.',
    'Tap «Not today»: the card is gone until tomorrow.',
  ],
  since: ['f.vorschlagtag'],
  de: {
    'One idea for today': 'Eine Idee für heute',
    'While no tour is planned, Today names one idea that fits today, with one button to plan it.': 'Solange keine Tour geplant ist, nennt Heute eine Idee, die heute passt, mit einem Knopf zum Planen.',
    'The card «Suggestion of the day» replaces the loose lines for dreams and municipalities: a dream that fits, the dream of the week, a trip tip, a ride to a new municipality or a round from home, by weather, free time and your body': 'Die Karte «Vorschlag des Tages» ersetzt die losen Zeilen zu Träumen und Gemeinden: ein Traum, der passt, der Traum der Woche, ein Ausflugstipp, eine Fahrt in eine neue Gemeinde oder eine Runde ab Zuhause, nach Wetter, freier Zeit und deinem Körper',
    'Today › under the first cards, while no tour is planned and an idea fits.': 'Heute › unter den ersten Karten, solange keine Tour geplant ist und eine Idee passt.',
    '«Plan it» opens the planner with the name and the day filled in': '«Planen» öffnet die Planung mit Name und Tag',
    'Today › «Suggestion of the day» › Plan it.': 'Heute › «Vorschlag des Tages» › Planen.',
    '«Not today» puts the card away until tomorrow': '«Nicht jetzt» legt die Karte bis morgen weg',
    'On a day your numbers ask for rest, the card stays away': 'An einem Tag, an dem deine Zahlen Ruhe verlangen, schweigt die Karte',
    'Open Today while no tour is planned and a dream fits (Touren › Träume): the card «Suggestion of the day» stands under the first cards.': 'Öffne Heute, solange keine Tour geplant ist und ein Traum passt (Touren › Träume): Die Karte «Vorschlag des Tages» steht unter den ersten Karten.',
    'Tap «Plan it»: the planner opens with the name and the day filled in.': 'Tippe auf «Planen»: Die Planung öffnet sich mit Name und Tag.',
    'Tap «Not today»: the card is gone until tomorrow.': 'Tippe auf «Nicht jetzt»: Die Karte ist bis morgen weg.',
  },
};
