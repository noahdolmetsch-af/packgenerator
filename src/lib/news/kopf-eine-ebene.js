// «Eine Ebene weniger am Seitenanfang» (Noah «1-5a» 05.12.2026, Design-Analyse «Design-Potenzial», Bereiche 1 und 5)
export default {
  title: 'A calmer top of the page',
  lead: 'Pages with tabs or chips no longer repeat the place in a path line, and Analyse gets more room for the numbers.',
  points: [
    { text: 'On Woche, Wochenrückblick and every other tab or chip page the path line above the title is gone: the tabs already say where you are', go: { href: '#/week', where: 'Woche: the title now stands right under the chips.' } },
    { text: 'Analyse: the six boxes fill the whole row, «Sources» and «Period» are one quiet row, and the card «Week by week» stays in view next to a long ranking', go: { href: '#/auswerten/analyse', steps: [{ text: 'Overview' }] } },
  ],
  small: [
    { box: 'new', text: 'Under «Sources» a line says what a tap does' },
    { box: 'new', text: '«What you can do here» shows no number when there is only one thing' },
  ],
  test: [
    'Open Woche on the phone: under the chips the title «Diese Woche» follows at once, without a line «Woche › Diese Woche».',
    'Open Auswerten › Verlauf › Analyse on the computer: the six boxes reach the right edge, and under «Daten aus» a line explains what a tap does.',
    'Scroll down in Analyse: the card «Woche für Woche» stays next to the ranking.',
  ],
  since: [],
  ohneBild: 'The changes are a missing line above the title and the widths of boxes on a computer: no single place lights up; Noah gets before and after pictures in the project chat.',
  de: {
    'A calmer top of the page': 'Ein ruhigerer Seitenanfang',
    'Pages with tabs or chips no longer repeat the place in a path line, and Analyse gets more room for the numbers.': 'Seiten mit Reitern oder Chips wiederholen den Ort nicht mehr in einer Pfadzeile, und Analyse gibt den Zahlen mehr Platz.',
    'On Woche, Wochenrückblick and every other tab or chip page the path line above the title is gone: the tabs already say where you are': 'Auf Woche, Wochenrückblick und jeder anderen Reiter- oder Chip-Seite fehlt die Pfadzeile über dem Titel: Die Reiter sagen schon, wo du bist',
    'Woche: the title now stands right under the chips.': 'Woche: Der Titel steht jetzt gleich unter den Chips.',
    'Analyse: the six boxes fill the whole row, «Sources» and «Period» are one quiet row, and the card «Week by week» stays in view next to a long ranking': 'Analyse: Die sechs Kacheln füllen die ganze Zeile, «Daten aus» und «Zeitraum» sind eine ruhige Zeile, und die Karte «Woche für Woche» bleibt neben einer langen Rangliste im Bild',
    'Under «Sources» a line says what a tap does': 'Unter «Daten aus» sagt eine Zeile, was ein Tipp bewirkt',
    '«What you can do here» shows no number when there is only one thing': '«Was du hier tun kannst» zeigt keine Zahl, wenn es nur eine Sache ist',
    'Open Woche on the phone: under the chips the title «Diese Woche» follows at once, without a line «Woche › Diese Woche».': 'Öffne Woche am Handy: Unter den Chips folgt gleich der Titel «Diese Woche», ohne Zeile «Woche › Diese Woche».',
    'Open Auswerten › Verlauf › Analyse on the computer: the six boxes reach the right edge, and under «Daten aus» a line explains what a tap does.': 'Öffne Auswerten › Verlauf › Analyse am Computer: Die sechs Kacheln reichen bis zum rechten Rand, und unter «Daten aus» erklärt eine Zeile, was ein Tipp bewirkt.',
    'Scroll down in Analyse: the card «Woche für Woche» stays next to the ranking.': 'Scrolle in Analyse nach unten: Die Karte «Woche für Woche» bleibt neben der Rangliste stehen.',
  },
};
