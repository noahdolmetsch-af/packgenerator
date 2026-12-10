// «Gipfelbuch: Vorschläge zügig abarbeiten» (Noah 08.12.2026 «1a 2a 3a 4b», «gipfelbuch jetzt»)
export default {
  title: 'Summit book: work through the suggestions faster',
  lead: 'The suggestions from your rides open in steps of ten, say what they are, and the low ones can be put away at once.',
  points: [
    { text: 'Under the first three suggestions a button «Show the next 10» opens more, instead of only the text «133 more after these»', go: { href: '#/flow/gipfelbuch', where: 'Open the summit book and tap «Look» on the line with the suggestions.' } },
    { text: 'A top without a name now says «Highest point of the ride», with the nearest known place («near …») and the sport in the small line', go: { href: '#/flow/gipfelbuch', where: 'Open the summit book and tap «Look» on the line with the suggestions.' } },
    { text: '«Put away all under 1000 m» clears the low suggestions in one tap (limit 500, 1000 or 1500 m), and «Undo» brings them back', go: { href: '#/flow/gipfelbuch', where: 'Shows from six suggestions on, at the end of the list.' } },
  ],
  test: [
    'Open the summit book, tap «Look» on the suggestions and then «Show the next 10»: ten more rows appear.',
    'Under the list choose a limit and tap «Put away all under … m»: the low rows are gone, and «Undo» brings them back.',
  ],
  since: [],
  de: {
    'Summit book: work through the suggestions faster': 'Gipfelbuch: Vorschläge zügig abarbeiten',
    'The suggestions from your rides open in steps of ten, say what they are, and the low ones can be put away at once.': 'Die Vorschläge aus deinen Fahrten öffnen sich in Zehnerschritten, sagen was sie sind, und die tiefen lassen sich auf einmal weglegen.',
    'Under the first three suggestions a button «Show the next 10» opens more, instead of only the text «133 more after these»': 'Unter den ersten drei Vorschlägen öffnet ein Knopf «Weitere 10 zeigen» mehr, statt nur den Text «danach noch 133»',
    'Open the summit book and tap «Look» on the line with the suggestions.': 'Öffne das Gipfelbuch und tippe bei der Zeile mit den Vorschlägen auf «Ansehen».',
    'A top without a name now says «Highest point of the ride», with the nearest known place («near …») and the sport in the small line': 'Ein Gipfel ohne Namen heisst jetzt «Höchster Punkt der Fahrt», mit dem nächsten bekannten Ort («nahe …») und der Sportart in der kleinen Zeile',
    '«Put away all under 1000 m» clears the low suggestions in one tap (limit 500, 1000 or 1500 m), and «Undo» brings them back': '«Alle unter 1000 m weglegen» räumt die tiefen Vorschläge mit einem Tipp weg (Grenze 500, 1000 oder 1500 m), und «Rückgängig» holt sie zurück',
    'Shows from six suggestions on, at the end of the list.': 'Erscheint ab sechs Vorschlägen, am Ende der Liste.',
    'Open the summit book, tap «Look» on the suggestions and then «Show the next 10»: ten more rows appear.': 'Öffne das Gipfelbuch, tippe bei den Vorschlägen auf «Ansehen» und dann auf «Weitere 10 zeigen»: zehn weitere Zeilen erscheinen.',
    'Under the list choose a limit and tap «Put away all under … m»: the low rows are gone, and «Undo» brings them back.': 'Wähle unter der Liste eine Grenze und tippe auf «Alle unter … m weglegen»: die tiefen Zeilen sind weg, und «Rückgängig» holt sie zurück.',
  },
};
