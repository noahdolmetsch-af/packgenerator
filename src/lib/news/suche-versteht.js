// «Suche verbessern und mit KI verknüpfen» (Noah «1b 2b 3a 4b 5a» 19.12.2026): die Suche versteht Sätze, zeigt ähnliche Treffer,
// neue Antworten, Suche nach Bedeutung und «In Worten erklären» mit der KI im Gerät, Fragen ohne Antwort
export default {
  title: 'The search understands sentences',
  lead: 'Type as you speak: «Wie lade ich eine Route hoch?», «bin ich müde», «pneu wechseln». The search leaves out small words, knows everyday and Swiss words, and shows similar results when little fits.',
  points: [
    { text: 'Whole sentences, everyday words and typos find the right function; the line «Searched for» says which words counted', go: { href: '#/', where: 'Type a whole sentence into the search at the top, e.g. «Wie lade ich eine Route hoch?».' } },
    { text: 'New answers from your data: which bike has the most km, your longest ride, the luggage of the next trip, «Am I tired?» and «How was my week?»', go: { href: '#/', where: 'Ask in the search at the top: «Welches Velo hat am meisten km?» or «Bin ich müde?».' } },
    { text: 'Search by meaning and «Explain in words»: two helpers that work only on this device, switched in Me › Search', go: { href: '#/me/suche', steps: [{ sel: '[data-suche-ki]' }] } },
  ],
  small: [
    { box: 'new', text: 'When only a part of your words fits, «Similar results» shows what fits most' },
    { box: 'new', text: 'Me › Search names the questions of the last 30 days that had no answer' },
    { box: 'fixed', text: '«Schlafsack» no longer opens the sleep card, «pneu» no longer the wear card' },
  ],
  test: [
    'Type «wie lade ich eine route hoch» into the search: the function for routes stands there, and a quiet line says «Searched for: «hochladen route»».',
    'Ask «Welches Velo hat am meisten km?» and «Bin ich müde?»: the app answers from your data.',
    'Open Me › Search: the card «Understands more» has «Search by meaning» (off) and «Explain in words».',
  ],
  since: ['f.searchmeaning', 'f.searchexplain'],
  de: {
    'The search understands sentences': 'Die Suche versteht Sätze',
    'Type as you speak: «Wie lade ich eine Route hoch?», «bin ich müde», «pneu wechseln». The search leaves out small words, knows everyday and Swiss words, and shows similar results when little fits.':
      'Tippe, wie du sprichst: «Wie lade ich eine Route hoch?», «bin ich müde», «pneu wechseln». Die Suche lässt kleine Wörter weg, kennt Alltags- und Schweizer Wörter und zeigt ähnliche Treffer, wenn wenig passt.',
    'Whole sentences, everyday words and typos find the right function; the line «Searched for» says which words counted':
      'Ganze Sätze, Alltagswörter und Tippfehler finden die richtige Funktion; die Zeile «Gesucht nach» sagt, welche Wörter gezählt haben',
    'Type a whole sentence into the search at the top, e.g. «Wie lade ich eine Route hoch?».': 'Tippe einen ganzen Satz in die Suche oben, z. B. «Wie lade ich eine Route hoch?».',
    'New answers from your data: which bike has the most km, your longest ride, the luggage of the next trip, «Am I tired?» and «How was my week?»':
      'Neue Antworten aus deinen Daten: welches Velo die meisten km hat, deine längste Fahrt, das Gepäck der nächsten Tour, «Bin ich müde?» und «Wie war meine Woche?»',
    'Ask in the search at the top: «Welches Velo hat am meisten km?» or «Bin ich müde?».': 'Frag in der Suche oben: «Welches Velo hat am meisten km?» oder «Bin ich müde?».',
    'Search by meaning and «Explain in words»: two helpers that work only on this device, switched in Me › Search':
      'Suche nach Bedeutung und «In Worten erklären»: zwei Helfer, die nur auf diesem Gerät arbeiten, einzuschalten unter Ich › Suche',
    'When only a part of your words fits, «Similar results» shows what fits most': 'Passt nur ein Teil deiner Wörter, zeigt «Ähnliche Treffer», was am meisten passt',
    'Me › Search names the questions of the last 30 days that had no answer': 'Ich › Suche nennt die Fragen der letzten 30 Tage, die keine Antwort hatten',
    '«Schlafsack» no longer opens the sleep card, «pneu» no longer the wear card': '«Schlafsack» öffnet nicht mehr die Schlaf-Karte, «pneu» nicht mehr die Verschleiss-Karte',
    'Type «wie lade ich eine route hoch» into the search: the function for routes stands there, and a quiet line says «Searched for: «hochladen route»».':
      'Tippe «wie lade ich eine route hoch» in die Suche: die Funktion für Routen steht da, und eine leise Zeile sagt «Gesucht nach: «hochladen route»».',
    'Ask «Welches Velo hat am meisten km?» and «Bin ich müde?»: the app answers from your data.': 'Frag «Welches Velo hat am meisten km?» und «Bin ich müde?»: die App antwortet aus deinen Daten.',
    'Open Me › Search: the card «Understands more» has «Search by meaning» (off) and «Explain in words».':
      'Öffne Ich › Suche: die Karte «Versteht mehr» hat «Suche nach Bedeutung» (aus) und «In Worten erklären».',
  },
};
