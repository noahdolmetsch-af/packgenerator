// «Pulsverlauf einer Einheit auffindbar» (Noah 01.12.2026, Thema «Pulsverlauf auffindbar»): the heart rate curve of an activity in two taps
export default {
  title: 'Find the heart rate curve of an activity',
  lead: 'Search «Puls» and the first hit leads to your activities; every activity shows its heart rate over time.',
  points: [
    { text: 'The search for «Puls», «Pulsverlauf» or «Herzfrequenz» leads first to Training › Activities', go: { href: '#/flow/training?view=list', where: 'Search, then Training › Activities.' } },
    { text: 'Training › Activities says in one sentence what you find when you open an activity', go: { href: '#/flow/training?view=list', where: 'Training › Activities, once Strava has brought an activity.' } },
    { text: 'On «Geschafft» a link «See all activities with heart rate» leads to the list (only when there are activities)', go: { href: '#/flow/training', where: 'On «Geschafft» after a tick on Active, when there are activities.' } },
  ],
  test: [
    'Type «Puls» into the search: the first hit is «Heart rate over time of an activity»; tap it.',
    'Training › Activities opens; under the title stands «Open any activity: heart rate over time, zones, route.» Open an activity from Strava: «Heart rate over time» stands on its page.',
    'Tick an activity on Active: on «Geschafft» the link «See all activities with heart rate» leads to the same list.',
  ],
  since: [],
  de: {
    'Find the heart rate curve of an activity': 'Den Pulsverlauf einer Einheit finden',
    'Search «Puls» and the first hit leads to your activities; every activity shows its heart rate over time.': 'Suche «Puls»: Der erste Treffer führt zu deinen Aktivitäten; jede Einheit zeigt ihren Puls über die Zeit.',
    'The search for «Puls», «Pulsverlauf» or «Herzfrequenz» leads first to Training › Activities': 'Die Suche nach «Puls», «Pulsverlauf» oder «Herzfrequenz» führt zuerst zu Training › Aktivitäten',
    'Search, then Training › Activities.': 'Suche, dann Training › Aktivitäten.',
    'Training › Activities, once Strava has brought an activity.': 'Training › Aktivitäten, sobald Strava eine Einheit gebracht hat.',
    'On «Geschafft» after a tick on Active, when there are activities.': 'Auf «Geschafft» nach einem Haken auf Aktiv, wenn es Einheiten gibt.',
    'Training › Activities says in one sentence what you find when you open an activity': 'Training › Aktivitäten sagt in einem Satz, was du findest, wenn du eine Einheit öffnest',
    'On «Geschafft» a link «See all activities with heart rate» leads to the list (only when there are activities)': 'Auf «Geschafft» führt ein Link «Alle Einheiten mit Puls ansehen» zur Liste (nur wenn es Einheiten gibt)',
    'Type «Puls» into the search: the first hit is «Heart rate over time of an activity»; tap it.': 'Tippe «Puls» in die Suche: Der erste Treffer ist «Puls über die Zeit einer Einheit»; tippe ihn an.',
    'Training › Activities opens; under the title stands «Open any activity: heart rate over time, zones, route.» Open an activity from Strava: «Heart rate over time» stands on its page.': 'Training › Aktivitäten öffnet sich; unter dem Titel steht «Jede Einheit öffnen: Puls über die Zeit, Zonen, Strecke.» Öffne eine Einheit aus Strava: «Puls über die Zeit» steht auf ihrer Seite.',
    'Tick an activity on Active: on «Geschafft» the link «See all activities with heart rate» leads to the same list.': 'Hake auf Aktiv eine Aktivität ab: Auf «Geschafft» führt der Link «Alle Einheiten mit Puls ansehen» zur selben Liste.',
  },
};
