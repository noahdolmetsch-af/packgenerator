// «Mehrere Rennen» (Noah 07.12.2026 «3»): another race before the race day of a training plan can be marked B or C
const WHERE = { href: '#/flow/plans/multi', where: 'Training › Woche › Trainingspläne, a plan «Back from the race day» with a race: the group «Other races before your race day». It shows only when another race lies before your race day.' };
export default {
  ohneBild: 'The group shows only when two races are marked in Trips, which the picture tool cannot set up on its own.',
  title: 'Several races in one training plan',
  lead: 'A smaller race before your big one can now be marked B or C, and the plan makes the weeks around it calmer.',
  points: [
    { text: 'In a training plan «Back from the race day» you mark every other race before your race day: «B race» (calmer week before and after) or «C race» (only the race week a little lighter)', go: WHERE },
    { text: '«The weeks» says under each calmer week which race it is for; the session on the race day is left out', go: WHERE },
  ],
  test: [
    'Mark two trips as races under Trips › Races. Open Training › Woche › Trainingspläne › a plan, choose «Back from the race day» and the later race.',
    'Under «Other races before your race day» tap «B race» for the earlier one: three weeks in «The weeks» carry a line like «Calmer before «…» (B)». «Not counted» takes it back.',
  ],
  since: [],
  de: {
    'Training › Woche › Trainingspläne, a plan «Back from the race day» with a race: the group «Other races before your race day». It shows only when another race lies before your race day.': 'Training › Woche › Trainingspläne, ein Plan «Rückwärts ab Renntag» mit einem Rennen: die Gruppe «Weitere Rennen vor deinem Renntag». Sie steht nur, wenn ein anderes Rennen vor deinem Renntag liegt.',
    'The group shows only when two races are marked in Trips, which the picture tool cannot set up on its own.': 'Die Gruppe erscheint nur, wenn zwei Rennen in Touren markiert sind; das Bilder-Werkzeug kann das nicht allein einrichten.',
    'Several races in one training plan': 'Mehrere Rennen in einem Trainingsplan',
    'A smaller race before your big one can now be marked B or C, and the plan makes the weeks around it calmer.': 'Ein kleineres Rennen vor deinem grossen kann jetzt als B oder C markiert werden, und der Plan macht die Wochen rundherum ruhiger.',
    'In a training plan «Back from the race day» you mark every other race before your race day: «B race» (calmer week before and after) or «C race» (only the race week a little lighter)': 'In einem Trainingsplan «Rückwärts ab Renntag» merkst du jedes andere Rennen vor deinem Renntag: «B-Rennen» (ruhigere Woche davor und danach) oder «C-Rennen» (nur die Rennwoche etwas leichter)',
    '«The weeks» says under each calmer week which race it is for; the session on the race day is left out': '«Die Wochen» sagt unter jeder ruhigeren Woche, für welches Rennen sie ist; die Einheit am Renntag fällt weg',
    'Mark two trips as races under Trips › Races. Open Training › Woche › Trainingspläne › a plan, choose «Back from the race day» and the later race.': 'Markiere zwei Touren als Rennen unter Touren › Rennen. Öffne Training › Woche › Trainingspläne › einen Plan, wähle «Rückwärts ab Renntag» und das spätere Rennen.',
    'Under «Other races before your race day» tap «B race» for the earlier one: three weeks in «The weeks» carry a line like «Calmer before «…» (B)». «Not counted» takes it back.': 'Tippe unter «Weitere Rennen vor deinem Renntag» beim früheren auf «B-Rennen»: drei Wochen in «Die Wochen» tragen eine Zeile wie «Ruhiger vor «…» (B)». «Nicht beachten» nimmt es zurück.',
  },
};
