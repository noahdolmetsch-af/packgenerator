// «Woche planen und Träume kürzer» (Noah «4a» 13.12.2026, Thread «Lange Seiten einklappen und vereinfachen»)
export default {
  title: 'Plan the week and Dreams: shorter on a phone',
  lead: 'In «Plan the week» the list «Still without a day» shows five entries first. On Dreams the after-work bivouac, the trip tips and the white spots are one line each on a phone.',
  points: [
    { text: '«Still without a day» shows the first five to-dos and bike services; «Show {n} more» opens the rest', go: { href: '#/week/plan', where: 'Plan the week › Still without a day.' } },
    { text: 'Dreams: «After-work bivouac», «Trip tips» and «White spots nearby» are one line each on a phone; a tap opens the card, the choice is kept', go: { href: '#/trips/dreams', where: 'Trips › Dreams.' } },
    { text: 'On a computer nothing changes in Dreams', go: { href: '#/trips/dreams', where: 'Trips › Dreams.' } },
  ],
  test: ['On a phone open Plan the week and scroll to «Still without a day»: at most five entries, then «Show {n} more» if there are more.', 'Tap «Show {n} more»: the rest appears.', 'Open Trips › Dreams: the three cards are one line each; tap one and reload: it stays open.'],
  since: [],
  de: {
    'Plan the week and Dreams: shorter on a phone': 'Woche planen und Träume: am Handy kürzer',
    'In «Plan the week» the list «Still without a day» shows five entries first. On Dreams the after-work bivouac, the trip tips and the white spots are one line each on a phone.': 'In «Woche planen» zeigt die Liste «Noch ohne Tag» zuerst fünf Einträge. Bei den Träumen sind Feierabend-Biwak, Ausflugstipps und Weisse Flecken am Handy je eine Zeile.',
    '«Still without a day» shows the first five to-dos and bike services; «Show {n} more» opens the rest': '«Noch ohne Tag» zeigt die ersten fünf Aufgaben und Velo-Services; «{n} weitere zeigen» öffnet den Rest.',
    'Plan the week › Still without a day.': 'Woche planen › Noch ohne Tag.',
    'Dreams: «After-work bivouac», «Trip tips» and «White spots nearby» are one line each on a phone; a tap opens the card, the choice is kept': 'Träume: «Feierabend-Biwak», «Ausflugstipps» und «Weisse Flecken in der Nähe» sind am Handy je eine Zeile; ein Tipp öffnet die Karte, die Wahl bleibt.',
    'Trips › Dreams.': 'Touren › Träume.',
    'On a computer nothing changes in Dreams': 'Am Computer ändert sich bei den Träumen nichts.',
    'On a phone open Plan the week and scroll to «Still without a day»: at most five entries, then «Show {n} more» if there are more.': 'Öffne am Handy Woche planen und scrolle zu «Noch ohne Tag»: höchstens fünf Einträge, dann «{n} weitere zeigen», falls es mehr gibt.',
    'Tap «Show {n} more»: the rest appears.': 'Tippe «{n} weitere zeigen»: Der Rest erscheint.',
    'Open Trips › Dreams: the three cards are one line each; tap one and reload: it stays open.': 'Öffne Touren › Träume: Die drei Karten sind je eine Zeile; tippe eine an und lade neu: Sie bleibt offen.',
  },
};
