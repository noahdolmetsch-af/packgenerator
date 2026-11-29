// «Draussen-Challenge zählt Training der Uhr» (Noah 29.11.2026 «1a», Thread Tagesrückblick Gestern)
export default {
  title: 'Your watch counts for the outdoor challenge',
  lead: 'A walk, hike, run or ride that your watch recorded now counts for the outdoor challenge, even when it never reached Strava.',
  points: [
    { text: 'Workouts of your watch outdoors (walking, hiking, running, a ride that is not on the trainer) count by themselves; the card says how many minutes came from Strava, from the watch and from you', go: { href: '#/', where: 'Today, the card Outdoors.' } },
    { text: 'When Strava has the same session, it is counted only once: Strava wins, so nothing counts twice', go: { href: '#/', where: 'Today, the card Outdoors.' } },
  ],
  small: [{ box: 'new', text: 'The card, the line on Today, the week, the review of yesterday and the phone reminder all show the same minutes' }],
  test: ['Open Today and look at the card Outdoors; it shows the minutes of today with the line «of that … min from the watch» when your watch has a walk or a ride.', 'Open the week on Today: the day with the walk counts as reached when the minutes reach your daily goal.', 'Open the pencil on the card: the field «Minutes per day» shows your daily goal; change it if it is not 90.'],
  since: [],
  de: {
    'Your watch counts for the outdoor challenge': 'Deine Uhr zählt für die Draussen-Challenge',
    'A walk, hike, run or ride that your watch recorded now counts for the outdoor challenge, even when it never reached Strava.': 'Ein Spaziergang, eine Wanderung, ein Lauf oder eine Fahrt, die deine Uhr aufgezeichnet hat, zählt jetzt für die Draussen-Challenge, auch wenn sie nie bei Strava ankam.',
    'Workouts of your watch outdoors (walking, hiking, running, a ride that is not on the trainer) count by themselves; the card says how many minutes came from Strava, from the watch and from you': 'Trainings deiner Uhr draussen (Gehen, Wandern, Laufen, eine Fahrt nicht auf der Rolle) zählen von selbst; die Karte sagt, wie viele Minuten aus Strava, von der Uhr und von dir kamen',
    'Today, the card Outdoors.': 'Heute, die Karte Draussen.',
    'When Strava has the same session, it is counted only once: Strava wins, so nothing counts twice': 'Hat Strava dieselbe Einheit, zählt sie nur einmal: Strava gewinnt, so zählt nichts doppelt',
    'The card, the line on Today, the week, the review of yesterday and the phone reminder all show the same minutes': 'Die Karte, die Zeile auf Heute, die Woche, der Rückblick auf gestern und die Handy-Erinnerung zeigen dieselben Minuten',
    'Open Today and look at the card Outdoors; it shows the minutes of today with the line «of that … min from the watch» when your watch has a walk or a ride.': 'Öffne Heute und schau auf die Karte Draussen; sie zeigt die Minuten von heute mit der Zeile «davon … Min von der Uhr», wenn deine Uhr einen Spaziergang oder eine Fahrt hat.',
    'Open the week on Today: the day with the walk counts as reached when the minutes reach your daily goal.': 'Öffne die Woche auf Heute: Der Tag mit dem Spaziergang zählt als erreicht, wenn die Minuten dein Tagesziel erreichen.',
    'Open the pencil on the card: the field «Minutes per day» shows your daily goal; change it if it is not 90.': 'Öffne den Stift auf der Karte: Das Feld «Minuten pro Tag» zeigt dein Tagesziel; ändere es, wenn es nicht 90 ist.',
  },
};
