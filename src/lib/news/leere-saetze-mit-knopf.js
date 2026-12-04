// «Vier Sätze ohne Knopf» (Noah 04.12.2026 «a»): a line that says «nothing yet» now also says what to do
export default {
  title: 'No dead ends on Packing and the collection',
  lead: 'Four lines that said «nothing yet» now have a button or a tap for the next step.',
  points: [
    { text: 'On the collection wall the shelf «Fog sea» has the button «New day» in its empty line', go: { href: '#/debrief/sammlung', steps: [{ sel: '[data-shelf-empty]' }], where: 'Shows while you have no fog sea day.' } },
    { text: 'A trip without a route has the button «Choose a GPX file» in the line about Komoot, Garmin and Strava', go: { href: '#/pack', steps: [{ sel: '[data-route-pick]' }], where: 'Shows on a trip that has no route yet.' } },
    { text: 'The lines «Night glasses: not in your material yet» get the button «New item», and the line «No forecast for these days yet» opens the trip window with the start place', go: { href: '#/pack', steps: [{ sel: '[data-ampel-row="weather"]' }], where: 'Shows on a planned trip that has no forecast yet.' } },
  ],
  small: [],
  test: ['Open the collection wall without a fog sea day: the shelf «Fog sea» shows «New day»; tap it and the window opens.', 'Open a trip without a route: the line about Komoot, Garmin and Strava has «Choose a GPX file».'],
  since: [],
  de: {
    'No dead ends on Packing and the collection': 'Keine Sackgassen mehr bei Packen und Sammlung',
    'Four lines that said «nothing yet» now have a button or a tap for the next step.': 'Vier Zeilen, die «noch nichts» sagten, haben jetzt einen Knopf oder einen Tipp für den nächsten Schritt.',
    'On the collection wall the shelf «Fog sea» has the button «New day» in its empty line': 'In der Sammel-Wand hat das Fach «Nebelmeer» in der leeren Zeile den Knopf «Neuer Tag»',
    'Shows while you have no fog sea day.': 'Erscheint, solange du keinen Nebelmeer-Tag hast.',
    'A trip without a route has the button «Choose a GPX file» in the line about Komoot, Garmin and Strava': 'Eine Tour ohne Route hat in der Zeile über Komoot, Garmin und Strava den Knopf «GPX-Datei wählen»',
    'Shows on a trip that has no route yet.': 'Erscheint bei einer Tour, die noch keine Route hat.',
    'The lines «Night glasses: not in your material yet» get the button «New item», and the line «No forecast for these days yet» opens the trip window with the start place': 'Die Zeilen «Nachtbrille: noch nicht in deinem Material» bekommen den Knopf «Neues Teil», und die Zeile «Noch keine Vorhersage für diese Tage» öffnet das Tour-Fenster mit dem Startort',
    'Shows on a planned trip that has no forecast yet.': 'Erscheint bei einer geplanten Tour, die noch keine Vorhersage hat.',
    'Open the collection wall without a fog sea day: the shelf «Fog sea» shows «New day»; tap it and the window opens.': 'Öffne die Sammel-Wand ohne Nebelmeer-Tag: Das Fach «Nebelmeer» zeigt «Neuer Tag»; tippe darauf, und das Fenster öffnet sich.',
    'Open a trip without a route: the line about Komoot, Garmin and Strava has «Choose a GPX file».': 'Öffne eine Tour ohne Route: Die Zeile über Komoot, Garmin und Strava hat «GPX-Datei wählen».',
  },
};
