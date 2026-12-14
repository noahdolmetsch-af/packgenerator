// «Bereich Auswerten verbessern» (Noah «1-5a» 13.12.2026, Pakete B, C, D): Stand starts with your questions, five tabs by question,
// one «üblich» everywhere and two fixed period switches
export default {
  title: 'Auswerten sorted by your questions',
  lead: 'Stand starts with today and your six questions, a new tab «Gut tut» holds what does you good, and every period switch uses the same words.',
  points: [
    { text: 'Stand: «Ready» and your six questions with their answer come first; the search field is gone and «All analyses» is at the end', go: { href: '#/auswerten', where: 'Auswerten › Stand.' } },
    { text: 'Five tabs: Stand, Wochenblick (with Sports year), Verlauf, Gut tut and Erreicht (with Learned); every old address still opens', go: { href: '#/me/wohl', where: 'Auswerten › Gut tut.' } },
    { text: '«Usual» is the middle half of your last 12 months everywhere, also on Fragen; the switches read 4 weeks · 3 months · 1 year · 2 years', go: { href: '#/auswerten/verlauf', where: 'Auswerten › Verlauf.' } },
  ],
  test: [
    'Open Auswerten: under «Ready» stand your questions, then your normal; «All analyses» is the last line of the page.',
    'Tap the tab «Gut tut»: What does me good, Correlations, What the app knows, Ideas, Wi gaht\'s? and Answers evaluated stand as chips.',
    'Open Verlauf: the switch reads «4 Wochen · 3 Monate · 1 Jahr · 2 Jahre», and «My watches and my recovery» further down follows it without a switch of its own.',
  ],
  since: [],
  de: {
    'Auswerten sorted by your questions': 'Auswerten nach deinen Fragen geordnet',
    'Stand starts with today and your six questions, a new tab «Gut tut» holds what does you good, and every period switch uses the same words.': 'Stand beginnt mit heute und deinen sechs Fragen, ein neuer Reiter «Gut tut» sammelt, was dir gut tut, und jeder Zeitraum-Schalter hat dieselben Wörter.',
    'Stand: «Ready» and your six questions with their answer come first; the search field is gone and «All analyses» is at the end': 'Stand: «Bereit» und deine sechs Fragen mit ihrer Antwort kommen zuerst; das Suchfeld ist weg und «Alle Auswertungen» steht am Ende.',
    'Auswerten › Stand.': 'Auswerten › Stand.',
    'Five tabs: Stand, Wochenblick (with Sports year), Verlauf, Gut tut and Erreicht (with Learned); every old address still opens': 'Fünf Reiter: Stand, Wochenblick (mit Sportjahr), Verlauf, Gut tut und Erreicht (mit Erkenntnisse); jede alte Adresse öffnet weiter.',
    'Auswerten › Gut tut.': 'Auswerten › Gut tut.',
    '«Usual» is the middle half of your last 12 months everywhere, also on Fragen; the switches read 4 weeks · 3 months · 1 year · 2 years': '«Üblich» ist überall die mittlere Hälfte deiner letzten 12 Monate, auch bei den Fragen; die Schalter heissen 4 Wochen · 3 Monate · 1 Jahr · 2 Jahre.',
    'Auswerten › Verlauf.': 'Auswerten › Verlauf.',
    'Open Auswerten: under «Ready» stand your questions, then your normal; «All analyses» is the last line of the page.': 'Öffne Auswerten: Unter «Bereit» stehen deine Fragen, dann dein Normal; «Alle Auswertungen» ist die letzte Zeile der Seite.',
    'Tap the tab «Gut tut»: What does me good, Correlations, What the app knows, Ideas, Wi gaht\'s? and Answers evaluated stand as chips.': 'Tippe auf den Reiter «Gut tut»: Was mir gut tut, Zusammenhänge, Was die App weiss, Ideen, Wi gaht\'s? und Antworten ausgewertet stehen als Chips.',
    'Open Verlauf: the switch reads «4 Wochen · 3 Monate · 1 Jahr · 2 Jahre», and «My watches and my recovery» further down follows it without a switch of its own.': 'Öffne Verlauf: Der Schalter heisst «4 Wochen · 3 Monate · 1 Jahr · 2 Jahre», und «Meine Uhren und meine Erholung» weiter unten folgt ihm ohne eigenen Schalter.',
  },
};
