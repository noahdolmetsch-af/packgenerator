// «Frag deine Daten» (Noah «1 alle 4 ideen jetzt, 4a» und «mit gemini», «b» 10.12.2026): fixed questions about the week's numbers, and Gemini only with a tick and a full preview
export default {
  title: 'Ask your numbers',
  lead: 'Ask «How many hours did I train this week?» and the app answers from your own numbers. Gemini only gets your numbers when you tick it, after you see everything.',
  points: [
    {
      text: 'The question line answers hours this week, sleep, resting pulse and HRV from the same numbers as Today',
      go: { href: '#/assistent', steps: [{ sel: 'input[type="search"]' }], where: 'Search and Assistant, in the question field. Try «How many hours did I train this week?».' },
    },
    {
      text: 'In «Ask Gemini» the tick «Send my numbers with it» shows the whole text first and sends only from «Send to Gemini»',
      go: { href: '#/assistent/gemini', steps: [{ sel: '[data-gemini-numbers-tick]' }], where: 'Search and Assistant › Ask Gemini, under the buttons.' },
    },
  ],
  small: [{ box: 'new', text: 'The tick is off again after every question; nothing leaves the device without «Send to Gemini»' }],
  test: [
    'Open the question line and type «How many hours did I train this week?»: the answer names the hours so far and last week, and «Open the week» leads to the week view.',
    'Open «Ask Gemini», write a question and set «Send my numbers with it»: tap «Ask Gemini». A box shows exactly the text that would go to Google. «Do not send» sends nothing; «Send to Gemini» sends it and the tick is off again.',
  ],
  since: [],
  de: {
    'Ask your numbers': 'Frag deine Zahlen',
    'Ask «How many hours did I train this week?» and the app answers from your own numbers. Gemini only gets your numbers when you tick it, after you see everything.': 'Frag «Wie viele Stunden habe ich diese Woche trainiert?», und die App antwortet aus deinen eigenen Zahlen. Gemini bekommt deine Zahlen nur mit deinem Haken, nachdem du alles gesehen hast.',
    'The question line answers hours this week, sleep, resting pulse and HRV from the same numbers as Today': 'Die Fragezeile beantwortet Stunden dieser Woche, Schlaf, Ruhepuls und HFV mit denselben Zahlen wie Heute',
    'Search and Assistant, in the question field. Try «How many hours did I train this week?».': 'Suche und Assistent, im Fragefeld. Probiere «Wie viele Stunden habe ich diese Woche trainiert?».',
    'In «Ask Gemini» the tick «Send my numbers with it» shows the whole text first and sends only from «Send to Gemini»': 'In «Frag Gemini» zeigt der Haken «Meine Zahlen mitschicken» zuerst den ganzen Text und schickt erst mit «An Gemini senden»',
    'Search and Assistant › Ask Gemini, under the buttons.': 'Suche und Assistent › Frag Gemini, unter den Knöpfen.',
    'The tick is off again after every question; nothing leaves the device without «Send to Gemini»': 'Der Haken ist nach jeder Frage wieder aus; ohne «An Gemini senden» verlässt nichts das Gerät',
    'Open the question line and type «How many hours did I train this week?»: the answer names the hours so far and last week, and «Open the week» leads to the week view.': 'Öffne die Fragezeile und schreibe «Wie viele Stunden habe ich diese Woche trainiert?»: die Antwort nennt die Stunden bisher und die Vorwoche, «Woche öffnen» führt zur Wochenansicht.',
    'Open «Ask Gemini», write a question and set «Send my numbers with it»: tap «Ask Gemini». A box shows exactly the text that would go to Google. «Do not send» sends nothing; «Send to Gemini» sends it and the tick is off again.': 'Öffne «Frag Gemini», schreibe eine Frage und setze «Meine Zahlen mitschicken»: tippe «Frag Gemini». Ein Kasten zeigt genau den Text, der an Google ginge. «Nicht senden» schickt nichts; «An Gemini senden» schickt ihn und der Haken ist wieder aus.',
  },
};
