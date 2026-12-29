// «Widersprüche-Jagd» Runden 2 und 3 (Noah 27.12.2026 «1a 2b 3b», «1b 2b», 28.12.2026 «Ja, überall mitzählen»)
export default {
  title: 'The button asks the question, and the week says what it counts',
  lead: 'A tour whose date has passed asks «Did it take place?» with its main button; Week says «your last four weeks», and ridden kilometres you typed in count everywhere.',
  points: [
    {
      text: 'A tour whose date has passed and that still waits for your answer has «Did it take place?» as its main button and brings the question into view; «What was along» of a tour that lies ahead is called «What will be along» and is a preview',
      go: { href: '#/trips' },
    },
    {
      text: 'The hint «more than your weekly plan» on Week and Plan the week has its sentence again; both say what they compare with («your last four weeks»), and the week wrap-up says «1 bike job not planned yet» when the head counts a suggested bike job',
      go: { href: '#/week' },
    },
    {
      text: 'A ride you typed in by hand counts in the bike kilometres of the week on Today, Review and Week alike, so «Last week» shows the same number everywhere',
      go: { href: '#/week' },
    },
  ],
  test: [
    'Open Tours and pick a tour whose date has passed and that still asks. Its card says «This tour waits for your answer.» and the button «Did it take place?» leads to Yes, Not ridden and Different …',
    'Open «What was along» of a tour that lies ahead: the title says «What will be along» and a line says it is a preview.',
    'Open Week with more planned time than your weekly plan: under «Last week» a line with the sentence «… more than the … of your weekly plan» stands, no empty line with a symbol.',
  ],
  since: [],
  de: {
    'The button asks the question, and the week says what it counts': 'Der Knopf stellt die Frage, und die Woche sagt, was sie zählt',
    'A tour whose date has passed asks «Did it take place?» with its main button; Week says «your last four weeks», and ridden kilometres you typed in count everywhere.': 'Eine Tour mit vergangenem Datum fragt mit ihrem Hauptknopf «Hat sie stattgefunden?»; Woche sagt «deine letzten vier Wochen», und von Hand eingetragene Kilometer zählen überall.',
    'A tour whose date has passed and that still waits for your answer has «Did it take place?» as its main button and brings the question into view; «What was along» of a tour that lies ahead is called «What will be along» and is a preview': 'Eine Tour mit vergangenem Datum, die noch auf deine Antwort wartet, hat «Hat sie stattgefunden?» als Hauptknopf und bringt die Frage ins Bild; «Was war dabei» einer Tour, die noch voraus liegt, heisst «Was wird dabei sein» und ist eine Vorschau',
    'The hint «more than your weekly plan» on Week and Plan the week has its sentence again; both say what they compare with («your last four weeks»), and the week wrap-up says «1 bike job not planned yet» when the head counts a suggested bike job': 'Der Hinweis «mehr als dein Wochenplan» auf Woche und Woche planen hat seinen Satz wieder; beide sagen, womit sie vergleichen («deine letzten vier Wochen»), und das Wochen-Abschluss sagt «1 Velo-Arbeit noch nicht eingeplant», wenn der Kopf eine vorgeschlagene Velo-Arbeit zählt',
    'A ride you typed in by hand counts in the bike kilometres of the week on Today, Review and Week alike, so «Last week» shows the same number everywhere': 'Eine von Hand eingetragene Fahrt zählt in den Velo-Kilometern der Woche auf Heute, Auswerten und Woche gleich mit, so zeigt «Letzte Woche» überall dieselbe Zahl',
    'Open Tours and pick a tour whose date has passed and that still asks. Its card says «This tour waits for your answer.» and the button «Did it take place?» leads to Yes, Not ridden and Different …': 'Öffne Touren und wähle eine Tour mit vergangenem Datum, die noch fragt. Ihre Karte sagt «Diese Tour wartet auf deine Antwort.», und der Knopf «Hat sie stattgefunden?» führt zu Ja, Nicht gefahren und Anders …',
    'Open «What was along» of a tour that lies ahead: the title says «What will be along» and a line says it is a preview.': 'Öffne «Was war dabei» einer Tour, die noch voraus liegt: Der Titel sagt «Was wird dabei sein», und eine Zeile sagt, dass es eine Vorschau ist.',
    'Open Week with more planned time than your weekly plan: under «Last week» a line with the sentence «… more than the … of your weekly plan» stands, no empty line with a symbol.': 'Öffne Woche mit mehr eingeplanter Zeit als dein Wochenplan: unter «Letzte Woche» steht eine Zeile mit dem Satz «… mehr als die … deines Wochenplans», keine leere Zeile mit Symbol.',
  },
};
