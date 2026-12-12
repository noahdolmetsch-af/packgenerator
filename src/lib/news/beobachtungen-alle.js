// «Alle Beobachtungen» (Noah 09.12.2026 «Eigene Seite für alle»): eine Seite mit jeder Beobachtung einer Woche, nach Thema
export default {
  title: 'All observations of a week',
  lead: 'A new page shows everything your data says about a week, by theme.',
  points: [
    { text: 'At the end of «Observations of the week» tap «All observations»: sport, body and recovery, mood and habits, each with its numbers', go: { href: '#/auswerten/woche', where: 'Auswerten › Week, at the end of the card «Observations of the week», the link «All observations».' } },
  ],
  small: [{ box: 'new', text: '«All numbers behind it» also opens an observation that is not among the three' }],
  test: [
    'Open Auswerten › Week, go to the week before and scroll to «Observations of the week».',
    'Tap «All observations»: the page lists them by theme; tap «All numbers behind it» on one.',
  ],
  since: [],
  ohneBild: 'The link sits at the end of a long card whose place depends on the data of the week; the pictures of the pull request show the card and the page.',
  de: {
    'The link sits at the end of a long card whose place depends on the data of the week; the pictures of the pull request show the card and the page.': 'Der Link steht am Ende einer langen Karte, deren Platz von den Daten der Woche abhängt; die Bilder des Pull Requests zeigen Karte und Seite.',
    'Auswerten › Week, at the end of the card «Observations of the week», the link «All observations».': 'Auswerten › Woche, am Ende der Karte «Beobachtungen der Woche» der Link «Alle Beobachtungen».',
    'All observations of a week': 'Alle Beobachtungen einer Woche',
    'A new page shows everything your data says about a week, by theme.': 'Eine neue Seite zeigt alles, was deine Daten über eine Woche sagen, nach Thema.',
    'At the end of «Observations of the week» tap «All observations»: sport, body and recovery, mood and habits, each with its numbers': 'Tippe am Ende von «Beobachtungen der Woche» auf «Alle Beobachtungen»: Sport, Körper und Erholung, Stimmung und Gewohnheiten, jede mit ihren Zahlen',
    '«All numbers behind it» also opens an observation that is not among the three': '«Alle Zahlen dahinter» öffnet auch eine Beobachtung, die nicht unter den dreien steht',
    'Open Auswerten › Week, go to the week before and scroll to «Observations of the week».': 'Öffne Auswerten › Woche, geh zur Woche davor und scrolle zu «Beobachtungen der Woche».',
    'Tap «All observations»: the page lists them by theme; tap «All numbers behind it» on one.': 'Tippe auf «Alle Beobachtungen»: Die Seite listet sie nach Thema; tippe bei einer auf «Alle Zahlen dahinter».',
  },
};
