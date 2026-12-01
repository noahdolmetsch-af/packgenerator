// «Kursblick» Übungsdepot (Noah 24.11.2026 «startkapital beliebig … auch nur mit stückzahlen»): a start capital and the cash of a practice portfolio
export default {
  title: 'Kursblick: a start capital for your practice portfolio',
  lead: 'A practice portfolio can now start with any amount of francs. Kursblick keeps the cash and shows how the whole has changed since the start.',
  points: [
    { text: 'Give a practice portfolio a start capital, for example 100 000 francs: every buy takes from the cash, every sale and dividend adds to it', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'You see the whole (cash plus positions) and the change since the start in francs and percent', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'You can also leave the start capital empty and follow only the pieces you buy, as before', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
  ],
  small: [{ box: 'new', text: 'If you buy for more than the cash, nothing is blocked: the page says the cash is below zero' }],
  test: ['Open Kursblick › «Portfolio» › «Portfolio», write a name, choose «Practice (made up)» and write 10000 as the start capital.', 'Write down a buy: the cash goes down by what you paid, the whole stays about the same.', 'Change the portfolio and empty the start capital: the cash is gone and only the positions show.'],
  since: [],
  de: {
    'Kursblick: a start capital for your practice portfolio': 'Kursblick: ein Startkapital für dein Übungsdepot',
    'A practice portfolio can now start with any amount of francs. Kursblick keeps the cash and shows how the whole has changed since the start.': 'Ein Übungsdepot kann jetzt mit einem beliebigen Betrag Franken starten. Kursblick führt das Bargeld und zeigt, wie sich das Ganze seit dem Start verändert hat.',
    'Give a practice portfolio a start capital, for example 100 000 francs: every buy takes from the cash, every sale and dividend adds to it': 'Gib einem Übungsdepot ein Startkapital, zum Beispiel 100 000 Franken: Jeder Kauf nimmt vom Bargeld, jeder Verkauf und jede Dividende füllt es auf',
    'You see the whole (cash plus positions) and the change since the start in francs and percent': 'Du siehst das Ganze (Bargeld plus Positionen) und die Veränderung seit dem Start in Franken und Prozent',
    'You can also leave the start capital empty and follow only the pieces you buy, as before': 'Du kannst das Startkapital auch leer lassen und nur die Stücke verfolgen, die du kaufst, wie bisher',
    'If you buy for more than the cash, nothing is blocked: the page says the cash is below zero': 'Wenn du für mehr kaufst als das Bargeld, wird nichts gesperrt: Die Seite sagt, dass das Bargeld unter null ist',
    'Open Kursblick › «Portfolio» › «Portfolio», write a name, choose «Practice (made up)» and write 10000 as the start capital.': 'Öffne Kursblick › «Depot» › «Depot», schreib einen Namen, wähle «Übung (erfunden)» und schreib 10000 als Startkapital.',
    'Write down a buy: the cash goes down by what you paid, the whole stays about the same.': 'Trag einen Kauf ein: Das Bargeld sinkt um das, was du bezahlt hast, das Ganze bleibt ungefähr gleich.',
    'Change the portfolio and empty the start capital: the cash is gone and only the positions show.': 'Ändere das Depot und leere das Startkapital: Das Bargeld ist weg, und nur die Positionen sind zu sehen.',
  },
};
