// «Schnee-Check» (Noah 07.12.2026, Idee 2.3): bei den Tourenvorschlägen sagt die App, ob oben Schnee fällt oder liegt.
export default {
  title: 'Snow check for tour suggestions',
  lead: 'A tour that goes up high now says when fresh snow falls or still lies up there, next to the weather and the wet trails.',
  points: [
    { text: 'On the tour page and in the list a line like «About 5 cm of fresh snow in the last two days: from about 1,100 m it can still lie» appears when the highest point of the tour is above the snow line', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Weather for this tour.' } },
    { text: 'No snow up high, no line: a dry or warm day stays quiet', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › list.' } },
  ],
  test: ['Open Tour suggestions in winter and look at a tour that goes above 1,500 m: after a cold, wet day a line with the snow line and the highest point of the tour stands under the weather.', 'On a warm, dry day the same tour shows no snow line.'],
  since: [],
  de: {
    'Snow check for tour suggestions': 'Schnee-Check bei den Tourenvorschlägen',
    'A tour that goes up high now says when fresh snow falls or still lies up there, next to the weather and the wet trails.': 'Eine Tour, die weit hinauf führt, sagt jetzt, wann oben Neuschnee fällt oder noch liegt, neben dem Wetter und den nassen Wegen.',
    'On the tour page and in the list a line like «About 5 cm of fresh snow in the last two days: from about 1,100 m it can still lie» appears when the highest point of the tour is above the snow line': 'Auf der Tourseite und in der Liste steht eine Zeile wie «Etwa 5 cm Neuschnee in den letzten zwei Tagen: ab etwa 1’100 m kann er noch liegen», wenn der höchste Punkt der Tour über der Schneegrenze liegt.',
    'Tour suggestions › a tour › Weather for this tour.': 'Tourenvorschläge › eine Tour › Wetter für diese Tour.',
    'No snow up high, no line: a dry or warm day stays quiet': 'Kein Schnee oben, keine Zeile: Ein trockener oder warmer Tag bleibt still.',
    'Tour suggestions › list.': 'Tourenvorschläge › Liste.',
    'Open Tour suggestions in winter and look at a tour that goes above 1,500 m: after a cold, wet day a line with the snow line and the highest point of the tour stands under the weather.': 'Öffne im Winter die Tourenvorschläge und schau eine Tour an, die über 1’500 m geht: Nach einem kalten, nassen Tag steht unter dem Wetter eine Zeile mit der Schneegrenze und dem höchsten Punkt der Tour.',
    'On a warm, dry day the same tour shows no snow line.': 'An einem warmen, trockenen Tag zeigt dieselbe Tour keine Schneezeile.',
  },
};
