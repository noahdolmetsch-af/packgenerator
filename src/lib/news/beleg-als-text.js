// «Quittung als Text» (Noah 01.12.2026 «1a 2a 3a 4a 5b»): the lines of a workshop receipt as text, read from the photo on the device
export default {
  title: 'Receipt as text',
  lead: 'A photo of a workshop receipt becomes lines you can read, search and count with.',
  points: [
    { text: 'On a visit, «Read the receipt» turns the photo into lines (quantity, price, amount). You check them, nothing is saved before «Take over»', go: { href: '#/bikes?tab=shop', where: 'Open a visit with a receipt photo under Bikes › Workshop.' } },
    { text: 'A wrong digit is marked: the lines must add up to the total, and quantity × price must give each line', go: { href: '#/bikes?tab=shop', where: 'Shows in the window «Receipt as text» of a visit.' } },
    { text: 'New receipt photos are read in the background; a note says «Receipt read: check the lines»', go: { href: '#/bikes?tab=shop', where: 'Shows after you add a visit with a receipt photo.' } },
  ],
  small: [{ box: 'new', text: 'The km of the visit can come from the km book with one tap', go: { href: '#/bikes?tab=shop', where: 'Shows in a visit without km, when the km book knows the bike on that day.' } }],
  test: ['Under Bikes › Workshop open a visit with a receipt photo and tap «Read the receipt».', 'Check the lines, change one, tap «Take over»: the lines stand in the visit; «Undo» takes them back.'],
  since: [],
  de: {
    'Receipt as text': 'Quittung als Text',
    'A photo of a workshop receipt becomes lines you can read, search and count with.': 'Das Foto einer Werkstatt-Quittung wird zu Zeilen, die du lesen, suchen und zum Rechnen nutzen kannst.',
    'On a visit, «Read the receipt» turns the photo into lines (quantity, price, amount). You check them, nothing is saved before «Take over»': 'Bei einem Besuch macht «Quittung lesen» aus dem Foto Zeilen (Menge, Preis, Betrag). Du prüfst sie, vor «Übernehmen» wird nichts gespeichert',
    'Open a visit with a receipt photo under Bikes › Workshop.': 'Unter Velos › Werkstatt einen Besuch mit Quittungsfoto öffnen.',
    'A wrong digit is marked: the lines must add up to the total, and quantity × price must give each line': 'Eine falsch gelesene Ziffer wird markiert: die Zeilen müssen zur Summe passen, und Menge × Preis muss jede Zeile ergeben',
    'Shows in the window «Receipt as text» of a visit.': 'Zeigt sich im Fenster «Quittung als Text» eines Besuchs.',
    'New receipt photos are read in the background; a note says «Receipt read: check the lines»': 'Neue Quittungsfotos werden im Hintergrund gelesen; ein Hinweis sagt «Quittung gelesen: Zeilen prüfen»',
    'Shows after you add a visit with a receipt photo.': 'Zeigt sich, nachdem du einen Besuch mit Quittungsfoto angelegt hast.',
    'The km of the visit can come from the km book with one tap': 'Die km des Besuchs können mit einem Tipp aus dem Kilometerbuch kommen',
    'Shows in a visit without km, when the km book knows the bike on that day.': 'Zeigt sich bei einem Besuch ohne km, wenn das Kilometerbuch das Velo an diesem Tag kennt.',
    'Under Bikes › Workshop open a visit with a receipt photo and tap «Read the receipt».': 'Unter Velos › Werkstatt einen Besuch mit Quittungsfoto öffnen und «Quittung lesen» tippen.',
    'Check the lines, change one, tap «Take over»: the lines stand in the visit; «Undo» takes them back.': 'Zeilen prüfen, eine ändern, «Übernehmen» tippen: die Zeilen stehen im Besuch; «Rückgängig» nimmt sie zurück.',
  },
};
