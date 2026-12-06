// «Zählen?» führt zur Einheit der Uhr (Noah 06.12.2026 «Weiter», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'From «Count?» to the workout of the watch',
  lead: 'A workout that «Count?» is unsure about opens its page with the numbers and the pulse over the time, so you can decide with a look.',
  points: [
    { text: 'An open doubt in «Count?» has a link «See the workout with its pulse»', go: { href: '#/flow/sports', where: 'Aktiv › My activities › Count?: open a workout with a doubt.' } },
  ],
  small: [],
  test: [
    'Open Aktiv › My activities, open a row under «To check» in the card «Count?»: the link «See the workout with its pulse» opens the page of the workout.',
    'Go back with the arrow: the card is there as before.',
  ],
  since: [],
  de: {
    'From «Count?» to the workout of the watch': 'Von «Zählen?» zur Einheit der Uhr',
    'A workout that «Count?» is unsure about opens its page with the numbers and the pulse over the time, so you can decide with a look.': 'Ein Training, bei dem «Zählen?» unsicher ist, öffnet seine Seite mit den Zahlen und dem Puls über die Zeit, so entscheidest du mit einem Blick.',
    'An open doubt in «Count?» has a link «See the workout with its pulse»': 'Ein offener Zweifel in «Zählen?» hat einen Link «Einheit der Uhr mit Puls ansehen»',
    'Aktiv › My activities › Count?: open a workout with a doubt.': 'Aktiv › Meine Aktivitäten › Zählen?: ein Training mit Zweifel öffnen.',
    'Open Aktiv › My activities, open a row under «To check» in the card «Count?»: the link «See the workout with its pulse» opens the page of the workout.': 'Öffne Aktiv › Meine Aktivitäten und dort in der Karte «Zählen?» eine Zeile unter «Zum Prüfen»: Der Link «Einheit der Uhr mit Puls ansehen» öffnet die Seite der Einheit.',
    'Go back with the arrow: the card is there as before.': 'Geh mit dem Pfeil zurück: Die Karte steht wie vorher da.',
  },
};
