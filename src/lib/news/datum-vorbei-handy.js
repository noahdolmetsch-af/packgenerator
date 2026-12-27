// «Datum vorbei» am Handy (Noah 27.12.2026, Thread «Karte Datum vorbei am Handy reparieren»): Karten sauber, Datum änderbar, Skitour zählt erst nach «Ja»
export default {
  title: 'Trip card «Date passed» fits the phone again',
  lead: 'The question «Date passed» and the buttons after «Yes» no longer run over the edge. A trip without an answer keeps its date changeable.',
  points: [
    { text: 'On a phone the card «Date passed. Did you go?» and the three buttons after «Yes» lie inside the screen', go: { href: '#/trips', where: 'On the page of a planned trip whose date has passed.' } },
    { text: 'A planned trip whose date has passed keeps its date: tap the date on the trip page to change it', go: { href: '#/trips', where: 'On the page of a planned trip whose date has passed: tap the date under the title.' } },
    { text: 'A planned ski tour counts as done only after «Yes»: the season numbers and ski days leave it out until then', go: { href: '#/ski', where: 'On the ski page, in the season numbers.' } },
  ],
  small: [],
  test: [
    'Open a planned trip whose date has passed, on a phone: the card «Date passed» fits the screen.',
    'Tap the date under the title: the window to change it opens.',
    'Tap «Yes»: «Fill in the debrief», «Reopen» and «Not done» stay inside the card.',
  ],
  since: [],
  de: {
    'Trip card «Date passed» fits the phone again': 'Karte «Datum vorbei» passt wieder aufs Handy',
    'The question «Date passed» and the buttons after «Yes» no longer run over the edge. A trip without an answer keeps its date changeable.': 'Die Frage «Datum vorbei» und die Knöpfe nach «Ja» laufen nicht mehr über den Rand. Eine Tour ohne Antwort behält ihr änderbares Datum.',
    'On a phone the card «Date passed. Did you go?» and the three buttons after «Yes» lie inside the screen': 'Am Handy liegen die Karte «Datum vorbei. Hat sie stattgefunden?» und die drei Knöpfe nach «Ja» innerhalb des Bildschirms',
    'On the page of a planned trip whose date has passed.': 'Auf der Seite einer geplanten Tour, deren Datum vorbei ist.',
    'A planned trip whose date has passed keeps its date: tap the date on the trip page to change it': 'Eine geplante Tour, deren Datum vorbei ist, behält ihr Datum: Tippe auf der Tour-Seite auf das Datum, um es zu ändern',
    'On the page of a planned trip whose date has passed: tap the date under the title.': 'Auf der Seite einer geplanten Tour, deren Datum vorbei ist: Tippe unter dem Titel auf das Datum.',
    'A planned ski tour counts as done only after «Yes»: the season numbers and ski days leave it out until then': 'Eine geplante Skitour zählt erst nach «Ja» als gemacht: Saison-Zahlen und Skitage lassen sie bis dahin weg',
    'On the ski page, in the season numbers.': 'Auf der Skitouren-Seite, bei den Saison-Zahlen.',
    'Open a planned trip whose date has passed, on a phone: the card «Date passed» fits the screen.': 'Öffne am Handy eine geplante Tour, deren Datum vorbei ist: Die Karte «Datum vorbei» passt auf den Bildschirm.',
    'Tap the date under the title: the window to change it opens.': 'Tippe unter dem Titel auf das Datum: Das Fenster zum Ändern öffnet sich.',
    'Tap «Yes»: «Fill in the debrief», «Reopen» and «Not done» stay inside the card.': 'Tippe auf «Ja»: «Rückblick ausfüllen», «Wieder öffnen» und «Nicht gemacht» bleiben innerhalb der Karte.',
  },
};
