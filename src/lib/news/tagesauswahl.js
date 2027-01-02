// «Tagesauswahl» und «Ruhende Fragen» (Noah «1a» «3a» 02.01.2027, Thread «Wi gaht's + Datenanalyse»)
export default {
  title: 'Fewer questions, better questions',
  lead: 'Each round of «Wi gaht\'s?» now asks your four core questions and a few changing ones, and a question you always answer the same way rests for a while.',
  points: [
    { text: 'Each round asks sleep, battery, mood and satisfaction and three changing questions; the others wait under «More questions». Every question comes round again after a few days', go: { href: '#/me/abfragen', where: 'Ich › Wi gaht\'s, Settings of the questions, «A selection each day».' } },
    { text: 'A question you answered the same way five times in a row asks once a week; «Daily again» brings it back', go: { href: '#/me/abfragen', where: 'Ich › Wi gaht\'s, Settings of the questions, «Resting questions».' } },
  ],
  test: [
    'Open Ich › Wi gaht\'s and unfold «Settings of the questions»: «A selection each day» is on with «More». Open Heute in the evening: the line says about 6 questions wait, not 24. Under «More questions» on the evening page the others wait.',
    'In «Settings of the questions», «Resting questions» says none rests until you answer a question the same way five days in a row; then it shows up there with «Daily again».',
  ],
  de: {
    'Fewer questions, better questions': 'Weniger Fragen, bessere Fragen',
    'Each round of «Wi gaht\'s?» now asks your four core questions and a few changing ones, and a question you always answer the same way rests for a while.': 'Jede Runde von «Wi gaht\'s?» fragt jetzt deine vier Kernfragen und ein paar wechselnde, und eine Frage, die du immer gleich beantwortest, ruht eine Weile.',
    'Each round asks sleep, battery, mood and satisfaction and three changing questions; the others wait under «More questions». Every question comes round again after a few days': 'Jede Runde fragt Schlaf, Akku, Stimmung und Zufriedenheit und drei wechselnde Fragen; die anderen warten unter «Weitere Fragen». Jede Frage kommt nach ein paar Tagen wieder dran',
    'Ich › Wi gaht\'s, Settings of the questions, «A selection each day».': 'Ich › Wi gaht\'s, Einstellungen der Fragen, «Jeden Tag eine Auswahl».',
    'A question you answered the same way five times in a row asks once a week; «Daily again» brings it back': 'Eine Frage, die du fünf Mal hintereinander gleich beantwortet hast, fragt nur noch einmal pro Woche; «Wieder täglich» holt sie zurück',
    'Ich › Wi gaht\'s, Settings of the questions, «Resting questions».': 'Ich › Wi gaht\'s, Einstellungen der Fragen, «Ruhende Fragen».',
    'Open Ich › Wi gaht\'s and unfold «Settings of the questions»: «A selection each day» is on with «More». Open Heute in the evening: the line says about 6 questions wait, not 24. Under «More questions» on the evening page the others wait.': 'Öffne Ich › Wi gaht\'s und klappe «Einstellungen der Fragen» auf: «Jeden Tag eine Auswahl» ist bei «Mehr» an. Öffne Heute am Abend: die Zeile sagt etwa 6 Fragen warten, nicht 24. Unter «Weitere Fragen» auf der Abendseite warten die anderen.',
    'In «Settings of the questions», «Resting questions» says none rests until you answer a question the same way five days in a row; then it shows up there with «Daily again».': 'Unter «Einstellungen der Fragen» sagt «Ruhende Fragen», dass keine ruht, bis du eine Frage fünf Tage hintereinander gleich beantwortest; dann steht sie dort mit «Wieder täglich».',
  },
};
