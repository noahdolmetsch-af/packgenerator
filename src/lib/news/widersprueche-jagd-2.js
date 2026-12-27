// «Widersprüche-Jagd» Runde 2 (Noah 27.12.2026 «1a 2b 3b» zu den Fragen der Runde 1)
export default {
  title: 'The button asks the question when the date has passed',
  lead: 'A tour whose date has passed asks «Did it take place?» with its main button, and «What was along» of a tour you have not ridden yet is a preview.',
  points: [
    {
      text: 'A tour whose date has passed and that still waits for your answer has «Did it take place?» as its main button and brings the question into view, instead of «Continue to Debrief»',
      go: { href: '#/trips' },
    },
    {
      text: '«What was along» of a tour that lies ahead or was not ridden yet is called «What will be along» and shows its list as a preview',
      go: { href: '#/trips' },
    },
  ],
  test: [
    'Open Tours and pick a tour whose date has passed and that still asks. Its card says «This tour waits for your answer.» and the button «Did it take place?» leads to Yes, Not ridden and Different …',
    'Open «What was along» of a tour that lies ahead: the title says «What will be along» and a line says it is a preview.',
  ],
  since: [],
  de: {
    'The button asks the question when the date has passed': 'Der Knopf stellt die Frage, wenn das Datum vorbei ist',
    'A tour whose date has passed asks «Did it take place?» with its main button, and «What was along» of a tour you have not ridden yet is a preview.': 'Eine Tour mit vergangenem Datum fragt mit ihrem Hauptknopf «Hat sie stattgefunden?», und «Was war dabei» einer Tour, die du noch nicht gefahren bist, ist eine Vorschau.',
    'A tour whose date has passed and that still waits for your answer has «Did it take place?» as its main button and brings the question into view, instead of «Continue to Debrief»': 'Eine Tour mit vergangenem Datum, die noch auf deine Antwort wartet, hat «Hat sie stattgefunden?» als Hauptknopf und bringt die Frage ins Bild, statt «Weiter zum Rückblick»',
    '«What was along» of a tour that lies ahead or was not ridden yet is called «What will be along» and shows its list as a preview': '«Was war dabei» einer Tour, die noch voraus liegt oder nicht gefahren wurde, heisst «Was wird dabei sein» und zeigt ihre Liste als Vorschau',
    'Open Tours and pick a tour whose date has passed and that still asks. Its card says «This tour waits for your answer.» and the button «Did it take place?» leads to Yes, Not ridden and Different …': 'Öffne Touren und wähle eine Tour mit vergangenem Datum, die noch fragt. Ihre Karte sagt «Diese Tour wartet auf deine Antwort.», und der Knopf «Hat sie stattgefunden?» führt zu Ja, Nicht gefahren und Anders …',
    'Open «What was along» of a tour that lies ahead: the title says «What will be along» and a line says it is a preview.': 'Öffne «Was war dabei» einer Tour, die noch voraus liegt: Der Titel sagt «Was wird dabei sein», und eine Zeile sagt, dass es eine Vorschau ist.',
  },
};
