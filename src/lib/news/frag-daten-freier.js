// «Frag deine Daten freier» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8): weekday habits, two periods side by side, «when did I last», open questions as a list
export default {
  title: 'Ask your data more freely',
  lead: 'The assistant now answers which weekday you train most, puts two periods side by side and says when you last did a sport.',
  points: [
    { text: 'Ask «On which weekday do I train most?»: a row for every weekday with units, time and the days it counted', go: { href: '#/assistent', where: 'Type the question in the field or tap the example «On which weekday do I train most?».' } },
    { text: 'Ask «Running this year against last year» or «October against November»: two periods next to each other, as long as the shorter one, with the difference', go: { href: '#/assistent', where: 'Tap the example «Running this year against last year» under the field.' } },
    { text: 'Ask «When did I last meditate?»: the last day, how long ago, the two before and how often lately', go: { href: '#/assistent', where: 'Tap the example «When did I last meditate?» under the field.' } },
  ],
  small: [
    { box: 'new', text: 'The questions the app could not answer are now also offered at the end of «Ask your data»', go: { href: '#/auswerten/fragen', where: 'Shows only when the assistant had a question it could not answer: the closed line at the end of the page.' } },
    { box: 'new', text: 'A pattern by weekday says «too few» instead of guessing when there are fewer than four weeks or six units' },
  ],
  test: [
    'Open the assistant, tap «On which weekday do I train most?»: a card names the weekday and lists all seven.',
    'Ask «Running this year against last year»: two rows and a line with the difference; both periods have the same number of days.',
    'Ask «When did I last meditate?»: the card names the weekday, the date and how many days ago it was.',
  ],
  since: [],
  de: {
    'Ask your data more freely': 'Freier nach deinen Daten fragen',
    'The assistant now answers which weekday you train most, puts two periods side by side and says when you last did a sport.': 'Der Assistent sagt jetzt, an welchem Wochentag du am meisten trainierst, stellt zwei Zeiträume nebeneinander und nennt, wann du zuletzt eine Sportart gemacht hast.',
    'Ask «On which weekday do I train most?»: a row for every weekday with units, time and the days it counted': 'Frag «An welchem Wochentag trainiere ich am meisten?»: eine Zeile je Wochentag mit Einheiten, Zeit und den gezählten Tagen',
    'Type the question in the field or tap the example «On which weekday do I train most?».': 'Tippe die Frage ins Feld oder tippe auf das Beispiel «An welchem Wochentag trainiere ich am meisten?».',
    'Ask «Running this year against last year» or «October against November»: two periods next to each other, as long as the shorter one, with the difference': 'Frag «Laufen dieses Jahr gegen letztes Jahr» oder «Oktober gegen November»: zwei Zeiträume nebeneinander, so lang wie der kürzere, mit dem Unterschied',
    'Tap the example «Running this year against last year» under the field.': 'Tippe unter dem Feld auf das Beispiel «Laufen dieses Jahr gegen letztes Jahr».',
    'Ask «When did I last meditate?»: the last day, how long ago, the two before and how often lately': 'Frag «Wann habe ich zuletzt meditiert?»: der letzte Tag, wie lange her, die zwei davor und wie oft in letzter Zeit',
    'Tap the example «When did I last meditate?» under the field.': 'Tippe unter dem Feld auf das Beispiel «Wann habe ich zuletzt meditiert?».',
    'The questions the app could not answer are now also offered at the end of «Ask your data»': 'Die Fragen, die die App nicht beantworten konnte, stehen jetzt auch am Ende von «Frag deine Daten»',
    'Shows only when the assistant had a question it could not answer: the closed line at the end of the page.': 'Erscheint nur, wenn der Assistent eine Frage nicht beantworten konnte: die zugeklappte Zeile am Seitenende.',
    'A pattern by weekday says «too few» instead of guessing when there are fewer than four weeks or six units': 'Ein Muster nach Wochentag sagt «zu wenig», statt zu raten, wenn es weniger als vier Wochen oder sechs Einheiten sind',
    'Open the assistant, tap «On which weekday do I train most?»: a card names the weekday and lists all seven.': 'Öffne den Assistenten und tippe «An welchem Wochentag trainiere ich am meisten?»: Eine Karte nennt den Wochentag und listet alle sieben.',
    'Ask «Running this year against last year»: two rows and a line with the difference; both periods have the same number of days.': 'Frag «Laufen dieses Jahr gegen letztes Jahr»: zwei Zeilen und eine Zeile mit dem Unterschied; beide Zeiträume haben gleich viele Tage.',
    'Ask «When did I last meditate?»: the card names the weekday, the date and how many days ago it was.': 'Frag «Wann habe ich zuletzt meditiert?»: Die Karte nennt Wochentag, Datum und wie viele Tage es her ist.',
  },
};
