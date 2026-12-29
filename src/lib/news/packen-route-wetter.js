// «Widersprüche-Jagd» Runde 7 (Noah «a» 29.12.2026): Packen nimmt die Vorhersage vom Start der Route
export default {
  title: 'Packing weather from the route',
  lead: 'A tour with a route but no place now gets the forecast of the route start, and Packen no longer says «by the month» next to it.',
  points: [
    {
      text: 'A tour with a route and no start place takes the start of the route as its weather place, as soon as the forecast reaches the tour (16 days ahead)',
      go: { href: '#/pack' },
    },
    {
      text: 'Packen then packs for that forecast, like for a tour with a place; you can still change the place and the weather',
      go: { href: '#/pack' },
    },
  ],
  test: [
    'Open Packen for a tour that has a route (GPX) but no start place and starts within 16 days: under the weather chips it says «From the forecast», not «By the month».',
    'Open the tour window › Forecast: the place is called «Start of …» and you can change it.',
  ],
  since: [],
  de: {
    'Packing weather from the route': 'Packen-Wetter von der Route',
    'A tour with a route but no place now gets the forecast of the route start, and Packen no longer says «by the month» next to it.': 'Eine Tour mit Route, aber ohne Ort, bekommt jetzt die Vorhersage vom Start der Route, und Packen sagt daneben nicht mehr «Nach dem Monat».',
    'A tour with a route and no start place takes the start of the route as its weather place, as soon as the forecast reaches the tour (16 days ahead)': 'Eine Tour mit Route und ohne Startort nimmt den Start der Route als Wetter-Ort, sobald die Vorhersage die Tour erreicht (16 Tage voraus)',
    'Packen then packs for that forecast, like for a tour with a place; you can still change the place and the weather': 'Packen packt dann für diese Vorhersage, wie bei einer Tour mit Ort; Ort und Wetter kannst du weiter ändern',
    'Open Packen for a tour that has a route (GPX) but no start place and starts within 16 days: under the weather chips it says «From the forecast», not «By the month».': 'Öffne Packen bei einer Tour mit Route (GPX), aber ohne Startort, die in den nächsten 16 Tagen beginnt: Unter den Wetter-Chips steht «Aus der Wettervorhersage», nicht «Nach dem Monat».',
    'Open the tour window › Forecast: the place is called «Start of …» and you can change it.': 'Öffne das Tourfenster › Vorhersage: Der Ort heisst «Start von …» und du kannst ihn ändern.',
  },
};
