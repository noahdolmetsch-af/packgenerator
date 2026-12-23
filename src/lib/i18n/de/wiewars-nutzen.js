// «Wie war's?» nutzen (Noah «1c 2a 3b 4a 5a» 23.12.2026, docs/decisions/wiewars-nutzen.md): was die drei Wörter leicht, gut, hart zurückgeben.
// Rechnung: src/lib/antworten/wiewars.js; Zeilen: FeelAsk (Satz nach dem Tipp), TrainingAct (Gefühl gegen Messwert), Auswerten › Woche, Heute › «Dein Körper heute».
export default {
  'The {n}. hard session this week.': 'Die {n}. harte Einheit diese Woche.',
  'The {n}. hard session of the week before.': 'Die {n}. harte Einheit in der Woche davor.',
  'Last time, same sport ({day}): «{word}».': 'Letztes Mal, gleiche Sportart ({day}): «{word}».',
  'Harder than usual: at {m} you usually say «{word}».': 'Härter als sonst: bei {m} sagst du sonst «{word}».',
  'Easier than usual: at {m} you usually say «{word}».': 'Leichter als sonst: bei {m} sagst du sonst «{word}».',
  'As usual: at {m} you usually say «{word}».': 'Wie sonst: bei {m} sagst du sonst «{word}».',
  'This week (Monday to today) you called {n} sessions «hard».': 'Diese Woche (Montag bis heute) hast du {n} Einheiten «hart» genannt.',
  'Your answer counts in Auswerten, in the hint of the week on Heute and, for Strava activities without heart rate, in the plans. It travels with the sync and the backup.':
    'Deine Antwort zählt in Auswerten, im Wochenhinweis auf Heute und, bei Strava-Aktivitäten ohne Puls, in den Trainingsplänen. Sie reist mit dem Abgleich und der Sicherung.',
  'Your own answer, in three words or 1 to 10. It travels with the sync and the backup.': 'Deine eigene Antwort, in drei Wörtern oder von 1 bis 10. Sie reist mit dem Abgleich und der Sicherung.',
  '«How was it?» in this period: {light} light, {good} good, {hard} hard.': "«Wie war's?» in diesem Zeitraum: {light} leicht, {good} gut, {hard} hart.",
  'Only your own answers against your own pulse or power. Never a cause.': 'Nur deine eigenen Antworten gegen deinen eigenen Puls oder deine eigene Leistung. Nie eine Ursache.',
  'Battery, mood, satisfaction and «How was it?»': "Akku, Stimmung, Zufriedenheit und «Wie war's?»",
  '«How was it?» after training': "«Wie war's?» nach dem Training",
  'In the last {d} days you answered {n} time with light, good or hard.': 'In den letzten {d} Tagen hast du {n}-mal mit leicht, gut oder hart geantwortet.',
  'In the last {d} days you answered {n} times with light, good or hard.': 'In den letzten {d} Tagen hast du {n}-mal mit leicht, gut oder hart geantwortet.',
  'Auswerten › Week: your words and where word and pulse do not go together': 'Auswerten › Woche: deine Wörter und wo Wort und Puls nicht zusammenpassen',
  'Heute: one quiet line when three or more sessions of a week were hard': 'Heute: eine ruhige Zeile, wenn drei oder mehr Einheiten einer Woche hart waren',
  'Under the word: the hard sessions of the week and the last time of the same sport': 'Unter dem Wort: die harten Einheiten der Woche und das letzte Mal derselben Sportart',
  'Training plans: for Strava activities without heart rate': 'Trainingspläne: bei Strava-Aktivitäten ohne Puls',
};
