// «Kursblick» «Später»-Punkte jetzt (Noah 30.11.2026 «1b 2a 3a 4b 5a»): Wunschliste als Reiter, neue Titel entdecken, Kosten bei deiner Bank, dazu das Übungsdepot mit Beispielkonto
export default {
  title: 'Kursblick: wish list, new titles and your bank\'s costs',
  lead: 'Kursblick gets a tab for your wish list with an index comparison, ideas for new titles, and a card for what your bank charges.',
  points: [
    { text: 'The new tab «Wish list»: titles you only want to watch sit in a practice portfolio of their own, and a chart compares it with the SMI and a world ETF', go: { href: '#/kurse/wunschliste', steps: [{ sel: '.kseg' }] } },
    { text: 'On «Markets» the card «Discover new titles» suggests ETFs, metals, raw materials and tech: one tap adds a title to your markets, and you can undo it', go: { href: '#/kurse/maerkte', steps: [{ sel: '[data-entdecken]' }], where: 'In Kursblick, tab «Markets», at the end of the page' } },
    { text: 'In your portfolio the card «Costs at your bank» takes the fee steps of your bank and shows what you paid in the last 12 months against what the table would charge', go: { href: '#/kurse/portfolio', steps: [{ sel: '[data-kosten]' }], where: 'In Kursblick, tab «Portfolio», below the positions of a portfolio' } },
  ],
  small: [
    { box: 'new', text: 'Practice portfolios now fill in the close of the day as the price, can start with a capital, be copied (also up to a day), read in from a list, exported, reset and compared, and an example portfolio is one tap away' },
    { box: 'new', text: 'The suggestions are no advice to buy or sell; the fee steps stay on your device and no bank is named' },
  ],
  test: ['Open Kursblick › «Wish list» and tap «Create the wish list»: an example appears, and below it the chart «Wish list against the index».', 'Open «Markets» and scroll to «Discover new titles»: tap «Add» on one title; it joins your markets, then tap «Undo».', 'Open «Portfolio», add a practice portfolio, and in «Costs at your bank» add a step (up to 5000, 10 francs fixed, 0.5 %): the examples show the fee.'],
  since: [],
  de: {
    'Kursblick: wish list, new titles and your bank\'s costs': 'Kursblick: Wunschliste, neue Titel und die Kosten deiner Bank',
    'Kursblick gets a tab for your wish list with an index comparison, ideas for new titles, and a card for what your bank charges.': 'Kursblick bekommt einen Reiter für deine Wunschliste mit Vergleich gegen den Index, Ideen für neue Titel und eine Karte dafür, was deine Bank verlangt.',
    'The new tab «Wish list»: titles you only want to watch sit in a practice portfolio of their own, and a chart compares it with the SMI and a world ETF': 'Der neue Reiter «Wunschliste»: Titel, die du nur beobachten willst, liegen in einem eigenen Übungsdepot, und ein Verlauf vergleicht es mit dem SMI und einem Welt-ETF',
    'On «Markets» the card «Discover new titles» suggests ETFs, metals, raw materials and tech: one tap adds a title to your markets, and you can undo it': 'Bei «Märkte» schlägt die Karte «Neue Titel entdecken» ETFs, Metalle, Rohstoffe und Tech vor: Ein Tipp nimmt einen Titel in deine Märkte auf, und du kannst ihn zurücknehmen',
    'In Kursblick, tab «Markets», at the end of the page': 'In Kursblick im Reiter «Märkte», am Ende der Seite',
    'In your portfolio the card «Costs at your bank» takes the fee steps of your bank and shows what you paid in the last 12 months against what the table would charge': 'In deinem Depot nimmt die Karte «Kosten bei deiner Bank» die Gebührenstufen deiner Bank auf und zeigt, was du in den letzten 12 Monaten bezahlt hast, gegen das, was die Tabelle verlangen würde',
    'In Kursblick, tab «Portfolio», below the positions of a portfolio': 'In Kursblick im Reiter «Depot», unter den Posten eines Depots',
    'Practice portfolios now fill in the close of the day as the price, can start with a capital, be copied (also up to a day), read in from a list, exported, reset and compared, and an example portfolio is one tap away': 'Übungsdepots setzen jetzt den Schlusskurs des Tages als Preis ein, können mit einem Kapital starten, lassen sich kopieren (auch bis zu einem Tag), aus einer Liste einlesen, exportieren, zurücksetzen und vergleichen, und ein Beispielkonto ist einen Tipp entfernt',
    'The suggestions are no advice to buy or sell; the fee steps stay on your device and no bank is named': 'Die Vorschläge sind kein Rat zum Kauf oder Verkauf; die Gebührenstufen bleiben auf deinem Gerät, und keine Bank wird genannt',
    'Open Kursblick › «Wish list» and tap «Create the wish list»: an example appears, and below it the chart «Wish list against the index».': 'Öffne Kursblick › «Wunschliste» und tippe auf «Wunschliste anlegen»: Ein Beispiel erscheint, darunter der Verlauf «Wunschliste gegen den Index».',
    'Open «Markets» and scroll to «Discover new titles»: tap «Add» on one title; it joins your markets, then tap «Undo».': 'Öffne «Märkte» und scrolle zu «Neue Titel entdecken»: Tippe bei einem Titel auf «Hinzufügen»; er kommt in deine Märkte, dann tippe auf «Rückgängig».',
    'Open «Portfolio», add a practice portfolio, and in «Costs at your bank» add a step (up to 5000, 10 francs fixed, 0.5 %): the examples show the fee.': 'Öffne «Depot», leg ein Übungsdepot an und füge bei «Kosten bei deiner Bank» eine Stufe hinzu (bis 5000, 10 Franken fix, 0,5 %): Die Beispiele zeigen die Gebühr.',
  },
};
