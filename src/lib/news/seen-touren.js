// «Seen» Schritt 2 (Noah «2b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): neue Seen am Weg und der Filter «Mit neuem See» in den Tourenvorschlägen
export default {
  title: 'New lakes on the way',
  lead: 'Every tour suggestion now names the lakes on its way that you have not reached yet.',
  points: [
    { text: 'On a tour card a line says «New lakes on the way», and the tour page lists the lakes with the km', go: { href: '#/trips/vorschlaege', where: 'on a tour card under the title' } },
    { text: 'The new filter «With a new lake» keeps only the tours with a lake you have not reached', go: { href: '#/trips/vorschlaege', where: 'in the filters, group «New ground»' } },
  ],
  small: [{ box: 'new', text: 'A lake counts as reached when a ride comes within 300 m of its shore, the same rule as in Neuland' }],
  test: [
    'Open Trips › Tour suggestions and look at the cards: a tour that passes a lake you have not reached says «New lakes on the way».',
    'Open the filters and choose «With a new lake»: only tours with such a lake stay.',
    'Open a tour: the list «Lakes on the way» shows each lake with the km and whether it is new for you.',
  ],
  de: {
    'New lakes on the way': 'Neue Seen am Weg',
    'Every tour suggestion now names the lakes on its way that you have not reached yet.': 'Jeder Tourenvorschlag nennt jetzt die Seen an seinem Weg, an denen du noch nicht warst.',
    'On a tour card a line says «New lakes on the way», and the tour page lists the lakes with the km': 'Auf der Tourenkarte steht eine Zeile «Neue Seen am Weg», und die Tourseite listet die Seen mit den km',
    'on a tour card under the title': 'auf einer Tourenkarte unter dem Titel',
    'The new filter «With a new lake» keeps only the tours with a lake you have not reached': 'Der neue Filter «Mit neuem See» zeigt nur Touren mit einem See, an dem du noch nicht warst',
    'in the filters, group «New ground»': 'in den Filtern, Gruppe «Neuland»',
    'A lake counts as reached when a ride comes within 300 m of its shore, the same rule as in Neuland': 'Ein See gilt als erreicht, wenn eine Fahrt bis auf 300 m an sein Ufer kommt, wie in Neuland',
    'Open Trips › Tour suggestions and look at the cards: a tour that passes a lake you have not reached says «New lakes on the way».': 'Öffne Touren › Tourenvorschläge und schau die Karten an: eine Tour an einem See, an dem du noch nicht warst, sagt «Neue Seen am Weg».',
    'Open the filters and choose «With a new lake»: only tours with such a lake stay.': 'Öffne die Filter und wähle «Mit neuem See»: es bleiben nur Touren mit so einem See.',
    'Open a tour: the list «Lakes on the way» shows each lake with the km and whether it is new for you.': 'Öffne eine Tour: die Liste «Seen am Weg» zeigt jeden See mit den km und ob er neu für dich ist.',
  },
};
