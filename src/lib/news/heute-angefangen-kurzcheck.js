// Warteliste 1 (Noah 02.12.2026 «2 warteliste»): the list «Begun» also without a trip card, and a quiet row «Quick check at the bike»
export default {
  title: 'Begun things and a quick check on Today',
  lead: 'What you began is one tap away on Today, and the day before a trip a row reminds you of the quick check at the bike.',
  points: [
    { text: 'Under the line «Continue where you left off» a small pill opens the list «Begun» with every open trip and debrief', go: { href: '#/', where: 'Today, under the line «Continue where you left off», when more than one thing is open.' } },
    { text: 'The day before a trip and on its first day, «Up now» has a quiet row «Quick check at the bike» that opens the quick check of its bike', go: { href: '#/', where: 'Today, «Up now», during the last two days before a trip with a bike.' } },
  ],
  small: [{ box: 'new', text: 'The list «In progress» is now called «Begun»' }],
  test: [
    'Open Today with two or more open trips: under the line «Continue where you left off» a pill says «{n} more»; tap it and the list «Begun» opens.',
    'With a trip tomorrow (with a bike): «Up now» shows «Quick check at the bike»; tap «Start the check» and the quick check of that bike opens.',
    'After the check is done, the row is gone.',
  ],
  since: [],
  ohneBild: 'Both lines only say where on Today the new part stands; no exact place can light up.',
  de: {
    'Begun things and a quick check on Today': 'Angefangenes und ein Kurzcheck auf Heute',
    'What you began is one tap away on Today, and the day before a trip a row reminds you of the quick check at the bike.': 'Was du angefangen hast, ist auf Heute einen Tipp entfernt, und am Tag vor einer Tour erinnert eine Zeile an den Kurzcheck am Velo.',
    'Under the line «Continue where you left off» a small pill opens the list «Begun» with every open trip and debrief': 'Unter der Zeile «Weiter, wo du warst» öffnet eine kleine Pille die Liste «Angefangen» mit jeder offenen Tour und jedem offenen Rückblick',
    'Today, under the line «Continue where you left off», when more than one thing is open.': 'Heute, unter der Zeile «Weiter, wo du warst», wenn mehr als eine Sache offen ist.',
    'The day before a trip and on its first day, «Up now» has a quiet row «Quick check at the bike» that opens the quick check of its bike': 'Am Tag vor einer Tour und an ihrem ersten Tag steht in «Jetzt dran» eine ruhige Zeile «Kurzcheck am Velo», die den Kurzcheck des Velos öffnet',
    'Today, «Up now», during the last two days before a trip with a bike.': 'Heute, «Jetzt dran», in den letzten zwei Tagen vor einer Tour mit Velo.',
    'The list «In progress» is now called «Begun»': 'Die Liste «In Bearbeitung» heisst jetzt «Angefangen»',
    'Open Today with two or more open trips: under the line «Continue where you left off» a pill says «{n} more»; tap it and the list «Begun» opens.': 'Öffne Heute mit zwei oder mehr offenen Touren: Unter der Zeile «Weiter, wo du warst» steht eine Pille «{n} weitere»; tippe darauf, und die Liste «Angefangen» öffnet sich.',
    'With a trip tomorrow (with a bike): «Up now» shows «Quick check at the bike»; tap «Start the check» and the quick check of that bike opens.': 'Mit einer Tour morgen (mit Velo): «Jetzt dran» zeigt «Kurzcheck am Velo»; tippe auf «Check starten», und der Kurzcheck dieses Velos öffnet sich.',
    'After the check is done, the row is gone.': 'Ist der Check gemacht, ist die Zeile weg.',
  },
};
