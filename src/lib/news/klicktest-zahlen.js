// «Zahlen stimmen überall» (Noah 21.12.2026 «alle reparaturen und vorschläge», Thread «Auswerten und Trainingsfortschritt live prüfen»)
export default {
  title: 'Numbers that agree wherever they stand',
  lead: 'A live walk through Auswerten and Training with your backup found ten places where two pages said different things. They now say the same, or say what they count.',
  points: [
    { text: 'The year of bike kilometres is one number: «Fragen» now counts like «Reached» and the bike pages, and the year bars say «km, all sports»', go: { href: '#/auswerten/fragen', where: 'Auswerten › Stand › Fragen: «How is this year against last year?» now starts with «By bike this year …».' } },
    { text: 'What the watch wrote is no longer «only ticked off», and the week shows your own hours goal next to the plan goal', go: { href: '#/flow/training', where: 'Training › Week: under «Planned» a second line «Your hours goal for this week» when it differs from the goal of the plan.' } },
    { text: 'Records can no longer be impossible: a ride over several days is not «minutes in one day», and a mean per week needs four weeks', go: { href: '#/auswerten/sportjahr', where: 'Auswerten › Sport year › «Rest and rituals» and the table of best values.' } },
  ],
  small: [
    { box: 'new', text: '«This month» in the ride book names the rides that wait to be checked, the bike pages no longer show a running card, and the hours of a milestone are exact to the minute' },
  ],
  test: [
    'Open Auswerten › Fragen and Heute › Reached: the bike kilometres of this year are the same number.',
    'Open Training › Week: «of which … only ticked off» no longer counts units that your watch wrote down.',
    'Open Auswerten › Sport year on «Week» on a Monday: no «Mean 7 a week» under the rest and rituals.',
  ],
  since: [],
  ohneBild: 'Mostly numbers and labels on existing pages; the changed parts are shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Numbers that agree wherever they stand': 'Zahlen, die überall gleich stimmen',
    'A live walk through Auswerten and Training with your backup found ten places where two pages said different things. They now say the same, or say what they count.': 'Ein Rundgang durch Auswerten und Training mit deinem Backup fand zehn Stellen, an denen zwei Seiten Verschiedenes sagten. Jetzt sagen sie dasselbe oder sagen, was sie zählen.',
    'The year of bike kilometres is one number: «Fragen» now counts like «Reached» and the bike pages, and the year bars say «km, all sports»': 'Die Velo-Kilometer des Jahres sind eine Zahl: «Fragen» zählt jetzt wie «Erreicht» und die Velo-Seiten, und die Jahresbalken sagen «km, alle Sportarten»',
    'Auswerten › Stand › Fragen: «How is this year against last year?» now starts with «By bike this year …».': 'Auswerten › Stand › Fragen: «Wie steht dieses Jahr gegen letztes?» beginnt jetzt mit «Mit dem Velo dieses Jahr …».',
    'What the watch wrote is no longer «only ticked off», and the week shows your own hours goal next to the plan goal': 'Was die Uhr geschrieben hat, gilt nicht mehr als «nur abgehakt», und die Woche zeigt dein eigenes Stundenziel neben dem Ziel des Plans',
    'Training › Week: under «Planned» a second line «Your hours goal for this week» when it differs from the goal of the plan.': 'Training › Woche: unter «Geplant» steht eine zweite Zeile «Dein Stundenziel für diese Woche», wenn es vom Ziel des Plans abweicht.',
    'Records can no longer be impossible: a ride over several days is not «minutes in one day», and a mean per week needs four weeks': 'Rekorde sind nicht mehr unmöglich: Eine Fahrt über mehrere Tage sind nicht «Minuten an einem Tag», und ein Mittel pro Woche braucht vier Wochen',
    'Auswerten › Sport year › «Rest and rituals» and the table of best values.': 'Auswerten › Sportjahr › «Erholung und Rituale» und die Tabelle der Bestwerte.',
    '«This month» in the ride book names the rides that wait to be checked, the bike pages no longer show a running card, and the hours of a milestone are exact to the minute': '«Diesen Monat» im Fahrten-Buch nennt die Fahrten, die auf Prüfung warten, die Velo-Seiten zeigen keine Lauf-Karte mehr, und die Stunden eines Meilensteins stimmen auf die Minute',
    'Open Auswerten › Fragen and Heute › Reached: the bike kilometres of this year are the same number.': 'Öffne Auswerten › Fragen und Heute › Erreicht: Die Velo-Kilometer dieses Jahres sind dieselbe Zahl.',
    'Open Training › Week: «of which … only ticked off» no longer counts units that your watch wrote down.': 'Öffne Training › Woche: «davon … nur abgehakt» zählt keine Einheiten mehr, die deine Uhr aufgeschrieben hat.',
    'Open Auswerten › Sport year on «Week» on a Monday: no «Mean 7 a week» under the rest and rituals.': 'Öffne Auswerten › Sportjahr auf «Woche» an einem Montag: Unter Erholung und Rituale steht kein «Im Mittel 7 pro Woche».',
  },
};
