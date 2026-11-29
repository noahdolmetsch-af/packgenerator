// Fitbit-Training im Plan-Vergleich (Noah «a» und «aaa» 29.11.2026)
export default {
  title: 'Your watch counts in the plan comparison',
  lead: 'A unit that only your Fitbit recorded no longer stands as not done in «Plan erfüllt?».',
  points: [
    { text: 'A workout of your watch counts as done for the planned unit of that day and sport, also without an answer; the row says «from the watch»', go: 'f.weekplan' },
    { text: 'Your answer (light, good, hard) stands in for the zone, like Strava without a pulse', go: 'f.weekplan' },
    { text: 'Nothing counts twice: what Strava has as well (Garmin wins) and plain walks of the watch are left out', go: 'f.weekplan' },
  ],
  small: [],
  test: ['Open Training › Analysen › Plan erfüllt? with a plan that has a unit on a day your watch recorded a workout: the row shows the time and «von der Uhr» instead of «nicht gemacht».', 'A workout that your Garmin recorded through Strava as well counts once.'],
  since: [],
  de: {
    'Your watch counts in the plan comparison': 'Deine Uhr zählt im Plan-Vergleich',
    'A unit that only your Fitbit recorded no longer stands as not done in «Plan erfüllt?».': 'Eine Einheit, die nur dein Fitbit aufgezeichnet hat, steht in «Plan erfüllt?» nicht mehr als nicht gemacht.',
    'A workout of your watch counts as done for the planned unit of that day and sport, also without an answer; the row says «from the watch»': 'Ein Training deiner Uhr zählt als erledigt für die geplante Einheit desselben Tages und derselben Sportart, auch ohne Antwort; die Zeile sagt «von der Uhr»',
    'Your answer (light, good, hard) stands in for the zone, like Strava without a pulse': 'Deine Antwort (leicht, gut, hart) steht für die Zone, wie bei Strava ohne Puls',
    'Nothing counts twice: what Strava has as well (Garmin wins) and plain walks of the watch are left out': 'Nichts zählt doppelt: Was Strava auch hat (Garmin gewinnt) und einfache Spaziergänge der Uhr bleiben draussen',
    'Open Training › Analysen › Plan erfüllt? with a plan that has a unit on a day your watch recorded a workout: the row shows the time and «von der Uhr» instead of «nicht gemacht».': 'Öffne Training › Analysen › Plan erfüllt? mit einem Plan, der an einem Tag eine Einheit hat, an dem deine Uhr ein Training aufgezeichnet hat: die Zeile zeigt die Zeit und «von der Uhr» statt «nicht gemacht».',
    'A workout that your Garmin recorded through Strava as well counts once.': 'Ein Training, das dein Garmin auch über Strava aufgezeichnet hat, zählt einmal.',
  },
};
