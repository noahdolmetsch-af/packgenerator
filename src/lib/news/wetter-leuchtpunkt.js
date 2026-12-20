// Fix: the lines of «The weather page, tidied up» say where to look when the forecast is not there yet (Bündler 23.11.2026)
export default {
  title: 'Weather news: where to look',
  lead: 'Three lines about the weather page now say where to look when the forecast has not arrived yet.',
  points: [{ text: 'Without a forecast the tips of the weather page say where the answer shows later', go: { href: '#/wetter' } }],
  test: ['Open Me › What is new and tap a line about the weather page: it opens Weather and lights the place, or says where it shows once the forecast is there.', 'Open Weather: nothing changed on the page itself.'],
  de: {
    'Weather news: where to look': 'Wetter-Neuigkeiten: wo man hinschaut',
    'Three lines about the weather page now say where to look when the forecast has not arrived yet.': 'Drei Zeilen zur Wetterseite sagen jetzt, wo man hinschaut, wenn die Vorhersage noch nicht da ist.',
    'Without a forecast the tips of the weather page say where the answer shows later': 'Ohne Vorhersage sagen die Tipps zur Wetterseite, wo die Antwort später erscheint',
    'Open Me › What is new and tap a line about the weather page: it opens Weather and lights the place, or says where it shows once the forecast is there.': 'Öffne Ich › Neuigkeiten und tippe eine Zeile zur Wetterseite: sie öffnet Wetter und leuchtet die Stelle an, oder sagt, wo sie erscheint, sobald die Vorhersage da ist.',
    'Open Weather: nothing changed on the page itself.': 'Öffne Wetter: auf der Seite selbst hat sich nichts geändert.',
  },
};
