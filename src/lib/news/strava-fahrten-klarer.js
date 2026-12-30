// «Strava-Fahrten klarer» (Noah 29.12.2026 «alle befunde lösen», Impeccable-Test der Seite «Wochenfahrten»): Kopf ohne Text, Zeiten wie «1 h 19», Ansichten am Handy sichtbar, leere Werte weg, deutsche Strava-Typen, neuer Name
export default {
  title: 'Strava rides, clearer',
  lead: 'The page of your Strava rides is called «Strava rides» and starts with the list: no text above it, times like «1 h 19», the views in sight on a phone and no empty values.',
  points: [
    { text: 'The page «Weekly rides» is now «Strava rides»; its first ride shows on the first screen of a phone', go: { href: '#/trips/rides' } },
    { text: 'On a phone «Rows ▾» next to «Filter» switches to tiles, map and calendar', go: { href: '#/trips/rides', steps: [{ sel: '[data-act-view-select]' }], where: 'On a phone: the field «Rows ▾» next to «Filter» on the page Strava rides. A computer shows the four views as buttons.' } },
    { text: 'On a computer a ride shows only the values it has; «No heart rate» is one small word', go: { href: '#/trips/rides' } },
  ],
  small: [
    { box: 'new', text: '«Elapsed» is written like «Duration»: «1 h 19» instead of «00:01:19:34»; the exact time is on the page of the ride', go: { href: '#/trips/rides' } },
    { box: 'new', text: 'Strava’s type shows in German («E-mountain bike ride»), and only when the name does not say it already', go: { href: '#/trips/rides' } },
    { box: 'new', text: 'The sentence that stood above the list is in the «?» window; «Upload ride» is a quiet button under the title', go: { href: '#/trips/rides', steps: [{ aria: 'Help for this page' }] } },
  ],
  test: [
    'Open Analysis › Weekly rides on a phone: the title, then «Upload ride» and the list; the first ride with its numbers is on the first screen.',
    'Tap the field «Rows ▾» next to the filter and choose «Calendar»: the calendar opens.',
    'On a computer: a ride without heart rate shows «No heart rate.» as a small word in its value line, not as a row of its own.',
  ],
  since: [],
  de: {
    'Strava rides, clearer': 'Die Strava-Fahrten, klarer',
    'The page of your Strava rides is called «Strava rides» and starts with the list: no text above it, times like «1 h 19», the views in sight on a phone and no empty values.': 'Die Seite deiner Strava-Fahrten heisst «Strava-Fahrten» und beginnt mit der Liste: kein Text darüber, Zeiten wie «1 h 19», die Ansichten am Handy in Sicht und keine leeren Werte.',
    'The page «Weekly rides» is now «Strava rides»; its first ride shows on the first screen of a phone': 'Die Seite «Wochenfahrten» heisst jetzt «Strava-Fahrten»; die erste Fahrt steht am Handy auf dem ersten Bildschirm',
    'On a phone «Rows ▾» next to «Filter» switches to tiles, map and calendar': 'Am Handy wechselt «Zeilen ▾» neben «Filter» zu Kacheln, Karte und Kalender',
    'On a phone: the field «Rows ▾» next to «Filter» on the page Strava rides. A computer shows the four views as buttons.': 'Am Handy: das Feld «Zeilen ▾» neben «Filter» auf der Seite Strava-Fahrten. Am Computer stehen die vier Ansichten als Knöpfe da.',
    'On a computer a ride shows only the values it has; «No heart rate» is one small word': 'Am Computer zeigt eine Fahrt nur die Werte, die sie hat; «Ohne Puls» ist ein kleines Wort',
    '«Elapsed» is written like «Duration»: «1 h 19» instead of «00:01:19:34»; the exact time is on the page of the ride': '«Verstrichen» steht wie «Dauer»: «1 h 19» statt «00:01:19:34»; die genaue Zeit steht auf der Seite der Fahrt',
    'Strava’s type shows in German («E-mountain bike ride»), and only when the name does not say it already': 'Der Typ von Strava steht auf Deutsch («E-Mountainbike-Fahrt») und nur, wenn der Name ihn nicht schon sagt',
    'The sentence that stood above the list is in the «?» window; «Upload ride» is a quiet button under the title': 'Der Satz, der über der Liste stand, steht im «?»-Fenster; «Fahrt hochladen» ist ein ruhiger Knopf unter dem Titel',
    'Open Analysis › Weekly rides on a phone: the title, then «Upload ride» and the list; the first ride with its numbers is on the first screen.': 'Öffne am Handy Auswerten › Strava-Fahrten: der Titel, dann «Fahrt hochladen» und die Liste; die erste Fahrt mit ihren Zahlen steht auf dem ersten Bildschirm.',
    'Tap the field «Rows ▾» next to the filter and choose «Calendar»: the calendar opens.': 'Tippe das Feld «Zeilen ▾» neben dem Filter und wähle «Kalender»: der Kalender öffnet sich.',
    'On a computer: a ride without heart rate shows «No heart rate.» as a small word in its value line, not as a row of its own.': 'Am Computer: eine Fahrt ohne Puls zeigt «Ohne Puls.» als kleines Wort in ihrer Wertezeile, nicht als eigene Zeile.',
  },
};
