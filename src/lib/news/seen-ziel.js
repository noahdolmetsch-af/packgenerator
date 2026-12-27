// «Seen» Schritt 1 (Noah «1a 2b 3a 4b 5a und c» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): rund 1000 Seen, das Ziel «alle Seen», zwei Stufen, Bergseen, Zeile auf Heute
export default {
  title: 'All the lakes',
  lead: 'Neuland now knows about 1000 named lakes, reservoirs and ponds of Switzerland and counts how many you have reached.',
  points: [
    { text: 'On Neuland, choose «Lakes»: the card «Goal: all lakes» shows how many you reached, the new ones of the year, the mountain lakes from 1500 m and the cantons with most open', go: { href: '#/neuland?c=lakes', steps: [{ sel: '[data-seen-ziel]' }] } },
    { text: 'Two stages: «Passed by» is found by the app on your ride, «Been there» is your own tap with the day', go: { href: '#/neuland?c=lakes', steps: [{ sel: '[data-sz-stages]' }] } },
    { text: 'On Today one quiet line shows «Lakes: … of …»', go: { href: '#/neuland?c=lakes', steps: [{ sel: '[data-sz-row]' }] } },
  ],
  small: [{ box: 'new', text: 'Small ponds count only if you switch them on in the card' }],
  test: [
    'Open Neuland and choose «Lakes»: the card «Goal: all lakes» stands above the list and says how many lakes you have reached.',
    'Open a lake you only passed and tap «I was at the lake»: the list now says «Been there» next to it.',
    'Switch on «Also small ponds»: the total grows; switch it off again.',
  ],
  ohneBild: 'the card needs invented lake visits that only the seen-ziel spec sets up; the pictures were shown to Noah in the thread before the PR',
  since: ['f.seenziel'],
  de: {
    'All the lakes': 'Alle Seen',
    'Neuland now knows about 1000 named lakes, reservoirs and ponds of Switzerland and counts how many you have reached.': 'Neuland kennt jetzt rund 1000 benannte Seen, Stauseen und Weiher der Schweiz und zählt, wie viele du erreicht hast.',
    'On Neuland, choose «Lakes»: the card «Goal: all lakes» shows how many you reached, the new ones of the year, the mountain lakes from 1500 m and the cantons with most open': 'Wähle auf Neuland «Seen»: die Karte «Ziel: alle Seen» zeigt, wie viele du erreicht hast, die neuen des Jahres, die Bergseen ab 1500 m und die Kantone mit am meisten offen',
    'Two stages: «Passed by» is found by the app on your ride, «Been there» is your own tap with the day': 'Zwei Stufen: «Vorbeigefahren» findet die App auf deiner Fahrt, «Am See gewesen» ist dein eigener Tipp mit dem Tag',
    'On Today one quiet line shows «Lakes: … of …»': 'Auf Heute zeigt eine ruhige Zeile «Seen: … von …»',
    'Small ponds count only if you switch them on in the card': 'Kleine Weiher zählen nur, wenn du sie in der Karte einschaltest',
    'Open Neuland and choose «Lakes»: the card «Goal: all lakes» stands above the list and says how many lakes you have reached.': 'Öffne Neuland und wähle «Seen»: die Karte «Ziel: alle Seen» steht über der Liste und sagt, wie viele Seen du erreicht hast.',
    'Open a lake you only passed and tap «I was at the lake»: the list now says «Been there» next to it.': 'Öffne einen See, an dem du nur vorbeigefahren bist, und tippe «Ich war am See»: in der Liste steht jetzt «Schon da gewesen» daneben.',
    'Switch on «Also small ponds»: the total grows; switch it off again.': 'Schalte «Auch kleine Weiher und Teiche» ein: die Gesamtzahl wächst; schalte es wieder aus.',
  },
};
