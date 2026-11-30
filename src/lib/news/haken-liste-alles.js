// «Haken-Verlauf › Liste: alle Haken seit Beginn» (Noah 30.11.2026 «1a 2a 3a»): nothing was lost, the list only showed a short period
export default {
  title: 'All your ticks since the beginning',
  lead: 'The tick list can show every tick since the beginning, and a Strava tick names the device that recorded it.',
  points: [
    { text: 'In the list, «Show all … ticks since …» adds all the older months, closed until you open one', go: { href: '#/auswerten/woche', steps: [{ text: 'List' }] } },
    { text: 'A Strava tick names the device that recorded it, for example «Garmin Edge 1040», where Strava knows it', go: { href: '#/auswerten/woche', steps: [{ text: 'List' }] } },
  ],
  small: [{ box: 'new', text: 'Older ticks by hand still say «device not known»: the app did not write the device then' }],
  test: [
    'Open Auswerten › Woche, scroll to «Tick history» and tap «List».',
    'Tap «Show all … ticks since …»: the months before the chosen period appear below the weeks, each closed.',
    'Open a month: its days and ticks stand there with the time, what was logged and where it came from.',
  ],
  since: [],
  de: {
    'All your ticks since the beginning': 'Alle deine Haken seit Beginn',
    'The tick list can show every tick since the beginning, and a Strava tick names the device that recorded it.': 'Die Haken-Liste zeigt auf Wunsch jeden Haken seit Beginn, und ein Strava-Haken nennt das Gerät, das ihn aufgezeichnet hat.',
    'In the list, «Show all … ticks since …» adds all the older months, closed until you open one': 'In der Liste holt «Alle … Haken seit … zeigen» alle älteren Monate dazu, zugeklappt, bis du einen öffnest',
    'A Strava tick names the device that recorded it, for example «Garmin Edge 1040», where Strava knows it': 'Ein Strava-Haken nennt das Gerät, das ihn aufgezeichnet hat, zum Beispiel «Garmin Edge 1040», wo Strava es kennt',
    'Older ticks by hand still say «device not known»: the app did not write the device then': 'Ältere Haken von Hand sagen weiter «Gerät unbekannt»: Die App hat das Gerät damals nicht mitgeschrieben',
    'Open Auswerten › Woche, scroll to «Tick history» and tap «List».': 'Öffne Auswerten › Woche, scrolle zu «Haken-Verlauf» und tippe auf «Liste».',
    'Tap «Show all … ticks since …»: the months before the chosen period appear below the weeks, each closed.': 'Tippe auf «Alle … Haken seit … zeigen»: Die Monate vor dem gewählten Zeitraum erscheinen unter den Wochen, jeder zugeklappt.',
    'Open a month: its days and ticks stand there with the time, what was logged and where it came from.': 'Öffne einen Monat: Seine Tage und Haken stehen da mit Uhrzeit, was geloggt wurde und woher er kam.',
  },
};
