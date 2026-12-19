// «Weg zur Route» (Klicktest 18.12.2026 A4, A5, B6, B7; Noah «Alle vier Pakete nacheinander»): the way from the ski page to a route and its train is short and stays inside Ski tours.
export default {
  title: 'The way to a ski route',
  lead: 'The ski suggestions stay under Ski tours, the filter sits at the top, and the train card has its own station field.',
  points: [
    { text: 'The ski suggestions and the page of a ski route now belong to the tab «Ski tours» (path line, tab bar, sidebar), no longer to «Adventures › Dreams»', go: { href: '#/trips/vorschlaege/ski', where: 'Ski tours › Tour suggestions: the tab «Ski tours» stays lit.' } },
    { text: 'On the suggestions page the filter line comes right after the suggestion of the day, with a link «Map of the suggestions»; the filter was the last thing of a very long page', go: { href: '#/trips/vorschlaege/ski', where: 'Tour suggestions › Ski touring, under the suggestion of the day.' } },
    { text: 'The card «Train to the start and back» on «Plan the tour» has the home station field itself; without a home place the filter says that the way counts from Zurich main station and offers «Set home place»', go: { href: '#/ski', where: 'Ski tours › Plan the tour › Train to the start and back; Tour suggestions › Filter › Way.' } },
  ],
  small: [],
  test: [
    'Open Ski tours › Tour suggestions. The tab «Ski tours» stays lit and the path line reads Tours › Ski tours › Tour suggestions. Under the suggestion of the day: the line «Filter» and «Map of the suggestions».',
    'Open the filter › «Way»: without a home place a line says the way counts from Zurich main station, with «Set home place». On «Plan the tour» the card «Train to the start and back» asks for the home station right there.',
  ],
  since: [],
  de: {
    'The way to a ski route': 'Der Weg zu einer Skiroute',
    'The ski suggestions stay under Ski tours, the filter sits at the top, and the train card has its own station field.': 'Die Ski-Vorschläge bleiben unter Skitouren, der Filter steht oben, und die Zug-Karte hat ein eigenes Feld für den Bahnhof.',
    'The ski suggestions and the page of a ski route now belong to the tab «Ski tours» (path line, tab bar, sidebar), no longer to «Adventures › Dreams»': 'Die Ski-Vorschläge und die Seite einer Skiroute gehören jetzt zum Reiter «Skitouren» (Pfadzeile, Reiterleiste, Seitenleiste), nicht mehr zu «Abenteuer › Träume»',
    'Ski tours › Tour suggestions: the tab «Ski tours» stays lit.': 'Skitouren › Tourenvorschläge: der Reiter «Skitouren» bleibt hell.',
    'On the suggestions page the filter line comes right after the suggestion of the day, with a link «Map of the suggestions»; the filter was the last thing of a very long page': 'Auf der Seite der Vorschläge steht die Filterzeile gleich nach dem Vorschlag des Tages, mit einem Link «Karte der Vorschläge»; der Filter war das Letzte einer sehr langen Seite',
    'Tour suggestions › Ski touring, under the suggestion of the day.': 'Tourenvorschläge › Skitouren, unter dem Vorschlag des Tages.',
    'The card «Train to the start and back» on «Plan the tour» has the home station field itself; without a home place the filter says that the way counts from Zurich main station and offers «Set home place»': 'Die Karte «Zug zum Start und zurück» auf «Tour planen» hat das Feld für den Heimbahnhof selbst; ohne Wohnort sagt der Filter, dass die Anfahrt ab dem Zürcher Hauptbahnhof zählt, und bietet «Wohnort setzen» an',
    'Ski tours › Plan the tour › Train to the start and back; Tour suggestions › Filter › Way.': 'Skitouren › Tour planen › Zug zum Start und zurück; Tourenvorschläge › Filter › Anfahrt.',
    'Open Ski tours › Tour suggestions. The tab «Ski tours» stays lit and the path line reads Tours › Ski tours › Tour suggestions. Under the suggestion of the day: the line «Filter» and «Map of the suggestions».': 'Öffne Skitouren › Tourenvorschläge. Der Reiter «Skitouren» bleibt hell und die Pfadzeile lautet Touren › Skitouren › Tourenvorschläge. Unter dem Vorschlag des Tages: die Zeile «Filter» und «Karte der Vorschläge».',
    'Open the filter › «Way»: without a home place a line says the way counts from Zurich main station, with «Set home place». On «Plan the tour» the card «Train to the start and back» asks for the home station right there.': 'Öffne den Filter › «Anfahrt»: ohne Wohnort sagt eine Zeile, dass die Anfahrt ab dem Zürcher Hauptbahnhof zählt, mit «Wohnort setzen». Auf «Tour planen» fragt die Karte «Zug zum Start und zurück» den Heimbahnhof gleich dort.',
  },
};
