// «Kursblick» Übungsdepot (Noah 24.11.2026 «beispielkonto»): an example portfolio with made-up pieces, to try everything out
export default {
  title: 'Kursblick: an example portfolio to try things out',
  lead: 'Kursblick can add an example portfolio for you: made-up pieces of well-known titles, bought some weeks ago at the close of that day, with a start capital.',
  points: [
    { text: 'On an empty «Portfolio» page tap «Try an example portfolio»: you see value, profit and the cash right away', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'It is a practice portfolio like any other: rename it, buy and sell in it, copy it, delete it', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'Deleted it? The button «Example portfolio» brings it back', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
  ],
  small: [{ box: 'new', text: 'The pieces are made up: they are no tip and say nothing about what to buy' }],
  test: ['Open Kursblick › «Portfolio» with no portfolio and tap «Try an example portfolio».', 'Look at the cash, the whole and the positions; open the menu of the portfolio › «Change» and rename it.', 'Delete it: the page offers the example again.'],
  since: [],
  de: {
    'Kursblick: an example portfolio to try things out': 'Kursblick: ein Beispielkonto zum Ausprobieren',
    'Kursblick can add an example portfolio for you: made-up pieces of well-known titles, bought some weeks ago at the close of that day, with a start capital.': 'Kursblick kann dir ein Beispielkonto anlegen: erfundene Stückzahlen bekannter Titel, vor einigen Wochen zum Schlusskurs dieses Tages gekauft, mit einem Startkapital.',
    'On an empty «Portfolio» page tap «Try an example portfolio»: you see value, profit and the cash right away': 'Tippe auf der leeren Seite «Depot» auf «Beispielkonto ausprobieren»: Du siehst Wert, Gewinn und Bargeld sofort',
    'It is a practice portfolio like any other: rename it, buy and sell in it, copy it, delete it': 'Es ist ein Übungsdepot wie jedes andere: Benenne es um, kauf und verkauf darin, kopiere es, lösche es',
    'Deleted it? The button «Example portfolio» brings it back': 'Gelöscht? Der Knopf «Beispielkonto» holt es zurück',
    'The pieces are made up: they are no tip and say nothing about what to buy': 'Die Stückzahlen sind erfunden: Sie sind kein Tipp und sagen nichts darüber, was man kaufen soll',
    'Open Kursblick › «Portfolio» with no portfolio and tap «Try an example portfolio».': 'Öffne Kursblick › «Depot» ohne Depot und tippe auf «Beispielkonto ausprobieren».',
    'Look at the cash, the whole and the positions; open the menu of the portfolio › «Change» and rename it.': 'Schau dir Bargeld, Ganzes und Positionen an; öffne das Menü des Depots › «Ändern» und benenne es um.',
    'Delete it: the page offers the example again.': 'Lösche es: Die Seite bietet das Beispiel wieder an.',
  },
};
