// «Alle Auswertungen ›» (Noah 27.11.2026 «3a», Thread «Abhaken auf einen Blick verbessern», Paket C)
export default {
  title: 'One way to all analyses',
  lead: 'Where you see tick figures, a line at the end now leads to Auswerten › Woche, the one place for the analyses.',
  points: [
    { text: 'Active, Sports year, Week in review and Form and recovery end with the line «All analyses»', go: { href: '#/flow/form', steps: [{ sel: '[data-alle-auswertungen]' }] } },
    { text: 'The line leads to Auswerten › Woche: your day, your week, the history of your ticks and what stands out', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-tagwoche]' }], where: 'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.' } },
  ],
  small: [{ box: 'new', text: 'Nothing was removed: all old places and addresses stay.' }],
  test: [
    'On Active, under «This week», tap «All analyses»: Auswerten › Woche opens with «Your day and your week» on top.',
    'Scroll to the end of Week in review: the same line stands there.',
  ],
  since: [],
  de: {
    'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.': 'Auswerten › Woche, Karte «Dein Tag und deine Woche»: erscheint, sobald die Woche Haken hat.',
    'One way to all analyses': 'Ein Weg zu allen Auswertungen',
    'Where you see tick figures, a line at the end now leads to Auswerten › Woche, the one place for the analyses.': 'Wo du Zahlen zu deinen Haken siehst, führt jetzt am Ende eine Zeile zu Auswerten › Woche, dem einen Ort für die Auswertungen.',
    'Active, Sports year, Week in review and Form and recovery end with the line «All analyses»': 'Aktiv, Sportjahr, Wochenrückblick und Form und Erholung enden mit der Zeile «Alle Auswertungen»',
    'The line leads to Auswerten › Woche: your day, your week, the history of your ticks and what stands out': 'Die Zeile führt zu Auswerten › Woche: dein Tag, deine Woche, der Verlauf deiner Haken und was auffällt',
    'Nothing was removed: all old places and addresses stay.': 'Nichts wurde entfernt: alle alten Orte und Adressen bleiben.',
    'On Active, under «This week», tap «All analyses»: Auswerten › Woche opens with «Your day and your week» on top.': 'Tippe auf Aktiv unter «Diese Woche» auf «Alle Auswertungen»: Auswerten › Woche öffnet sich oben mit «Dein Tag und deine Woche».',
    'Scroll to the end of Week in review: the same line stands there.': 'Scrolle ans Ende des Wochenrückblicks: dort steht dieselbe Zeile.',
  },
};
