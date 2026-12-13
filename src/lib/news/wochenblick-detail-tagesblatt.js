// «Detailgrad» und «Tagesblatt» (Noah «1a 2a» 13.12.2026 und «1-5a» zur Prüfung des Wochenblicks, Thread «App aus einem Guss umsetzen», Paket 1)
export default {
  title: 'Weekly review: calmer, with a level of detail and a sheet for every day',
  lead: 'The weekly review starts with the essentials. One switch «Calm · More · Everything» brings the rest back, and a tap on a day opens a sheet with everything of that day.',
  points: [
    { text: 'A switch under the title sets the level of detail. «Calm» (the start) shows the five numbers, the ring, the week in tracks and the highlights; «More» adds the numbers by day, the week before, the rhythm, the strip and your answers; «Everything» adds the day-by-day table, the report and the long lists. Nothing falls away', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review, the switch «Calm · More · Everything» under the title.' } },
    { text: 'A tap on a day opens the day sheet: sessions and rides, the night before and after, resting pulse, mood and what you ticked; arrows go to the next day', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review, in «More on it», on the day names of the card «The week in tracks» (and in the table day by day).' } },
    { text: 'Calmer to look at: the cards on a computer fill up evenly without holes, the chart text is easy to read in a narrow card, the week strip uses the calm colours of the app, and «1 h 58 h» is now «1 h 58» in the report line', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review.' } },
  ],
  small: [],
  test: [
    'Open Evaluate › Weekly review. The page is short now: the five numbers, goals in the ring, the week in tracks and the highlights. Under the title tap «More»: the strip, the rhythm and your answers come back, and every number of «Your week in 5 numbers» shows small bars by day and the line «Week before, same days».',
    'Tap «Everything»: a table «Day by day», the day total, the week volume and the report appear. Tap a day name in the table.',
    'The day sheet opens with that day; tap the arrows to move to the next day and press Escape or ✕ to close it.',
  ],
  since: [],
  ohneBild: 'The bars and the table need a week with sessions and Fitbit days; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Evaluate › Weekly review, the switch «Calm · More · Everything» under the title.': 'Auswerten › Wochenblick, der Schalter «Ruhig · Mehr · Alles» unter dem Titel.',
    'Evaluate › Weekly review, in «More on it», on the day names of the card «The week in tracks» (and in the table day by day).': 'Auswerten › Wochenblick, in «Mehr dazu», auf den Tagesnamen der Karte «Die Woche in Spuren» (und in der Tabelle «Tag für Tag»).',
    'Evaluate › Weekly review.': 'Auswerten › Wochenblick.',
    'Weekly review: calmer, with a level of detail and a sheet for every day': 'Wochenblick: ruhiger, mit Detailgrad und einem Blatt für jeden Tag',
    'The weekly review starts with the essentials. One switch «Calm · More · Everything» brings the rest back, and a tap on a day opens a sheet with everything of that day.': 'Der Wochenblick beginnt mit dem Wesentlichen. Ein Schalter «Ruhig · Mehr · Alles» holt den Rest zurück, und ein Tipp auf einen Tag öffnet ein Blatt mit allem von diesem Tag.',
    'A switch under the title sets the level of detail. «Calm» (the start) shows the five numbers, the ring, the week in tracks and the highlights; «More» adds the numbers by day, the week before, the rhythm, the strip and your answers; «Everything» adds the day-by-day table, the report and the long lists. Nothing falls away': 'Ein Schalter unter dem Titel stellt den Detailgrad ein. «Ruhig» (der Start) zeigt die fünf Zahlen, den Ring, die Woche in Spuren und die Höhepunkte; «Mehr» dazu die Zahlen je Tag, die Vorwoche, den Rhythmus, den Wochenstreifen und deine Antworten; «Alles» dazu die Tabelle Tag für Tag, den Bericht und die langen Listen. Nichts fällt weg',
    'A tap on a day opens the day sheet: sessions and rides, the night before and after, resting pulse, mood and what you ticked; arrows go to the next day': 'Ein Tipp auf einen Tag öffnet das Tagesblatt: Einheiten und Fahrten, die Nacht davor und danach, Ruhepuls, Stimmung und was du abgehakt hast; Pfeile gehen zum nächsten Tag',
    'Calmer to look at: the cards on a computer fill up evenly without holes, the chart text is easy to read in a narrow card, the week strip uses the calm colours of the app, and «1 h 58 h» is now «1 h 58» in the report line': 'Ruhiger zum Anschauen: Die Karten füllen sich am Computer gleichmässig ohne Lücken, die Schrift der Diagramme ist auch in einer schmalen Karte gut lesbar, der Wochenstreifen nutzt die ruhigen Farben der App, und «1 h 58 h» heisst in der Berichtszeile jetzt «1 h 58»',
    'Open Evaluate › Weekly review. The page is short now: the five numbers, goals in the ring, the week in tracks and the highlights. Under the title tap «More»: the strip, the rhythm and your answers come back, and every number of «Your week in 5 numbers» shows small bars by day and the line «Week before, same days».': 'Öffne Auswerten › Wochenblick. Die Seite ist jetzt kurz: die fünf Zahlen, die Ziele im Ring, die Woche in Spuren und die Höhepunkte. Tippe unter dem Titel auf «Mehr»: Wochenstreifen, Rhythmus und deine Antworten kommen zurück, und jede Zahl von «Deine Woche in 5 Zahlen» zeigt kleine Balken je Tag und die Zeile «Vorwoche, gleiche Tage».',
    'Tap «Everything»: a table «Day by day», the day total, the week volume and the report appear. Tap a day name in the table.': 'Tippe auf «Alles»: Die Tabelle «Tag für Tag», das Tagestotal, das Wochenpensum und der Bericht erscheinen. Tippe in der Tabelle auf einen Tagesnamen.',
    'The day sheet opens with that day; tap the arrows to move to the next day and press Escape or ✕ to close it.': 'Das Tagesblatt öffnet sich mit diesem Tag; tippe auf die Pfeile für den nächsten Tag und schliesse es mit Escape oder ✕.',
  },
};
