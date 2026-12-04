// Was mir gut tut liest die echten Draussen-Minuten der Challenge (Datenfluss, Noah «1-5a» 03.12.2026; Freigabe 04.12.2026, Schritt 1)
export default {
  title: 'Time outside counts the real minutes',
  lead: 'In «What does me good» the line «Time outside» now uses the minutes your outdoor challenge counts, the same ones as on Today and on the challenge.',
  points: [
    { text: 'The ranges under «Time outside» come from the real minutes (Strava, watch and by hand), no longer from the rough answer of the daily question', go: { href: '#/me/wohl', where: 'Me › What does me good: the line «Time outside» in the ranges that feel good.' } },
  ],
  small: [],
  test: [
    'Open Me › What does me good: the line «Time outside» names a range such as «over 90 min» when your days outside were long.',
    'Open Today: the challenge «Outside» shows the same minutes for the same day.',
  ],
  since: [],
  de: {
    'Time outside counts the real minutes': 'Zeit draussen zählt die echten Minuten',
    'In «What does me good» the line «Time outside» now uses the minutes your outdoor challenge counts, the same ones as on Today and on the challenge.': 'In «Was mir gut tut» nimmt die Zeile «Zeit draussen» jetzt die Minuten, die deine Draussen-Challenge zählt, dieselben wie auf Heute und bei der Challenge.',
    'The ranges under «Time outside» come from the real minutes (Strava, watch and by hand), no longer from the rough answer of the daily question': 'Die Bereiche bei «Zeit draussen» kommen aus den echten Minuten (Strava, Uhr und von Hand), nicht mehr aus der groben Antwort der Tagesfrage',
    'Me › What does me good: the line «Time outside» in the ranges that feel good.': 'Ich › Was mir gut tut: die Zeile «Zeit draussen» bei den Bereichen, die gut tun.',
    'Open Me › What does me good: the line «Time outside» names a range such as «over 90 min» when your days outside were long.': 'Öffne Ich › Was mir gut tut: die Zeile «Zeit draussen» nennt einen Bereich wie «über 90 Min», wenn deine Tage draussen lang waren.',
    'Open Today: the challenge «Outside» shows the same minutes for the same day.': 'Öffne Heute: die Challenge «Draussen» zeigt für denselben Tag dieselben Minuten.',
  },
};
