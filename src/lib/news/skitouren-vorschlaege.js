// «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): the ski side of the tour suggestions
export default {
  title: 'Ski tour suggestions',
  lead: 'Over 2,000 ski routes of swisstopo and the Swiss Alpine Club as suggestions, with the way, the climb and the numbers of the weather.',
  points: [
    { text: 'On «Tour suggestions» you choose «Mountain bike» or «Ski tours»; the ski side shows the route of the day and groups of ideas', go: { href: '#/trips/vorschlaege/ski', steps: [{ sel: '[data-sv-hero]' }] } },
    { text: '«Plan as a ski tour» opens the plan with the peak, the climb and the heights filled in; «Wish tour» keeps the route; «Not for me» hides it, with Undo', go: { href: '#/trips/vorschlaege/ski', steps: [{ sel: '[data-sv-plan]' }] } },
    { text: 'Fresh snow, sun, wind and the freezing level as numbers for the next three days. The app never rates the snow or the weather; the avalanche bulletin is a link', go: { href: '#/trips/vorschlaege/ski', steps: [{ sel: '[data-sv-wx]' }] } },
  ],
  small: [{ box: 'new', text: 'Ski tours › «Tour suggestions» leads there, and a wish tour from a suggestion has a link back to its route' }],
  test: ['Open Ski tours and tap «Tour suggestions»: on top stands the route of the day with the line, the climb and the way from your home place.', 'Tap «Another suggestion»: another route shows. Open a route: the page shows the numbers of the weather and the sentence that this is not an assessment.', 'Tap «Plan as a ski tour»: the plan opens with the peak and the climb filled in. Tap «Mountain bike» at the top of the suggestions: the page looks as before.'],
  since: ['f.skivorschlag'],
  de: {
    'Ski tour suggestions': 'Skitouren-Vorschläge',
    'Over 2,000 ski routes of swisstopo and the Swiss Alpine Club as suggestions, with the way, the climb and the numbers of the weather.': 'Über 2’000 Skirouten von swisstopo und dem Schweizer Alpen-Club als Vorschläge, mit Anfahrt, Aufstieg und den Zahlen des Wetters.',
    'On «Tour suggestions» you choose «Mountain bike» or «Ski tours»; the ski side shows the route of the day and groups of ideas': 'Bei den «Tourenvorschlägen» wählst du «Mountainbike» oder «Skitouren»; die Skiseite zeigt die Route des Tages und Gruppen von Ideen',
    '«Plan as a ski tour» opens the plan with the peak, the climb and the heights filled in; «Wish tour» keeps the route; «Not for me» hides it, with Undo': '«Als Skitour planen» öffnet den Plan mit Gipfel, Aufstieg und Höhen ausgefüllt; «Wunschtour» merkt sich die Route; «Nicht für mich» blendet sie aus, mit Rückgängig',
    'Fresh snow, sun, wind and the freezing level as numbers for the next three days. The app never rates the snow or the weather; the avalanche bulletin is a link': 'Neuschnee, Sonne, Wind und Nullgradgrenze als Zahlen für die nächsten drei Tage. Die App beurteilt nie den Schnee oder das Wetter; das Lawinenbulletin ist ein Link',
    'Ski tours › «Tour suggestions» leads there, and a wish tour from a suggestion has a link back to its route': 'Skitouren › «Tourenvorschläge» führt dorthin, und eine Wunschtour aus einem Vorschlag hat einen Link zurück zu ihrer Route',
    'Open Ski tours and tap «Tour suggestions»: on top stands the route of the day with the line, the climb and the way from your home place.': 'Öffne Skitouren und tippe «Tourenvorschläge»: oben steht die Route des Tages mit Linie, Aufstieg und Anfahrt ab deinem Wohnort.',
    'Tap «Another suggestion»: another route shows. Open a route: the page shows the numbers of the weather and the sentence that this is not an assessment.': 'Tippe «Anderer Vorschlag»: eine andere Route erscheint. Öffne eine Route: die Seite zeigt die Zahlen des Wetters und den Satz, dass das keine Beurteilung ist.',
    'Tap «Plan as a ski tour»: the plan opens with the peak and the climb filled in. Tap «Mountain bike» at the top of the suggestions: the page looks as before.': 'Tippe «Als Skitour planen»: der Plan öffnet sich mit Gipfel und Aufstieg ausgefüllt. Tippe oben bei den Vorschlägen «Mountainbike»: die Seite sieht aus wie vorher.',
  },
};
