// «Stand der Daten» (Noah 30.11.2026 «1-5a», Datenanalyse T-B): «Frag deine Daten» says how far the data reach by the last fetch
export default {
  title: 'The line «Data up to» tells the truth',
  lead: 'On «Ask your data» the line under an answer now reaches as far as Strava or Fitbit were last fetched, not only to the last day with a ride.',
  points: [
    { text: 'A week without a ride no longer looks like old data: «As of today, data up to yesterday» when Strava was fetched yesterday', go: { href: '#/auswerten/fragen', where: 'Auswerten › Ask your data, the small line under each answer.' } },
  ],
  small: [{ box: 'new', text: 'Without a fetch time (a file import) the line names the last day with a value, as before' }],
  test: [
    'Open Auswerten › Ask your data: under each answer stands «As of today, data up to …».',
    'Fetch Strava (Training › Strava › Fetch now) and open the page again: the cards that use Strava say «data up to today» even after a week without a ride.',
  ],
  since: [],
  de: {
    'The line «Data up to» tells the truth': 'Die Zeile «Daten bis» stimmt',
    'On «Ask your data» the line under an answer now reaches as far as Strava or Fitbit were last fetched, not only to the last day with a ride.': 'Auf «Frag deine Daten» reicht die Zeile unter einer Antwort jetzt so weit, wie Strava oder Fitbit zuletzt geholt wurden, nicht nur bis zum letzten Tag mit einer Fahrt.',
    'A week without a ride no longer looks like old data: «As of today, data up to yesterday» when Strava was fetched yesterday': 'Eine Woche ohne Fahrt sieht nicht mehr nach alten Daten aus: «Stand heute, Daten bis gestern», wenn Strava gestern geholt wurde',
    'Auswerten › Ask your data, the small line under each answer.': 'Auswerten › Frag deine Daten, die kleine Zeile unter jeder Antwort.',
    'Without a fetch time (a file import) the line names the last day with a value, as before': 'Ohne Abgleichzeit (Datei-Import) nennt die Zeile wie bisher den letzten Tag mit einem Wert',
    'Open Auswerten › Ask your data: under each answer stands «As of today, data up to …».': 'Öffne Auswerten › Frag deine Daten: Unter jeder Antwort steht «Stand heute, Daten bis …».',
    'Fetch Strava (Training › Strava › Fetch now) and open the page again: the cards that use Strava say «data up to today» even after a week without a ride.': 'Hole Strava (Training › Strava › Jetzt holen) und öffne die Seite noch einmal: Die Karten mit Strava sagen «Daten bis heute», auch nach einer Woche ohne Fahrt.',
  },
};
