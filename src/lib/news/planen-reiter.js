// «Planen und Rückschau vereinen» 4a (Noah 27.11.2026 «1b 2b 3a 4a 5a», Thread «Abhaken auf einen Blick verbessern», Schritt 2)
export default {
  title: 'My training plan and the training plans are tabs of the week',
  lead: 'In Training › Week a second row now holds the three pages of the week: My week, My training plan and Training plans.',
  points: [
    { text: 'Under the switch «Week · Activities · Analyses» tap «My training plan» or «Training plans»: the same row stays on both pages', go: { href: '#/flow/training', steps: [{ sel: '[data-week-tabs]' }], where: 'Training, under the switch «Week · Activities · Analyses».' } },
    { text: 'On Active under «This week» two links are left: «My week» and «Week in review»', go: { href: '#/flow', steps: [{ sel: '[data-to-planen]' }] } },
  ],
  small: [{ box: 'new', text: 'The old addresses of the two pages stay; the weekly plan is one tap from «My week».' }],
  test: [
    'On Active under «This week» tap «My week»: Training › Week opens with the row «My week · My training plan · Training plans».',
    'Tap «Training plans»: the plans show and the row stays; tap «My training plan»: your plan and what you did show.',
  ],
  since: [],
  de: {
    'My training plan and the training plans are tabs of the week': 'Mein Trainingsplan und die Trainingspläne sind Reiter der Woche',
    'In Training › Week a second row now holds the three pages of the week: My week, My training plan and Training plans.': 'In Training › Woche steht jetzt eine zweite Reihe mit den drei Seiten der Woche: Meine Woche, Mein Trainingsplan und Trainingspläne.',
    'Under the switch «Week · Activities · Analyses» tap «My training plan» or «Training plans»: the same row stays on both pages': 'Tippe unter dem Schalter «Woche · Aktivitäten · Analysen» auf «Mein Trainingsplan» oder «Trainingspläne»: dieselbe Reihe bleibt auf beiden Seiten',
    'Training, under the switch «Week · Activities · Analyses».': 'Training, unter dem Schalter «Woche · Aktivitäten · Analysen».',
    'On Active under «This week» two links are left: «My week» and «Week in review»': 'Auf Aktiv unter «Diese Woche» bleiben zwei Links: «Meine Woche» und «Wochenrückblick»',
    'The old addresses of the two pages stay; the weekly plan is one tap from «My week».': 'Die alten Adressen der beiden Seiten bleiben; der Wochenplan ist von «Meine Woche» aus einen Tipp entfernt.',
    'On Active under «This week» tap «My week»: Training › Week opens with the row «My week · My training plan · Training plans».': 'Tippe auf Aktiv unter «Diese Woche» auf «Meine Woche»: Training › Woche öffnet sich mit der Reihe «Meine Woche · Mein Trainingsplan · Trainingspläne».',
    'Tap «Training plans»: the plans show and the row stays; tap «My training plan»: your plan and what you did show.': 'Tippe auf «Trainingspläne»: die Pläne erscheinen und die Reihe bleibt; tippe auf «Mein Trainingsplan»: dein Plan und was du gemacht hast erscheinen.',
  },
};
