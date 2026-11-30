// «Frage des Moments» (Noah 30.11.2026 «1-5a», Thread «Wie geht's-Fragen täglich sichtbar machen»): one question on Heute, one tap
export default {
  title: 'One question for the moment',
  lead: 'Under the greeting on Today the app asks one question at a time: sleep and battery in the morning, mood and satisfaction in the evening.',
  points: [
    { text: 'On Today a strip under the greeting asks one question; one tap answers it and it is saved at once, with your usual value next to it', go: { href: '#/', steps: [{ sel: '[data-moment]' }], where: 'Today, under the greeting: in the morning «Morning question», from 18:00 «Evening question».' } },
    { text: '«Not today» puts the question away until the next round; «Change» corrects an answer; «More questions» opens the round', go: { href: '#/', where: 'Today, in the strip under the greeting.' } },
    { text: 'The evening asks about 8 questions instead of 20: the four core questions come first, the others come now and then as «question of the day» and stay switchable in «Wi gaht\'s?»', go: { href: '#/me/abfragen', where: 'Me › Your questions: the questions that are off can be switched on again with one tap.' } },
  ],
  small: [{ box: 'new', text: 'In the window of the round, sleep and battery (morning) or mood and satisfaction (evening) come first' }],
  test: [
    'Open Today in the morning: under the greeting stands «Morning question» with one question; tap an answer.',
    'The answer shows as a line with a check mark; the next question follows. Tap «Change» to correct an answer.',
    'Tap «Not today»: the strip goes away until the evening round.',
    'Open Me › Your questions: «19 questions on»; switch a question on again with its switch.',
  ],
  since: [],
  de: {
    'One question for the moment': 'Eine Frage für den Moment',
    'Under the greeting on Today the app asks one question at a time: sleep and battery in the morning, mood and satisfaction in the evening.': 'Unter dem Gruss auf Heute fragt die App eine Frage nach der anderen: am Morgen Schlaf und Akku, am Abend Stimmung und Zufriedenheit.',
    'On Today a strip under the greeting asks one question; one tap answers it and it is saved at once, with your usual value next to it': 'Auf Heute fragt eine Zeile unter dem Gruss eine Frage; ein Tipp beantwortet sie, sie ist sofort gespeichert, mit deinem Üblichen daneben',
    'Today, under the greeting: in the morning «Morning question», from 18:00 «Evening question».': 'Heute, unter dem Gruss: am Morgen «Frage am Morgen», ab 18:00 «Frage am Abend».',
    '«Not today» puts the question away until the next round; «Change» corrects an answer; «More questions» opens the round': '«Heute nicht» legt die Frage bis zur nächsten Runde weg; «Ändern» korrigiert eine Antwort; «Weitere Fragen» öffnet die Runde',
    'Today, in the strip under the greeting.': 'Heute, in der Zeile unter dem Gruss.',
    'The evening asks about 8 questions instead of 20: the four core questions come first, the others come now and then as «question of the day» and stay switchable in «Wi gaht\'s?»': 'Der Abend fragt etwa 8 statt 20 Fragen: die vier Kernfragen zuerst, die anderen kommen ab und zu als «Frage des Tages» und bleiben in «Wi gaht\'s?» einschaltbar',
    'Me › Your questions: the questions that are off can be switched on again with one tap.': 'Ich › Deine Fragen: Ausgeschaltete Fragen lassen sich mit einem Tipp wieder einschalten.',
    'In the window of the round, sleep and battery (morning) or mood and satisfaction (evening) come first': 'Im Fenster der Runde stehen Schlaf und Akku (morgens) oder Stimmung und Zufriedenheit (abends) zuerst',
    'Open Today in the morning: under the greeting stands «Morning question» with one question; tap an answer.': 'Öffne Heute am Morgen: Unter dem Gruss steht «Frage am Morgen» mit einer Frage; tippe eine Antwort.',
    'The answer shows as a line with a check mark; the next question follows. Tap «Change» to correct an answer.': 'Die Antwort steht als Zeile mit Haken; die nächste Frage folgt. Tippe auf «Ändern», um eine Antwort zu korrigieren.',
    'Tap «Not today»: the strip goes away until the evening round.': 'Tippe auf «Heute nicht»: Die Zeile verschwindet bis zur Abendrunde.',
    'Open Me › Your questions: «19 questions on»; switch a question on again with its switch.': 'Öffne Ich › Deine Fragen: «19 Fragen an»; schalte eine Frage mit ihrem Schalter wieder ein.',
  },
};
