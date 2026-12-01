// «Kursblick» Übungsdepot (Noah 24.11.2026 «kopieren … kopie ab einem Tag, was wäre gewesen, wenn»): copy a portfolio, whole or up to a day
export default {
  title: 'Kursblick: copy a portfolio, also up to a day',
  lead: 'You can copy a portfolio with all its entries, or only up to a day, and then buy and sell in the copy to see what would have happened.',
  points: [
    { text: 'In the menu of a portfolio choose «Copy»: the copy gets a name of its own and the start capital of the original', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: '«Up to a day» copies only what was written down up to that day: from there on you can try other buys and sales', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'A copy is always a practice portfolio, so a copy of a real one never counts twice in your whole picture', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
  ],
  small: [{ box: 'new', text: 'The original stays as it is, and you can undo a copy for a few seconds' }],
  test: ['Open Kursblick › «Portfolio», write down two buys on different days and open the menu of the portfolio › «Copy».', 'Choose «Up to a day» and the day between the two buys: the copy has only the first buy.', 'Write down another buy in the copy: the original still has its two entries.'],
  since: [],
  de: {
    'Kursblick: copy a portfolio, also up to a day': 'Kursblick: ein Depot kopieren, auch bis zu einem Tag',
    'You can copy a portfolio with all its entries, or only up to a day, and then buy and sell in the copy to see what would have happened.': 'Du kannst ein Depot mit allen Einträgen kopieren oder nur bis zu einem Tag und dann in der Kopie kaufen und verkaufen, um zu sehen, was geschehen wäre.',
    'In the menu of a portfolio choose «Copy»: the copy gets a name of its own and the start capital of the original': 'Wähle im Menü eines Depots «Kopieren»: Die Kopie bekommt einen eigenen Namen und das Startkapital des Originals',
    '«Up to a day» copies only what was written down up to that day: from there on you can try other buys and sales': '«Bis zu einem Tag» kopiert nur, was bis zu diesem Tag eingetragen war: Von da an kannst du andere Käufe und Verkäufe ausprobieren',
    'A copy is always a practice portfolio, so a copy of a real one never counts twice in your whole picture': 'Eine Kopie ist immer ein Übungsdepot, darum zählt die Kopie eines echten nie doppelt in deinem Gesamtbild',
    'The original stays as it is, and you can undo a copy for a few seconds': 'Das Original bleibt, wie es ist, und du kannst eine Kopie ein paar Sekunden lang rückgängig machen',
    'Open Kursblick › «Portfolio», write down two buys on different days and open the menu of the portfolio › «Copy».': 'Öffne Kursblick › «Depot», trag zwei Käufe an verschiedenen Tagen ein und öffne das Menü des Depots › «Kopieren».',
    'Choose «Up to a day» and the day between the two buys: the copy has only the first buy.': 'Wähle «Bis zu einem Tag» und den Tag zwischen den beiden Käufen: Die Kopie hat nur den ersten Kauf.',
    'Write down another buy in the copy: the original still has its two entries.': 'Trag in der Kopie einen weiteren Kauf ein: Das Original hat weiter seine zwei Einträge.',
  },
};
