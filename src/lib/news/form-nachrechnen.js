// «Selber nachrechnen» (Noah 07.12.2026, Lernprojekt «Fitness, Müdigkeit und Form»): ein Tag der Form-Rechnung in einzelnen Schritten
export default {
  title: 'Calculate your form yourself',
  lead: 'Pick a day and see step by step how the app gets fitness, fatigue and form from your activities.',
  points: [
    { text: 'On «Form and recovery», open «How the app counts»: «Calculate it yourself» shows one day with your own numbers', go: { href: '#/flow/form', where: 'Shows at the bottom of the page, inside the closed line «How the app counts», once your activities from Strava are in.', steps: [{ sel: '[data-form-how] summary' }, { sel: '[data-nachrechnen]' }] } },
  ],
  small: [{ box: 'new', text: 'Each step says in a short sentence why fitness moves slowly and fatigue quickly' }],
  test: [
    'Open Analysis › Body › Form and recovery, scroll to the bottom and tap «How the app counts».',
    'Under «Calculate it yourself» pick a day with a ride: you see the load of the ride (power against your FTP), then fitness, fatigue and form with the sums written out.',
    'Pick a day without an activity: the load is 0, and fatigue falls faster than fitness.',
  ],
  since: [],
  de: {
    'Shows at the bottom of the page, inside the closed line «How the app counts», once your activities from Strava are in.': 'Steht unten auf der Seite, in der geschlossenen Zeile «So rechnet die App», sobald deine Aktivitäten von Strava da sind.',
    'Calculate your form yourself': 'Deine Form selber nachrechnen',
    'Pick a day and see step by step how the app gets fitness, fatigue and form from your activities.': 'Wähle einen Tag und sieh Schritt für Schritt, wie die App aus deinen Aktivitäten Fitness, Müdigkeit und Form rechnet.',
    'On «Form and recovery», open «How the app counts»: «Calculate it yourself» shows one day with your own numbers': 'Öffne auf «Form und Erholung» die Zeile «So rechnet die App»: «Selber nachrechnen» zeigt einen Tag mit deinen eigenen Zahlen',
    'Each step says in a short sentence why fitness moves slowly and fatigue quickly': 'Jeder Schritt sagt in einem kurzen Satz, warum die Fitness sich langsam und die Müdigkeit schnell bewegt',
    'Open Analysis › Body › Form and recovery, scroll to the bottom and tap «How the app counts».': 'Öffne Auswerten › Körper › Form und Erholung, scrolle ganz nach unten und tippe auf «So rechnet die App».',
    'Under «Calculate it yourself» pick a day with a ride: you see the load of the ride (power against your FTP), then fitness, fatigue and form with the sums written out.': 'Wähle unter «Selber nachrechnen» einen Tag mit einer Fahrt: Du siehst die Belastung der Fahrt (Leistung gegen deine FTP), dann Fitness, Müdigkeit und Form mit ausgeschriebenen Rechnungen.',
    'Pick a day without an activity: the load is 0, and fatigue falls faster than fitness.': 'Wähle einen Tag ohne Aktivität: Die Belastung ist 0, und die Müdigkeit sinkt schneller als die Fitness.',
  },
};
