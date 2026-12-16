// «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026, Thread «Fragen an meine Gesundheits- und Sportdaten»)
export default {
  title: 'Ask the app about a sport and some days',
  lead: 'Ask «How much did I meditate in the last month?» or «How long was I on the treadmill in the last 30 days?» and the app answers from your own data.',
  points: [
    { text: 'In the Assistant (and in the search) a question about a sport or a day count gets an answer: time, number of units and the same days before', go: { href: '#/assistent', where: 'The Assistant: type «How long did I meditate in the last 30 days?» and tap Ask.' } },
    { text: 'A treadmill run counts as indoors: «Treadmill» and «outdoors» are told apart for running', go: { href: '#/assistent', where: 'The Assistant: ask «How long did I run indoors in the last 30 days?».' } },
  ],
  small: [
    { box: 'new', text: 'Resting pulse, HRV, sleep and steps over «the last 3 months» or «last year» too', go: { href: '#/assistent' } },
    { box: 'new', text: '«How many units per sport in the last 30 days?» lists the sports, each a link to its year', go: { href: '#/assistent' } },
  ],
  test: [
    'Open the Assistant and type «How much did I meditate in the last month?» then tap Ask: the card says the days, the time and the number of units.',
    'Ask «How long was I on the treadmill in the last 30 days?»: the card counts only the runs your watch calls treadmill.',
    'Ask «How often was I at the gym in the last 30 days?» (or any activity of yours): the card names the units and the time and links to the sport.',
  ],
  since: [],
  ohneBild: 'The answer is a card on the Assistant that appears after a typed question; it is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Ask the app about a sport and some days': 'Frag die App nach einer Sportart und einigen Tagen',
    'Ask «How much did I meditate in the last month?» or «How long was I on the treadmill in the last 30 days?» and the app answers from your own data.': 'Frag «Wie viel habe ich im letzten Monat meditiert?» oder «Wie lange war ich in den letzten 30 Tagen auf dem Laufband?» und die App antwortet aus deinen eigenen Daten.',
    'In the Assistant (and in the search) a question about a sport or a day count gets an answer: time, number of units and the same days before': 'Im Assistenten (und in der Suche) bekommt eine Frage zu einer Sportart oder zu einer Anzahl Tage eine Antwort: Zeit, Zahl der Einheiten und die gleich vielen Tage davor',
    'The Assistant: type «How long did I meditate in the last 30 days?» and tap Ask.': 'Der Assistent: tippe «Wie lange habe ich in den letzten 30 Tagen meditiert?» und tippe auf Fragen.',
    'A treadmill run counts as indoors: «Treadmill» and «outdoors» are told apart for running': 'Ein Lauf auf dem Laufband zählt als drinnen: Beim Laufen werden «Laufband» und «draussen» unterschieden',
    'The Assistant: ask «How long did I run indoors in the last 30 days?».': 'Der Assistent: frag «Wie lange bin ich in den letzten 30 Tagen indoor gerannt?».',
    'Resting pulse, HRV, sleep and steps over «the last 3 months» or «last year» too': 'Ruhepuls, HFV, Schlaf und Schritte auch über «die letzten 3 Monate» oder «letztes Jahr»',
    '«How many units per sport in the last 30 days?» lists the sports, each a link to its year': '«Wie viele Einheiten je Sportart in den letzten 30 Tagen?» listet die Sportarten, jede mit einem Link auf ihr Jahr',
    'Open the Assistant and type «How much did I meditate in the last month?» then tap Ask: the card says the days, the time and the number of units.': 'Öffne den Assistenten und tippe «Wie viel habe ich im letzten Monat meditiert?», dann auf Fragen: Die Karte nennt die Tage, die Zeit und die Zahl der Einheiten.',
    'Ask «How long was I on the treadmill in the last 30 days?»: the card counts only the runs your watch calls treadmill.': 'Frag «Wie lange war ich in den letzten 30 Tagen auf dem Laufband?»: Die Karte zählt nur die Läufe, die deine Uhr Laufband nennt.',
    'Ask «How often was I at the gym in the last 30 days?» (or any activity of yours): the card names the units and the time and links to the sport.': 'Frag «Wie oft war ich in den letzten 30 Tagen im Gym?» (oder nach einer anderen Aktivität von dir): Die Karte nennt die Einheiten und die Zeit und verlinkt auf die Sportart.',
  },
};
