// «Wo willst du einkehren?» (Noah «1a» 07.12.2026): beim Planen einer Tour die Einkehr auswählen, ein gemeinsamer Start, später auf der Packliste änderbar.
export default {
  title: 'Plan a tour: you choose where to stop',
  lead: '«Plan as a trip» no longer hands over every place it found: a list asks where you want to stop, with what is open when you get there ticked beforehand.',
  points: [
    { text: 'The window «Plan the tour» lists the places for a bite on the way: ticked beforehand are the ones that close the longest stretches and are open when you get there, and what you tick is planned', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Plan as a trip › Where do you want to stop?' } },
    { text: 'The day and time you chose under «A stop on the way» are the start of the trip, and each place shows if it is open on the day you set in the window', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Plan as a trip › When.' } },
    { text: 'On the packing list, «Food for the way» has a button «Change»: tick or untick the places there, also when none is planned yet', go: { href: '#/pack', where: 'Packen › Food for the way › Change.' } },
  ],
  test: ['Open Touren › Dreams › Tour suggestions and a tour with places for a bite; tap «Plan as a trip» under «A stop on the way»: the window lists them under «Where do you want to stop?», the stop the short variant turns round at is ticked, each place says if it is open when you get there.', 'Tick one more place, then «New trip»: the packing list says «Food for the way» with both places.', 'Tap «Change» in that line, untick a place: the line follows at once.'],
  since: [],
  de: {
    'Plan a tour: you choose where to stop': 'Tour planen: Du wählst, wo du einkehrst',
    '«Plan as a trip» no longer hands over every place it found: a list asks where you want to stop, with what is open when you get there ticked beforehand.': '«Als Tour planen» gibt nicht mehr jeden gefundenen Ort weiter: Eine Liste fragt, wo du einkehren willst. Vorgewählt ist, was offen ist, wenn du kommst.',
    'The window «Plan the tour» lists the places for a bite on the way: ticked beforehand are the ones that close the longest stretches and are open when you get there, and what you tick is planned': 'Das Fenster «Tour planen» listet die Orte zum Essen auf dem Weg: Vorgewählt sind die, die die längsten Strecken schliessen und offen sind, wenn du kommst. Was du ankreuzt, ist geplant.',
    'Tour suggestions › a tour › Plan as a trip › Where do you want to stop?': 'Tourenvorschläge › eine Tour › Als Tour planen › Wo willst du einkehren?',
    'The day and time you chose under «A stop on the way» are the start of the trip, and each place shows if it is open on the day you set in the window': 'Tag und Zeit, die du bei «Eine Einkehr unterwegs» gewählt hast, sind der Start der Tour. Jeder Ort zeigt, ob er an dem Tag offen ist, den du im Fenster setzt.',
    'Tour suggestions › a tour › Plan as a trip › When.': 'Tourenvorschläge › eine Tour › Als Tour planen › Wann.',
    'On the packing list, «Food for the way» has a button «Change»: tick or untick the places there, also when none is planned yet': 'Auf der Packliste hat «Essen für unterwegs» einen Knopf «Ändern»: Dort kreuzt du Orte an oder ab, auch wenn noch keiner geplant ist.',
    'Packen › Food for the way › Change.': 'Packen › Essen für unterwegs › Ändern.',
    'Open Touren › Dreams › Tour suggestions and a tour with places for a bite; tap «Plan as a trip» under «A stop on the way»: the window lists them under «Where do you want to stop?», the stop the short variant turns round at is ticked, each place says if it is open when you get there.': 'Öffne Touren › Träume › Tourenvorschläge und eine Tour mit Orten zum Essen. Tippe bei «Eine Einkehr unterwegs» auf «Als Tour planen»: Das Fenster listet sie unter «Wo willst du einkehren?», der Ort, an dem die kurze Variante wendet, ist angekreuzt, und jeder Ort sagt, ob er offen ist, wenn du kommst.',
    'Tick one more place, then «New trip»: the packing list says «Food for the way» with both places.': 'Kreuze einen weiteren Ort an, dann «Neue Tour»: Die Packliste nennt bei «Essen für unterwegs» beide Orte.',
    'Tap «Change» in that line, untick a place: the line follows at once.': 'Tippe in dieser Zeile auf «Ändern» und kreuze einen Ort ab: Die Zeile folgt sofort.',
  },
};
