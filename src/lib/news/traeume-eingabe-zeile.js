// «Träume am Handy» (Noah 04.12.2026 «1a 2a 3a», impeccable-Gesamttest Punkt 2): the list «Your dreams» starts higher.
export default {
  title: 'Dreams: the list starts higher',
  lead: 'On a phone «Your dreams» stands nearer to the top: adding a dream is one line.',
  points: [
    { text: 'Adding a dream is one line with «Add» and a «?» that explains «A link becomes a dream»', go: { href: '#/trips/dreams', steps: [{ sel: '[data-dream-add]' }], where: 'Trips › Dreams.' } },
    { text: '«Tour suggestions» and «New municipalities» are two small chips in one row', go: { href: '#/trips/dreams', steps: [{ sel: '[data-dreams-suggest]' }], where: 'Trips › Dreams.' } },
  ],
  small: [{ box: 'new', text: 'The long sentence about the functions of the page stands under the list' }],
  test: ['Open Trips › Dreams on a phone: the line to add a dream and the two chips stand above the list, the list starts about 480 pixels higher.', 'Tap the «?» next to «Add»: it explains «A link becomes a dream» and the tour suggestions.'],
  since: [],
  de: {
    'Dreams: the list starts higher': 'Träume: die Liste beginnt weiter oben',
    'On a phone «Your dreams» stands nearer to the top: adding a dream is one line.': 'Am Handy steht «Deine Träume» näher am oberen Rand: Einen Traum hinzuzufügen ist eine Zeile.',
    'Adding a dream is one line with «Add» and a «?» that explains «A link becomes a dream»': 'Einen Traum hinzuzufügen ist eine Zeile mit «Hinzufügen» und einem «?», das «Ein Link wird ein Traum» erklärt',
    'Trips › Dreams.': 'Touren › Träume.',
    '«Tour suggestions» and «New municipalities» are two small chips in one row': '«Tourenvorschläge» und «Neue Gemeinden» sind zwei kleine Chips in einer Zeile',
    'The long sentence about the functions of the page stands under the list': 'Der lange Satz über die Funktionen der Seite steht unter der Liste',
    'Open Trips › Dreams on a phone: the line to add a dream and the two chips stand above the list, the list starts about 480 pixels higher.': 'Öffne Touren › Träume am Handy: Die Zeile zum Hinzufügen und die zwei Chips stehen über der Liste, die Liste beginnt rund 480 Pixel weiter oben.',
    'Tap the «?» next to «Add»: it explains «A link becomes a dream» and the tour suggestions.': 'Tippe auf das «?» neben «Hinzufügen»: Es erklärt «Ein Link wird ein Traum» und die Tourenvorschläge.',
  },
};
