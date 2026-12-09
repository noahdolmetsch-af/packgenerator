// «Strava ist beendet» (Noah «1a» 08.12.2026, Ausfall-Test): a third choice under «Fetch rides» on the Strava page
export default {
  title: 'Strava is over: one switch',
  lead: 'When Strava stops working with the app, one choice ends every fetch and every message. Your fetched rides stay.',
  points: [{ text: 'Strava page › Fetching rides › «Strava has ended»: nothing is fetched and nothing is said any more', go: { href: '#/bikes?tab=care&view=strava', where: 'Me › Connections › Strava, once Strava is connected: «Fetching rides», third choice.', steps: [{ text: 'Strava has ended' }] } }],
  small: [{ box: 'new', text: 'The way back: choose «Automatically when opening» again' }],
  test: [
    'Open the Strava page (connected) and choose «Strava has ended» under «Fetching rides».',
    'The button «Fetch now» is gone and a calm line says why; the fetched rides are still there.',
    'Choose «Automatically when opening» again: the button is back.',
  ],
  since: [],
  de: {
    'Strava is over: one switch': 'Strava ist vorbei: ein Schalter',
    'When Strava stops working with the app, one choice ends every fetch and every message. Your fetched rides stay.': 'Wenn Strava mit der App nicht mehr geht, beendet eine Wahl jedes Holen und jede Meldung. Deine geholten Fahrten bleiben.',
    'Strava page › Fetching rides › «Strava has ended»: nothing is fetched and nothing is said any more': 'Strava-Seite › Fahrten holen › «Strava ist beendet»: nichts wird mehr geholt und nichts mehr gemeldet',
    'Me › Connections › Strava, once Strava is connected: «Fetching rides», third choice.': 'Ich › Verbindungen › Strava, sobald Strava verbunden ist: «Fahrten holen», dritte Wahl.',
    'Strava has ended': 'Strava ist beendet',
    'The way back: choose «Automatically when opening» again': 'Der Weg zurück: wähle wieder «Automatisch beim Öffnen»',
    'Open the Strava page (connected) and choose «Strava has ended» under «Fetching rides».': 'Öffne die Strava-Seite (verbunden) und wähle unter «Fahrten holen» «Strava ist beendet».',
    'The button «Fetch now» is gone and a calm line says why; the fetched rides are still there.': 'Der Knopf «Jetzt holen» ist weg, eine ruhige Zeile sagt warum; die geholten Fahrten sind noch da.',
    'Choose «Automatically when opening» again: the button is back.': 'Wähle wieder «Automatisch beim Öffnen»: der Knopf ist zurück.',
  },
};
