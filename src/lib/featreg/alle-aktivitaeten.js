// «Alle Aktivitäten als Tabelle» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a»): eine Seite mit allem, was du gemacht hast, filterbar, mit wählbaren Spalten
export default {
  features: [
    { id: 'f.allactivities', group: 'active', title: 'Activities|page', text: 'One table of everything you did, newest first: Strava, your Fitbit watch (Google Health), what you ticked and the quiet things (meditation, sauna). Filter by sport, race or quiet, search a name or a note, choose the columns (resting pulse, sleep before, power, calories …), see the sum of your choice and save the rows as a file for Excel. The top line says when Strava and Google Health were last fetched. Open an activity to shorten it when you forgot to stop the timer, or to enter the speed of a treadmill run.', href: '#/flow/alle', words: 'alle aktivitaeten tabelle liste training strava google health fitbit abgehakt meditation sauna tennis rennen filter spalten ruhepuls schlaf notiz excel csv datei summe sortieren suche logbuch uebersicht all activities table kuerzen gekuerzt vergessen gestoppt stoppen zu lang laufband tempo geschwindigkeit shorten cut treadmill speed', moment: 'zurueck' },
  ],
  howto: { 'f.allactivities': ['Open Training › Activities (or tap «All activities» on Today).', 'Tap a sport, «Races» or «Quiet», or type a word in the search.', 'Tap «Columns» to choose what it shows, or «As file» to save the rows.'] },
  handbook: {
    'f.allactivities': {
      on: 'Needs Strava, your Fitbit watch or a ticked sport',
      steps: ['Open Training › Activities (or tap «All activities» on Today).', 'Tap a sport, «Races» or «Quiet», or type a word in the search.', 'Tap «Columns» to choose what it shows, or «As file» to save the rows.'],
      example: 'Example: tap «Tennis» and see every game with its length, your resting pulse that day and your note.',
    },
  },
  home: { 'f.allactivities': '#/flow/alle' },
};
