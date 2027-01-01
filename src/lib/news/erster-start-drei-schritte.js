// «Erster Start in drei Schritten» (Noah 01.01.2027 «1-5a», Thread «Ersten Start der App für neue Nutzer verbessern»)
export default {
  title: 'A calmer first start',
  lead: 'The welcome window now has three short steps: what the app does, where you live, where your data comes from.',
  points: [
    { text: 'Tell the app where you live: type a place and tap a suggestion, no location is read', go: null },
    { text: 'With examples, Today shows a band «These are examples» with the example tour and «Remove ›»', go: { href: '#/', where: 'Shows on Today while the examples are in the app.' } },
    { text: 'In «Start here» the line «Planning a race?» is now «Connect your data?»', go: { href: '#/' } },
  ],
  test: ['Open the app for the first time: step 1 shows four promises and the question what brings you here.', 'Tap «Next», type a place, tap a suggestion, tap «Next»: step 3 lists Strava, Fitbit, ride file and backup.', 'Tap «Go, start with examples»: Today shows the band «These are examples».'],
  de: {
    'A calmer first start': 'Ein ruhigerer erster Start',
    'The welcome window now has three short steps: what the app does, where you live, where your data comes from.': 'Das Willkommensfenster hat jetzt drei kurze Schritte: was die App kann, wo du wohnst, woher deine Daten kommen.',
    'Tell the app where you live: type a place and tap a suggestion, no location is read': 'Sag der App, wo du wohnst: Ort tippen, Vorschlag antippen, kein Standort wird gelesen',
    'With examples, Today shows a band «These are examples» with the example tour and «Remove ›»': 'Mit Beispielen zeigt Heute ein Band «Das sind Beispiele» mit der Beispiel-Tour und «Entfernen ›»',
    'Shows on Today while the examples are in the app.': 'Steht auf Heute, solange die Beispiele in der App sind.',
    'In «Start here» the line «Planning a race?» is now «Connect your data?»': 'In «Starte hier» heisst die Zeile «Ein Rennen planen?» jetzt «Daten verbinden?»',
    'Open the app for the first time: step 1 shows four promises and the question what brings you here.': 'Öffne die App zum ersten Mal: Schritt 1 zeigt vier Versprechen und die Frage, wofür du kommst.',
    'Tap «Next», type a place, tap a suggestion, tap «Next»: step 3 lists Strava, Fitbit, ride file and backup.': 'Tippe «Weiter», tippe einen Ort, tippe einen Vorschlag, tippe «Weiter»: Schritt 3 zeigt Strava, Fitbit, Fahrt-Datei und Backup.',
    'Tap «Go, start with examples»: Today shows the band «These are examples».': 'Tippe «Los, mit Beispielen starten»: Heute zeigt das Band «Das sind Beispiele».',
  },
};
