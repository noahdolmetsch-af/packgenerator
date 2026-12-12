// Suche und Klappzeilen (Noah «Ja, jetzt reparieren» 12.12.2026, Gesamt-Navigationstest, Funde N-6, N-7, K-1)
export default {
  title: 'Search: the exact name wins',
  lead: 'Type the name of a page or a function and Enter opens exactly that one.',
  points: [
    { text: 'Searching «Stand», «Diese Woche» or «Material» opens that page, not a note or a block that only mentions the word', go: { href: '#/', where: 'Open the search (magnifier or Ctrl+K) and type «Stand».' } },
    { text: 'A function named like your search («Recently deleted», «Connections») stands first and Enter opens it', go: { href: '#/', where: 'Open the search and type «Recently deleted».' } },
  ],
  small: [{ box: 'fixed', text: 'Five folded lines («How it is counted» and four more) have the same arrow on the right as all others' }],
  test: [
    'Open the search and type «Stand»: the first row is the page «Stand» (Analysis); Enter opens it.',
    'Type «Recently deleted»: the first row is the function of that name; Enter opens it, not a trip.',
    'Open Analysis › Week review and look at «How it is counted»: the arrow stands on the right, the row is as high as a button.',
  ],
  since: [],
  de: {
    'Search: the exact name wins': 'Suche: der genaue Name gewinnt',
    'Type the name of a page or a function and Enter opens exactly that one.': 'Tippe den Namen einer Seite oder Funktion, und Enter öffnet genau diese.',
    'Searching «Stand», «Diese Woche» or «Material» opens that page, not a note or a block that only mentions the word': '«Stand», «Diese Woche» oder «Material» suchen öffnet diese Seite, nicht eine Notiz oder einen Baustein, der das Wort nur erwähnt',
    'Open the search (magnifier or Ctrl+K) and type «Stand».': 'Öffne die Suche (Lupe oder Ctrl+K) und tippe «Stand».',
    'A function named like your search («Recently deleted», «Connections») stands first and Enter opens it': 'Eine Funktion, die so heisst wie deine Suche («Zuletzt gelöscht», «Verbindungen»), steht vorn, und Enter öffnet sie',
    'Open the search and type «Recently deleted».': 'Öffne die Suche und tippe «Zuletzt gelöscht».',
    'Five folded lines («How it is counted» and four more) have the same arrow on the right as all others': 'Fünf zugeklappte Zeilen («So gerechnet» und vier weitere) haben denselben Pfeil rechts wie alle anderen',
    'Open the search and type «Stand»: the first row is the page «Stand» (Analysis); Enter opens it.': 'Öffne die Suche und tippe «Stand»: Die erste Zeile ist die Seite «Stand» (Auswerten), Enter öffnet sie.',
    'Type «Recently deleted»: the first row is the function of that name; Enter opens it, not a trip.': 'Tippe «Zuletzt gelöscht»: Die erste Zeile ist die Funktion mit diesem Namen, Enter öffnet sie, nicht eine Tour.',
    'Open Analysis › Week review and look at «How it is counted»: the arrow stands on the right, the row is as high as a button.': 'Öffne Auswerten › Wochenblick und schau «So gerechnet» an: Der Pfeil steht rechts, die Zeile ist so hoch wie ein Knopf.',
  },
};
