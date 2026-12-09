// Fakten der Einheit (Noah 08.12.2026 «Daten 1a 2a 3a 4a», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'Quiet facts under every workout',
  lead: 'Under the numbers of a workout the app now says in one or two small lines what the numbers alone do not: did the pulse rise towards the end, how fast did it fall afterwards, how did you sleep before and how is your cardio fitness.',
  points: [
    { text: 'On a long ride the pulse rise towards the end stands under the numbers («The pulse rose by 6 % towards the end»), and the recovery after the end also for a Strava ride when your watch kept measuring', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten: open a long ride.' } },
    { text: 'The night before (sleep, HRV, resting pulse) and your cardio fitness with the value of four weeks ago stand under the numbers of a workout of your watch and of a ride', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten: open a workout.' } },
  ],
  small: [],
  test: [
    'Open a ride of an hour or more with a power meter: under the numbers stands one small line with the rise of the pulse from the first to the second half; a short ride or an interval ride shows none.',
    'Open a workout of your watch on a day with a night measured: a small line «Nacht davor» names sleep, HRV and resting pulse, and «Kardio-Fitness» the value of the day.',
  ],
  since: [],
  de: {
    'Quiet facts under every workout': 'Ruhige Fakten unter jedem Training',
    'Under the numbers of a workout the app now says in one or two small lines what the numbers alone do not: did the pulse rise towards the end, how fast did it fall afterwards, how did you sleep before and how is your cardio fitness.': 'Unter den Zahlen eines Trainings sagt die App jetzt in ein, zwei kleinen Zeilen, was die Zahlen allein nicht sagen: Stieg der Puls gegen Ende, wie schnell fiel er danach, wie hast du davor geschlafen und wie steht deine Kardio-Fitness.',
    'On a long ride the pulse rise towards the end stands under the numbers («The pulse rose by 6 % towards the end»), and the recovery after the end also for a Strava ride when your watch kept measuring': 'Bei einer langen Fahrt steht der Pulsanstieg gegen Ende unter den Zahlen («Der Puls stieg gegen Ende um 6 %»), und die Erholung nach dem Ende auch bei einer Strava-Fahrt, wenn deine Uhr weitergemessen hat',
    'The night before (sleep, HRV, resting pulse) and your cardio fitness with the value of four weeks ago stand under the numbers of a workout of your watch and of a ride': 'Die Nacht davor (Schlaf, HRV, Ruhepuls) und deine Kardio-Fitness mit dem Wert von vor vier Wochen stehen unter den Zahlen eines Trainings der Uhr und einer Fahrt',
    'Training › Aktivitäten: open a long ride.': 'Training › Aktivitäten: eine lange Fahrt öffnen.',
    'Training › Aktivitäten: open a workout.': 'Training › Aktivitäten: ein Training öffnen.',
    'Open a ride of an hour or more with a power meter: under the numbers stands one small line with the rise of the pulse from the first to the second half; a short ride or an interval ride shows none.': 'Öffne eine Fahrt von einer Stunde oder mehr mit Leistungsmesser: Unter den Zahlen steht eine kleine Zeile mit dem Anstieg des Pulses von der ersten zur zweiten Hälfte; eine kurze Fahrt oder eine Intervallfahrt zeigt keine.',
    'Open a workout of your watch on a day with a night measured: a small line «Nacht davor» names sleep, HRV and resting pulse, and «Kardio-Fitness» the value of the day.': 'Öffne ein Training deiner Uhr an einem Tag mit gemessener Nacht: Eine kleine Zeile «Nacht davor» nennt Schlaf, HRV und Ruhepuls, «Kardio-Fitness» den Wert des Tages.',
  },
};
