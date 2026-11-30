// «Fehlende Gym-Einheiten» (Noah 27.11.2026 «1a 2a 3a 4a»): the watch workouts that were thrown away are offered, and they are seen
export default {
  title: 'Your watch workouts are not lost',
  lead: 'Workouts of your watch called «Sport» or «Aerobic Workout» are offered for the gym, and «Count?» now stands on Active.',
  points: [
    { text: '«Count?» stands under the tiles of Active; on Today a quiet line says how many watch workouts do not count yet', go: { href: '#/flow', steps: [{ sel: '[data-fitbit-zaehlen]' }], where: 'Active, under the tiles: the card «Count?». It shows only while your watch knows workouts without a tick.' } },
    { text: 'The same sport twice in your list (Gym, Ice hockey) offers «Merge …» under the tiles', go: { href: '#/flow', steps: [{ sel: '[data-doppelt]' }], where: 'Active, under the tiles: the hint «appears twice». It shows only while a sport stands twice in your list.' } },
    { text: 'The tick history starts with 30 days, and the sports year at «Everything» says how far back it reaches and how many units come from Strava', go: { href: '#/auswerten/sportjahr', steps: [{ sel: '[data-period-bar] [data-key="all"]' }, { sel: '[data-sj-from]' }] } },
  ],
  small: [{ box: 'new', text: 'Nothing counts by itself: a workout counts only when you tap «Count it»' }],
  test: ['Open Active: under the tiles «Count?» lists the workouts of your watch; tap «Count it» on one and then «Undo».', 'Open Analysis › Week: the tick history shows the last 30 days.'],
  since: [],
  de: {
    'Your watch workouts are not lost': 'Deine Trainings von der Uhr gehen nicht mehr verloren',
    'Workouts of your watch called «Sport» or «Aerobic Workout» are offered for the gym, and «Count?» now stands on Active.': 'Trainings deiner Uhr mit dem Namen «Sport» oder «Aerobic Workout» werden fürs Gym angeboten, und «Zählen?» steht jetzt auf Aktiv.',
    '«Count?» stands under the tiles of Active; on Today a quiet line says how many watch workouts do not count yet': '«Zählen?» steht auf Aktiv unter den Kacheln; auf Heute sagt eine ruhige Zeile, wie viele Trainings der Uhr noch nicht zählen',
    'The same sport twice in your list (Gym, Ice hockey) offers «Merge …» under the tiles': 'Steht dieselbe Sportart zweimal in deiner Liste (Gym, Eishockey), bietet Aktiv unter den Kacheln «Zusammenlegen …» an',
    'The tick history starts with 30 days, and the sports year at «Everything» says how far back it reaches and how many units come from Strava': 'Der Haken-Verlauf beginnt mit 30 Tagen, und das Sportjahr sagt bei «Alles», wie weit es zurückreicht und wie viele Einheiten aus Strava kommen',
    'Nothing counts by itself: a workout counts only when you tap «Count it»': 'Nichts zählt von selbst: Ein Training zählt erst, wenn du «Zählen» tippst',
    'Active, under the tiles: the card «Count?». It shows only while your watch knows workouts without a tick.': 'Aktiv, unter den Kacheln: die Karte «Zählen?». Sie erscheint nur, solange deine Uhr Trainings ohne Haken kennt.',
    'Active, under the tiles: the hint «appears twice». It shows only while a sport stands twice in your list.': 'Aktiv, unter den Kacheln: der Hinweis «kommt zweimal vor». Er erscheint nur, solange eine Sportart zweimal in deiner Liste steht.',
    'Open Active: under the tiles «Count?» lists the workouts of your watch; tap «Count it» on one and then «Undo».': 'Öffne Aktiv: Unter den Kacheln listet «Zählen?» die Trainings deiner Uhr; tippe bei einem auf «Zählen» und danach auf «Rückgängig».',
    'Open Analysis › Week: the tick history shows the last 30 days.': 'Öffne Auswerten › Woche: Der Haken-Verlauf zeigt die letzten 30 Tage.',
  },
};
