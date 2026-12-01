// «Kursblick» Übungsdepot (Noah 24.11.2026 «als liste exportieren», «alles zurücksetzen auf das startkapital», «zwei depots nebeneinander vergleichen»)
export default {
  title: 'Kursblick: export, reset and compare portfolios',
  lead: 'Three more things for your portfolios: write the positions out as a list, start over at the start capital, and put two portfolios side by side.',
  points: [
    { text: 'In the menu of a portfolio choose «Export as list»: a file with title, pieces and average price that «Read in a list» takes back', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: '«Reset» removes all entries and keeps the name and the start capital; you can undo it for a few seconds', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'With two or more portfolios a card «Compare portfolios» shows value, cash, paid in and profit side by side, and a chart of the profit over time', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
  ],
  small: [{ box: 'new', text: 'The file is made on your device: nothing is sent anywhere' }],
  test: ['Open Kursblick › «Portfolio», write down a buy and open the menu of the portfolio › «Export as list».', 'Add a second portfolio with a buy: the card «Compare portfolios» shows both side by side.', 'Open the menu › «Reset» and confirm: the entries are gone; tap «Undo» and they are back.'],
  since: [],
  de: {
    'Kursblick: export, reset and compare portfolios': 'Kursblick: Depots exportieren, zurücksetzen und vergleichen',
    'Three more things for your portfolios: write the positions out as a list, start over at the start capital, and put two portfolios side by side.': 'Drei weitere Dinge für deine Depots: die Positionen als Liste ausgeben, beim Startkapital neu anfangen und zwei Depots nebeneinanderlegen.',
    'In the menu of a portfolio choose «Export as list»: a file with title, pieces and average price that «Read in a list» takes back': 'Wähle im Menü eines Depots «Als Liste exportieren»: eine Datei mit Titel, Stück und Durchschnittspreis, die «Liste einlesen» wieder annimmt',
    '«Reset» removes all entries and keeps the name and the start capital; you can undo it for a few seconds': '«Zurücksetzen» löscht alle Einträge und behält Name und Startkapital; du kannst es ein paar Sekunden lang rückgängig machen',
    'With two or more portfolios a card «Compare portfolios» shows value, cash, paid in and profit side by side, and a chart of the profit over time': 'Mit zwei oder mehr Depots zeigt eine Karte «Depots vergleichen» Wert, Bargeld, Eingezahltes und Gewinn nebeneinander und ein Diagramm des Gewinns im Lauf der Zeit',
    'The file is made on your device: nothing is sent anywhere': 'Die Datei entsteht auf deinem Gerät: Nichts wird irgendwohin gesendet',
    'Open Kursblick › «Portfolio», write down a buy and open the menu of the portfolio › «Export as list».': 'Öffne Kursblick › «Depot», trag einen Kauf ein und öffne das Menü des Depots › «Als Liste exportieren».',
    'Add a second portfolio with a buy: the card «Compare portfolios» shows both side by side.': 'Leg ein zweites Depot mit einem Kauf an: Die Karte «Depots vergleichen» zeigt beide nebeneinander.',
    'Open the menu › «Reset» and confirm: the entries are gone; tap «Undo» and they are back.': 'Öffne das Menü › «Zurücksetzen» und bestätige: Die Einträge sind weg; tippe auf «Rückgängig» und sie sind wieder da.',
  },
};
