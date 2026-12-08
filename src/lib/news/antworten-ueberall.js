// «Antworten überall nutzen» (Noah «1a 2a 3a 4a 5b» 08.12.2026): your answers of «Wi gaht's?» show where they are used (Form, Woche, Was die App über dich weiss)
export default {
  title: 'Your answers are used where you look at your numbers',
  lead: 'Form shows how you felt about the night next to the watch, Week in review shows battery, mood and satisfaction, and «What the app knows about you» lists where each answer goes. A small sign «From your answers» tells you when a number comes from you.',
  points: [
    { text: 'Open Form and recovery: «Felt and measured» puts your answer about the night next to the sleep of the watch', go: { href: '#/flow/form', where: 'Form and recovery, under «What stands out».' } },
    { text: 'Open Week in review: the line «How you felt» shows battery, mood and satisfaction next to the training hours', go: { href: '#/auswerten/woche', where: 'Week in review, under «What stands out».' } },
    { text: 'Open «What the app knows about you»: «Where your answers go» lists every question and where its answers are used', go: { href: '#/me/weiss', where: 'Ich, What the app knows about you, at the end of the page.' } },
  ],
  test: [
    'Open Form and recovery: «Felt and measured» shows 7 days of bars; a tap on «From your answers» opens the answers behind it.',
    'Open Week in review and open the line «How you felt»: battery, mood and satisfaction of the period next to the period before.',
    'Open «What the app knows about you»: at the end «Where your answers go» names where every question is used; «Change the questions» leads to your questions.',
  ],
  de: {
    'Your answers are used where you look at your numbers': 'Deine Antworten werden dort gebraucht, wo du deine Zahlen ansiehst',
    'Form shows how you felt about the night next to the watch, Week in review shows battery, mood and satisfaction, and «What the app knows about you» lists where each answer goes. A small sign «From your answers» tells you when a number comes from you.': 'Form zeigt, wie du die Nacht gefühlt hast, neben der Uhr. Der Wochenblick zeigt Akku, Stimmung und Zufriedenheit, und «Was die App über dich weiss» listet, wohin jede Antwort fliesst. Ein kleines Zeichen «Aus deinen Antworten» sagt dir, wenn eine Zahl von dir kommt.',
    'Open Form and recovery: «Felt and measured» puts your answer about the night next to the sleep of the watch': 'Öffne Form und Erholung: «Gefühlt und gemessen» stellt deine Antwort zur Nacht neben den Schlaf der Uhr',
    'Form and recovery, under «What stands out».': 'Form und Erholung, unter «Was auffällt».',
    'Open Week in review: the line «How you felt» shows battery, mood and satisfaction next to the training hours': 'Öffne den Wochenblick: Die Zeile «Wie du dich gefühlt hast» zeigt Akku, Stimmung und Zufriedenheit neben den Trainingsstunden',
    'Week in review, under «What stands out».': 'Wochenblick, unter «Was auffällt».',
    'Open «What the app knows about you»: «Where your answers go» lists every question and where its answers are used': 'Öffne «Was die App über dich weiss»: «Wohin deine Antworten fliessen» listet jede Frage und wo ihre Antworten gebraucht werden',
    'Ich, What the app knows about you, at the end of the page.': 'Ich, Was die App über dich weiss, am Ende der Seite.',
    'Open Form and recovery: «Felt and measured» shows 7 days of bars; a tap on «From your answers» opens the answers behind it.': 'Öffne Form und Erholung: «Gefühlt und gemessen» zeigt 7 Tage als Balken; ein Tipp auf «Aus deinen Antworten» öffnet die Antworten dahinter.',
    'Open Week in review and open the line «How you felt»: battery, mood and satisfaction of the period next to the period before.': 'Öffne den Wochenblick und die Zeile «Wie du dich gefühlt hast»: Akku, Stimmung und Zufriedenheit des Zeitraums neben dem Zeitraum davor.',
    'Open «What the app knows about you»: at the end «Where your answers go» names where every question is used; «Change the questions» leads to your questions.': 'Öffne «Was die App über dich weiss»: am Ende nennt «Wohin deine Antworten fliessen», wo jede Frage gebraucht wird; «Fragen ändern» führt zu deinen Fragen.',
  },
};
