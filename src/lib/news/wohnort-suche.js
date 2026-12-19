// Wohnort und Suche (Noah 30.11.2026 «5a»; UX-Gesamttest, thread «Wohnort einheitlich, Suche zeigt Eigenes zuerst»)
export default {
  title: 'Your own things first in the search',
  lead: 'The search shows your trips, notes and bikes before the pages and functions. The home place has one word everywhere.',
  points: [
    { text: 'In the search your own trips, notes, bikes and rides stand above the pages and functions; a note that names the word in its first three words counts as a real hit', go: null },
    { text: 'One word for the place you live: «Home place» everywhere; the search finds it and opens its window under Me', go: { href: '#/me?wohnort', where: 'Open the search and type the name of one of your trips: the trip stands first, the pages and functions come after it.' } },
    { text: 'Today without a home place: one line to set it, the second link to the weather page is gone (the date line leads there)', go: null },
  ],
  test: [
    'Open the search and type the name of one of your trips: the trip stands first, the pages and functions come after it.',
    'Type «Wohnort» in the search and open the row «Wohnort»: Me opens with the window of your home place.',
    'Type a word that starts one of your notes (for example «Kette»): the note stands with your own things on top, no longer under «Mentioned further down».',
  ],
  de: {
    'Your own things first in the search': 'In der Suche zuerst deine eigenen Sachen',
    'The search shows your trips, notes and bikes before the pages and functions. The home place has one word everywhere.': 'Die Suche zeigt deine Touren, Notizen und Velos vor den Seiten und Funktionen. Der Wohnort heisst überall gleich.',
    'In the search your own trips, notes, bikes and rides stand above the pages and functions; a note that names the word in its first three words counts as a real hit': 'In der Suche stehen deine Touren, Notizen, Velos und Fahrten über den Seiten und Funktionen; eine Notiz, die das Wort in ihren ersten drei Wörtern nennt, zählt als richtiger Treffer',
    'One word for the place you live: «Home place» everywhere; the search finds it and opens its window under Me': 'Ein Wort für den Ort, an dem du wohnst: überall «Wohnort»; die Suche findet ihn und öffnet sein Fenster unter Ich',
    'Today without a home place: one line to set it, the second link to the weather page is gone (the date line leads there)': 'Heute ohne Wohnort: eine Zeile zum Festlegen, der zweite Link zur Wetter-Seite ist weg (die Datumszeile führt dorthin)',
    'Open the search and type the name of one of your trips: the trip stands first, the pages and functions come after it.': 'Öffne die Suche und tippe den Namen einer deiner Touren: die Tour steht zuerst, die Seiten und Funktionen kommen danach.',
    'Type «Wohnort» in the search and open the row «Wohnort»: Me opens with the window of your home place.': 'Tippe «Wohnort» in die Suche und öffne die Zeile «Wohnort»: Ich öffnet sich mit dem Fenster deines Wohnorts.',
    'Type a word that starts one of your notes (for example «Kette»): the note stands with your own things on top, no longer under «Mentioned further down».': 'Tippe ein Wort, mit dem eine deiner Notizen beginnt (zum Beispiel «Kette»): die Notiz steht oben bei deinen eigenen Sachen, nicht mehr unter «Weiter unten erwähnt».',
  },
};
