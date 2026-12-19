// Skitour-Weg Frage 5a (Noah 19.12.2026 «1-5a»): «Tour planen» nach Zeitpunkt und «Zeiten einsetzen» vom Zug rückwärts
export default {
  title: 'Plan the tour in the order of the day',
  lead: '«Plan the tour» now starts with what you do now: your morning, the train and the numbers. The bulletin part waits for the evening before.',
  points: [
    { text: '«Fill in the times» works out getting up, leaving, the start of the ascent, the peak and the last train from your train and the guide value; the turnaround stays your own input', go: { href: '#/ski/plan' } },
    { text: 'The page has three parts: Now, The evening before (from 17:00) with the danger level, problems and before the tour, and At the car park with the start check', go: { href: '#/ski/plan' } },
  ],
  small: [],
  test: [
    'Open «Plan the tour» of a ski tour that is a few days away: on top stands «Now» with «Your morning»; «The evening before» is one closed row.',
    'Enter the time of the ascent under «The plan in numbers», then tap «Fill in the times»: the times of the morning are filled in, the turnaround stays empty.',
    'Tap «Undo» in the note: the times are gone again.',
  ],
  since: [],
  de: {
    'Plan the tour in the order of the day': 'Tour planen in der Reihenfolge des Tages',
    '«Plan the tour» now starts with what you do now: your morning, the train and the numbers. The bulletin part waits for the evening before.': '«Tour planen» beginnt jetzt mit dem, was du jetzt tust: dein Morgen, der Zug und die Zahlen. Der Bulletin-Teil wartet auf den Vorabend.',
    '«Fill in the times» works out getting up, leaving, the start of the ascent, the peak and the last train from your train and the guide value; the turnaround stays your own input': '«Zeiten einsetzen» rechnet Aufstehen, Abfahrt, Start Aufstieg, Gipfel und letzten Zug aus deinem Zug und dem Richtwert; die Umkehrzeit bleibt deine Eingabe',
    'The page has three parts: Now, The evening before (from 17:00) with the danger level, problems and before the tour, and At the car park with the start check': 'Die Seite hat drei Teile: Jetzt, Am Vorabend (ab 17 Uhr) mit Gefahrenstufe, Problemen und Vor der Tour, und Am Parkplatz mit dem Start-Check',
    'Open «Plan the tour» of a ski tour that is a few days away: on top stands «Now» with «Your morning»; «The evening before» is one closed row.': 'Öffne «Tour planen» einer Skitour in ein paar Tagen: Oben steht «Jetzt» mit «Dein Morgen»; «Am Vorabend» ist eine zugeklappte Zeile.',
    'Enter the time of the ascent under «The plan in numbers», then tap «Fill in the times»: the times of the morning are filled in, the turnaround stays empty.': 'Trag unter «Der Plan in Zahlen» die Zeit des Aufstiegs ein und tippe auf «Zeiten einsetzen»: Die Zeiten des Morgens stehen da, die Umkehrzeit bleibt leer.',
    'Tap «Undo» in the note: the times are gone again.': 'Tippe in der Meldung auf «Rückgängig»: Die Zeiten sind wieder weg.',
  },
};
