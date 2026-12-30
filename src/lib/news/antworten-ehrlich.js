// «Antworten ausgewertet» ehrlich und klar (Noah «alle Befunde» 29.12.2026, Test der Seite mit impeccable): Tassen, Zahl hinter jeder Frage, Sätze nur mit genug Antworten
export default {
  title: 'Answers evaluated: clearer and more honest',
  lead: 'The page names the question, counts the answers of every question and only writes a sentence when enough answers stand behind it.',
  points: [
    { text: 'Every question in the list shows how many answers it has in the period; an empty period offers the next longer one with one tap', go: { href: '#/flow/auswertung?what=answers', where: 'Auswerten › Gut tut › Answers evaluated: the list «Question».' } },
    { text: 'The question stands over the tiles and on every card; «cups» is now «Tassen»', go: { href: '#/flow/auswertung?what=answers' } },
    { text: 'Sentences about the course, the weekdays and the halves only appear with at least 3 answers behind them', go: { href: '#/flow/auswertung?what=answers' } },
  ],
  small: [
    { box: 'new', text: 'Tiles say «Days with an answer», «Lowest answer», «Highest answer» and the date of the last answer' },
    { box: 'new', text: 'With only one or two days of answers a sentence replaces the empty chart' },
    { box: 'new', text: 'The day window shows each answer with its time and steps from answer to answer' },
  ],
  test: [
    'Open «Answers evaluated», choose «4 weeks» and a question with «0 ·» in front: a sentence names the next longer period, one tap shows it.',
    'Choose the question about coffees: the tiles say «Tassen», not «cups».',
    'Look at «Per weekday»: with few answers it says so instead of naming a best day.',
  ],
  since: [],
  de: {
    'Answers evaluated: clearer and more honest': 'Antworten ausgewertet: klarer und ehrlicher',
    'The page names the question, counts the answers of every question and only writes a sentence when enough answers stand behind it.': 'Die Seite nennt die Frage, zählt die Antworten jeder Frage und schreibt einen Satz nur, wenn genug Antworten dahinterstehen.',
    'Every question in the list shows how many answers it has in the period; an empty period offers the next longer one with one tap': 'Jede Frage in der Liste zeigt, wie viele Antworten sie im Zeitraum hat; ein leerer Zeitraum bietet den nächsten längeren mit einem Tipp an',
    'Auswerten › Gut tut › Answers evaluated: the list «Question».': 'Auswerten › Gut tut › Antworten ausgewertet: die Liste «Frage».',
    'The question stands over the tiles and on every card; «cups» is now «Tassen»': 'Die Frage steht über den Kacheln und auf jeder Karte; aus «cups» wurde «Tassen»',
    'Sentences about the course, the weekdays and the halves only appear with at least 3 answers behind them': 'Sätze über Verlauf, Wochentage und Hälften erscheinen nur mit mindestens 3 Antworten dahinter',
    'Tiles say «Days with an answer», «Lowest answer», «Highest answer» and the date of the last answer': 'Die Kacheln sagen «Tage mit Antwort», «Tiefste Antwort», «Höchste Antwort» und das Datum der letzten Antwort',
    'With only one or two days of answers a sentence replaces the empty chart': 'Bei Antworten von nur einem oder zwei Tagen ersetzt ein Satz das leere Diagramm',
    'The day window shows each answer with its time and steps from answer to answer': 'Das Tagesfenster zeigt jede Antwort mit Uhrzeit und springt von Antwort zu Antwort',
    'Open «Answers evaluated», choose «4 weeks» and a question with «0 ·» in front: a sentence names the next longer period, one tap shows it.': 'Öffne «Antworten ausgewertet», wähle «4 Wochen» und eine Frage mit «0 ·» davor: ein Satz nennt den nächsten längeren Zeitraum, ein Tipp zeigt ihn.',
    'Choose the question about coffees: the tiles say «Tassen», not «cups».': 'Wähle die Frage zu den Kaffees: die Kacheln sagen «Tassen», nicht «cups».',
    'Look at «Per weekday»: with few answers it says so instead of naming a best day.': 'Sieh dir «Pro Wochentag» an: bei wenigen Antworten steht das da, statt einen besten Tag zu nennen.',
  },
};
