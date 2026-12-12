// «Abend-Runde in der Tageskarte» (Noah «1-5a» 11.12.2026, Thread «Wi gaht's + Datenanalyse»): the evening questions are asked in the day card
export default {
  title: 'The evening round now sits in the day card',
  lead: 'From 18:00 the day card on Heute asks the questions of «Wi gaht\'s?» one after the other: one tap each, you can skip, go back or say «Not now». It also no longer says «Morning round» in the evening.',
  points: [
    { text: 'From 18:00 the day card asks the evening round question by question, with «Question 1 of 8» and a bar', go: { href: '#/', where: 'Heute, the day card, in the evening part.' } },
    { text: 'Skip a question, go back one, or say «Not now»: the rest waits until tomorrow, «Ask the rest now» brings it back', go: { href: '#/', where: 'Heute, the day card, under the open question.' } },
  ],
  test: [
    'In the evening (from 18:00) open Heute with the day card on it: the card says «Evening round» and «Question 1 of …»; a tap on a step answers and shows the next question.',
    'Tap «Skip», then «Back»: the skipped question comes again. Tap «Not now»: the card says «Not asked tonight.»; «Ask the rest now» brings the questions back.',
  ],
  de: {
    'The evening round now sits in the day card': 'Die Abend-Runde steht jetzt in der Tageskarte',
    'From 18:00 the day card on Heute asks the questions of «Wi gaht\'s?» one after the other: one tap each, you can skip, go back or say «Not now». It also no longer says «Morning round» in the evening.': 'Ab 18:00 stellt die Tageskarte auf Heute die Fragen von «Wi gaht\'s?» eine nach der anderen: je ein Tipp, du kannst überspringen, zurückgehen oder «Nicht jetzt» sagen. Am Abend steht dort auch nicht mehr «Morgen-Runde».',
    'From 18:00 the day card asks the evening round question by question, with «Question 1 of 8» and a bar': 'Ab 18:00 fragt die Tageskarte die Abend-Runde Frage für Frage, mit «Frage 1 von 8» und einem Balken',
    'Heute, the day card, in the evening part.': 'Heute, die Tageskarte, im Abendteil.',
    'Skip a question, go back one, or say «Not now»: the rest waits until tomorrow, «Ask the rest now» brings it back': 'Überspringe eine Frage, geh eine zurück oder sag «Nicht jetzt»: der Rest wartet bis morgen, «Den Rest jetzt fragen» holt ihn zurück',
    'Heute, the day card, under the open question.': 'Heute, die Tageskarte, unter der offenen Frage.',
    'In the evening (from 18:00) open Heute with the day card on it: the card says «Evening round» and «Question 1 of …»; a tap on a step answers and shows the next question.': 'Öffne am Abend (ab 18:00) Heute mit der Tageskarte darauf: die Karte sagt «Abend-Runde» und «Frage 1 von …»; ein Tipp auf eine Stufe antwortet und zeigt die nächste Frage.',
    'Tap «Skip», then «Back»: the skipped question comes again. Tap «Not now»: the card says «Not asked tonight.»; «Ask the rest now» brings the questions back.': 'Tippe «Überspringen», dann «Zurück»: die übersprungene Frage kommt wieder. Tippe «Nicht jetzt»: die Karte sagt «Heute Abend nicht gefragt.»; «Den Rest jetzt fragen» holt die Fragen zurück.',
  },
};
