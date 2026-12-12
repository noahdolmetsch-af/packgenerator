// «Briefing-Blatt mit Planung» (Noah 10.12.2026 «3 … briefing blatt»): the print sheet of a race carries the planning
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: button «Briefing sheet», part «My planning». The sheet lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The briefing sheet lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Your planning on the briefing sheet',
  lead: 'The briefing sheet of a race now carries what you planned: bottles, mounts, hygiene, lights and your notes.',
  points: [
    { text: 'A new part «My planning» on the briefing sheet: your lists (bottles with litres, mounts, hygiene) with their ticks, the lights with burn time against the longest night, and the notes of the points; points you hid stay off the sheet', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races and in the tab «Planning» add a bottle, a mount and a note to a point. Tap «Briefing sheet» at the top of the race: the part «My planning» lists them.',
    'Hide the point «Bottles» in the tab «Planning» and open the sheet again: the bottles are gone from it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: button «Briefing sheet», part «My planning». The sheet lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Knopf «Briefing-Blatt», Teil «Meine Planung». Das Blatt liegt im Rennen, deshalb leuchtet es auf der Liste der Rennen nicht.',
    'The briefing sheet lives inside a single race, which the picture tool cannot open from the list of races.': 'Das Briefing-Blatt liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Your planning on the briefing sheet': 'Deine Planung auf dem Briefing-Blatt',
    'The briefing sheet of a race now carries what you planned: bottles, mounts, hygiene, lights and your notes.': 'Das Briefing-Blatt eines Rennens trägt jetzt, was du geplant hast: Flaschen, Halterungen, Hygiene, Lichter und deine Notizen.',
    'A new part «My planning» on the briefing sheet: your lists (bottles with litres, mounts, hygiene) with their ticks, the lights with burn time against the longest night, and the notes of the points; points you hid stay off the sheet': 'Ein neuer Teil «Meine Planung» auf dem Briefing-Blatt: deine Listen (Flaschen mit Litern, Halterungen, Hygiene) mit ihren Haken, die Lichter mit Leuchtdauer gegen die längste Nacht und die Notizen der Punkte; ausgeblendete Punkte bleiben vom Blatt weg',
    'Open a race under Trips › Races and in the tab «Planning» add a bottle, a mount and a note to a point. Tap «Briefing sheet» at the top of the race: the part «My planning» lists them.': 'Öffne ein Rennen unter Touren › Rennen und füge im Reiter «Planung» eine Flasche, eine Halterung und bei einem Punkt eine Notiz hinzu. Tippe oben im Rennen auf «Briefing-Blatt»: Der Teil «Meine Planung» zählt sie auf.',
    'Hide the point «Bottles» in the tab «Planning» and open the sheet again: the bottles are gone from it.': 'Blende im Reiter «Planung» den Punkt «Flaschen» aus und öffne das Blatt nochmal: Die Flaschen sind vom Blatt weg.',
  },
};
