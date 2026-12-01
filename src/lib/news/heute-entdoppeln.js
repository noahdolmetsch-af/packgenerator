// Heute zeigt jede Sache nur einmal (Noah 30.11.2026 «2a» und «3a», Gesamttest: «Meditation viermal», «Tour zweimal», «4 Dinge dran» meinte Technik)
export default {
  title: 'Today shows every thing once',
  lead: 'Meditation, your tour and the needs of the app no longer stand several times on Today.',
  points: [
    { text: 'Meditation only in «For today»: no second tile, card or line about it', go: { href: '#/', where: 'The card «For today» at the top of Today.' } },
    { text: 'One tour card: «My tour» shows the packing and the weight too, and one line says how many more tours are planned', go: { href: '#/', where: '«My tour» on Today.' } },
    { text: 'Backup, browser space, sync and inbox wait under Me › «Waiting for you»; Today only shows one quiet line when something urgent waits', go: { href: '#/me', where: 'Me › «Waiting for you».' } },
  ],
  small: [{ box: 'new', text: 'Today is about 1.3 screens shorter; the count at «Heute abhaken» and at «Woche» now agree' }],
  test: [
    'Open Today: Meditation appears only in the card «For today»; «Heute abhaken» has no Meditation tile.',
    'With several tours planned: only «My tour» stands, with «N more tours planned ›» at the bottom.',
    'Without a backup: one quiet line «The app waits for you: Backup due» leads to Me. The sentence no longer counts it.',
  ],
  since: [],
  de: {
    'Today shows every thing once': 'Heute zeigt jede Sache nur einmal',
    'Meditation, your tour and the needs of the app no longer stand several times on Today.': 'Meditation, deine Tour und das, was die App für sich braucht, stehen nicht mehr mehrmals auf Heute.',
    'Meditation only in «For today»: no second tile, card or line about it': 'Meditation nur in «Für heute»: keine zweite Kachel, Karte oder Zeile dazu',
    'The card «For today» at the top of Today.': 'Die Karte «Für heute» oben auf Heute.',
    'One tour card: «My tour» shows the packing and the weight too, and one line says how many more tours are planned': 'Eine Tourkarte: «Meine Tour» zeigt auch Packstand und Gewicht, und eine Zeile sagt, wie viele Touren noch geplant sind',
    '«My tour» on Today.': '«Meine Tour» auf Heute.',
    'Backup, browser space, sync and inbox wait under Me › «Waiting for you»; Today only shows one quiet line when something urgent waits': 'Backup, Browser-Speicher, Abgleich und Eingang warten unter Ich › «Wartet auf dich»; Heute zeigt nur eine leise Zeile, wenn etwas Dringendes wartet',
    'Me › «Waiting for you».': 'Ich › «Wartet auf dich».',
    'Today is about 1.3 screens shorter; the count at «Heute abhaken» and at «Woche» now agree': 'Heute ist etwa 1,3 Bildschirme kürzer; die Zahl bei «Heute abhaken» und bei «Woche» stimmen jetzt überein',
    'Open Today: Meditation appears only in the card «For today»; «Heute abhaken» has no Meditation tile.': 'Öffne Heute: Meditation steht nur in der Karte «Für heute»; «Heute abhaken» hat keine Kachel Meditation.',
    'With several tours planned: only «My tour» stands, with «N more tours planned ›» at the bottom.': 'Mit mehreren geplanten Touren: nur «Meine Tour» steht da, unten mit «Noch N Touren geplant ›».',
    'Without a backup: one quiet line «The app waits for you: Backup due» leads to Me. The sentence no longer counts it.': 'Ohne Backup: eine leise Zeile «Die App wartet auf dich: Backup fällig» führt zu Ich. Der Satz zählt es nicht mehr mit.',
  },
};
