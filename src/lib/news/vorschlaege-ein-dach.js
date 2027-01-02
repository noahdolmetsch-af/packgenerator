// «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a): Für heute, Mountainbike, Skitouren, Runde und Neues in einer Reihe
export default {
  title: 'All suggestions under one roof',
  lead: 'Tour suggestions now have one row of five switches: For today, Mountain bike, Ski tours, Round and Something new.',
  points: [
    { text: 'The row on top of Suggestions switches between For today, Mountain bike, Ski tours and Something new; «Round» opens «Round for me»', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-bereich]' }], where: 'Trips › Adventures › Suggestions, the row of switches on top.' } },
    { text: '«Up next» is now «For today», one switch of the row', go: { href: '#/trips/abenteuer/naechstes', steps: [{ sel: '[data-vs-bereich-btn="heute"]' }] } },
  ],
  small: [{ box: 'new', text: 'Every old address still works and lights its switch' }],
  test: ['Open Trips › Adventures › Suggestions: the row shows For today, Mountain bike, Ski tours, Round and Something new.', 'Tap «For today»: the week with the best day and «Go» opens; tap «Something new»: the tours with the most new municipalities.'],
  since: [],
  ohneBild: 'The row of switches is shown with the new switch framed in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'All suggestions under one roof': 'Alle Vorschläge unter einem Dach',
    'Tour suggestions now have one row of five switches: For today, Mountain bike, Ski tours, Round and Something new.': 'Die Tourenvorschläge haben jetzt eine Reihe mit fünf Umschaltern: Für heute, Mountainbike, Skitouren, Runde und Neues.',
    'The row on top of Suggestions switches between For today, Mountain bike, Ski tours and Something new; «Round» opens «Round for me»': 'Die Reihe oben auf Vorschläge wechselt zwischen Für heute, Mountainbike, Skitouren und Neues; «Runde» öffnet «Runde für mich»',
    'Trips › Adventures › Suggestions, the row of switches on top.': 'Touren › Abenteuer › Vorschläge, die Reihe der Umschalter oben.',
    '«Up next» is now «For today», one switch of the row': '«Als Nächstes» heisst jetzt «Für heute» und ist ein Umschalter der Reihe',
    'Every old address still works and lights its switch': 'Jede alte Adresse geht weiter und leuchtet ihren Umschalter',
    'Open Trips › Adventures › Suggestions: the row shows For today, Mountain bike, Ski tours, Round and Something new.': 'Öffne Touren › Abenteuer › Vorschläge: die Reihe zeigt Für heute, Mountainbike, Skitouren, Runde und Neues.',
    'Tap «For today»: the week with the best day and «Go» opens; tap «Something new»: the tours with the most new municipalities.': 'Tippe «Für heute»: die Woche mit dem besten Tag und «Los» öffnet sich; tippe «Neues»: die Touren mit den meisten neuen Gemeinden.',
  },
};
