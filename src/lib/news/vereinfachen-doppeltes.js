// «App vereinfachen, Doppeltes entfernen» (Noah «1-4a» 19.12.2026): one page for the list of functions, one page for reminders
export default {
  title: 'Help and reminders each on one page',
  lead: 'Three pages that showed the same list of functions are one now, and the reminders have one page instead of four.',
  points: [
    { text: '«Help and functions» has three views: Functions, With steps (the handbook) and Map (the map of the app)', go: { href: '#/features', steps: [{ sel: '[data-funktionen-ansicht] a[data-key="steps"]' }] } },
    { text: '«Reminders» is one page: In the app, To the phone and Alerts are rows that open in place', go: { href: '#/me/reminders', steps: [{ sel: '[data-er-head="phone"]' }] } },
  ],
  small: [
    { box: 'new', text: 'Every old address still works and opens the right view or row' },
    { box: 'new', text: '«Map of the app» is no longer a row of its own in Me; it is a view of «Help and functions»' },
  ],
  test: [
    'Open Me › Help and functions and tap «With steps», then «Map»: the handbook and the map of the app show under the same title.',
    'Go to Me › Reminders and tap «To the phone»: the settings of the phone reminders open under the row; tap the row again to close it.',
    'Tap «Alerts»: the news and alerts open in place. «Appointments» leads to your calendar page.',
  ],
  since: [],
  de: {
    'Help and reminders each on one page': 'Hilfe und Erinnerungen je auf einer Seite',
    'Three pages that showed the same list of functions are one now, and the reminders have one page instead of four.': 'Drei Seiten, die dieselbe Liste der Funktionen zeigten, sind jetzt eine, und die Erinnerungen haben eine Seite statt vier.',
    '«Help and functions» has three views: Functions, With steps (the handbook) and Map (the map of the app)': '«Hilfe und Funktionen» hat drei Ansichten: Funktionen, Mit Schritten (das Handbuch) und Karte (die Karte der App)',
    '«Reminders» is one page: In the app, To the phone and Alerts are rows that open in place': '«Erinnerungen» ist eine Seite: In der App, Aufs Handy und Hinweise sind Zeilen, die sich an Ort und Stelle öffnen',
    'Every old address still works and opens the right view or row': 'Jede alte Adresse geht weiter und öffnet die richtige Ansicht oder Zeile',
    '«Map of the app» is no longer a row of its own in Me; it is a view of «Help and functions»': '«Karte der App» ist keine eigene Zeile mehr unter Ich, sondern eine Ansicht von «Hilfe und Funktionen»',
    'Open Me › Help and functions and tap «With steps», then «Map»: the handbook and the map of the app show under the same title.': 'Öffne Ich › Hilfe und Funktionen und tippe auf «Mit Schritten», dann auf «Karte»: Das Handbuch und die Karte der App stehen unter demselben Titel.',
    'Go to Me › Reminders and tap «To the phone»: the settings of the phone reminders open under the row; tap the row again to close it.': 'Gehe zu Ich › Erinnerungen und tippe auf «Aufs Handy»: Die Einstellungen der Handy-Erinnerungen öffnen sich unter der Zeile; tippe die Zeile noch einmal, um sie zu schliessen.',
    'Tap «Alerts»: the news and alerts open in place. «Appointments» leads to your calendar page.': 'Tippe auf «Hinweise»: Die Neuigkeiten und Hinweise öffnen sich an Ort und Stelle. «Termine» führt zur Seite mit deinem Kalender.',
  },
};
