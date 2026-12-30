// «Wetter: Ortsname und Knopfzeilen» (thread «Wetter-Bereich mit impeccable testen», Noah «alle Befunde lösen» 29.12.2026, Reparaturen R1 und R2)
export default {
  title: 'Weather: place name and link rows',
  lead: 'Your home place reads «Zürich» everywhere, and the weather links sit in one row on the phone.',
  points: [
    { text: 'Today, «What do I wear?», the wardrobe, the round from home and the quick invite say «Zürich» like the weather page (before: «Zurich»)', go: { href: '#/', where: 'The date line at the top of Today names your home place.' } },
    { text: 'On the phone the weather links («Landi rain radar», «MeteoSwiss», «Warnings, avalanches, passes») and the ways under a tour\'s weather stand in one row of small chips instead of one under the other', go: { href: '#/wetter', where: 'Weather › Now, card «Today»: the three links under the lines.' } },
  ],
  small: [],
  test: [
    'On Today read the date line: it names your home place with German spelling («Zürich», not «Zurich»).',
    'Open Weather at 390 px width: «Landi rain radar», «MeteoSwiss» and «Warnings, avalanches, passes» stand side by side as small chips.',
  ],
  since: [],
  de: {
    'Weather: place name and link rows': 'Wetter: Ortsname und Knopfzeilen',
    'Your home place reads «Zürich» everywhere, and the weather links sit in one row on the phone.': 'Dein Wohnort heisst überall «Zürich», und die Wetter-Links stehen am Handy in einer Reihe.',
    'Today, «What do I wear?», the wardrobe, the round from home and the quick invite say «Zürich» like the weather page (before: «Zurich»)': 'Heute, «Was ziehe ich an?», der Kleiderschrank, die Runde von zu Hause und die Spontan-Einladung schreiben «Zürich» wie die Wetterseite (vorher: «Zurich»)',
    'The date line at the top of Today names your home place.': 'Die Datumszeile oben auf Heute nennt deinen Wohnort.',
    'On the phone the weather links («Landi rain radar», «MeteoSwiss», «Warnings, avalanches, passes») and the ways under a tour\'s weather stand in one row of small chips instead of one under the other': 'Am Handy stehen die Wetter-Links («Landi-Regenradar», «MeteoSchweiz», «Warnungen, Lawinen, Pässe») und die Wege unter dem Wetter einer Tour in einer Reihe kleiner Chips statt untereinander',
    'Weather › Now, card «Today»: the three links under the lines.': 'Wetter › Jetzt, Karte «Heute»: die drei Links unter den Zeilen.',
    'On Today read the date line: it names your home place with German spelling («Zürich», not «Zurich»).': 'Lies auf Heute die Datumszeile: Sie nennt deinen Wohnort deutsch geschrieben («Zürich», nicht «Zurich»).',
    'Open Weather at 390 px width: «Landi rain radar», «MeteoSwiss» and «Warnings, avalanches, passes» stand side by side as small chips.': 'Öffne Wetter bei 390 px Breite: «Landi-Regenradar», «MeteoSchweiz» und «Warnungen, Lawinen, Pässe» stehen als kleine Chips nebeneinander.',
  },
};
