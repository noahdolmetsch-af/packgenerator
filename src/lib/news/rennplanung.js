// «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): Reiter «Planung» in jedem Rennen mit Listen, Lichtern, Erinnerungen, Übernehmen und Ständen
export default {
  ohneBild: 'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Race planning on one page',
  lead: 'Every race has a new first tab «Planning»: all the points you plan before a long race, your lists, the lights against the night, reminders, taking over from another race and named states.',
  points: [
    { text: 'In a race, the tab «Planning»: 21 points in four groups (decide, bike, kit, train and test). Each shows where it stands, ticks itself when the race knows the answer and leads to the place where you do it', go: { href: '#/race', where: 'In a single race under Trips › Races: the first tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.' } },
    { text: 'Each point opens its window: bottles, mounts and hygiene as your own lists of this race, the lights counted against the longest night, a note and a reminder that stands in your to-dos', go: { href: '#/race', where: 'In a single race under Trips › Races: the first tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.' } },
    { text: 'Take over from another race (you choose what comes along, Undo puts it back) and keep a named state of the planning to put back later', go: { href: '#/race', where: 'In a single race under Trips › Races: the first tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.' } },
  ],
  test: [
    'Open a race under Trips › Races. The first tab is «Planning». Tap the circle of a point: it counts as done; tap it again: the tick is gone.',
    'Tap «Bottles», add a bottle with 0.75 litres and tick it. The point says «1 ready». Tap «3 days before»: a bell with the day shows, and the reminder is in your to-dos.',
    'Tap «Take over from another race», pick a race, leave «My notes» unticked and tap «Take over». Tap «Undo»: everything is as before.',
    'Tap «Keep a state», give it a name and tap «Keep state». Change something, then tap «Put back»: the planning is as you kept it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: the first tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: der erste Reiter «Planung». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'Race planning on one page': 'Die Rennplanung auf einer Seite',
    'Every race has a new first tab «Planning»: all the points you plan before a long race, your lists, the lights against the night, reminders, taking over from another race and named states.': 'Jedes Rennen hat einen neuen ersten Reiter «Planung»: alle Punkte, die du vor einem langen Rennen planst, deine Listen, die Lichter gegen die Nacht, Erinnerungen, Übernehmen von einem anderen Rennen und benannte Stände.',
    'In a race, the tab «Planning»: 21 points in four groups (decide, bike, kit, train and test). Each shows where it stands, ticks itself when the race knows the answer and leads to the place where you do it': 'Im Rennen der Reiter «Planung»: 21 Punkte in vier Gruppen (Entscheiden, Velo, Ausrüstung, Training und Test). Jeder zeigt seinen Stand, hakt sich selbst ab, wenn das Rennen die Antwort kennt, und führt dorthin, wo du ihn erledigst',
    'Each point opens its window: bottles, mounts and hygiene as your own lists of this race, the lights counted against the longest night, a note and a reminder that stands in your to-dos': 'Jeder Punkt öffnet sein Fenster: Flaschen, Halterungen und Hygiene als eigene Listen dieses Rennens, die Lichter gegen die längste Nacht gerechnet, eine Notiz und eine Erinnerung, die in deinen To-dos steht',
    'Take over from another race (you choose what comes along, Undo puts it back) and keep a named state of the planning to put back later': 'Von anderem Rennen übernehmen (du wählst, was mitkommt, «Rückgängig» macht es wieder wie vorher) und einen Stand der Planung unter einem Namen merken, um ihn später zurückzuholen',
    'Open a race under Trips › Races. The first tab is «Planning». Tap the circle of a point: it counts as done; tap it again: the tick is gone.': 'Öffne ein Rennen unter Touren › Rennen. Der erste Reiter heisst «Planung». Tippe auf den Kreis eines Punkts: Er zählt als erledigt; tippe nochmal: Der Haken ist weg.',
    'Tap «Bottles», add a bottle with 0.75 litres and tick it. The point says «1 ready». Tap «3 days before»: a bell with the day shows, and the reminder is in your to-dos.': 'Tippe auf «Flaschen», füge eine Flasche mit 0,75 Litern hinzu und hake sie ab. Der Punkt sagt «1 bereit». Tippe auf «3 Tage vorher»: Eine Glocke mit dem Tag erscheint, und die Erinnerung steht in deinen To-dos.',
    'Tap «Take over from another race», pick a race, leave «My notes» unticked and tap «Take over». Tap «Undo»: everything is as before.': 'Tippe auf «Von anderem Rennen übernehmen», wähle ein Rennen, nimm den Haken bei «Meine Notizen» weg und tippe auf «übernehmen». Tippe auf «Rückgängig»: Alles ist wie vorher.',
    'Tap «Keep a state», give it a name and tap «Keep state». Change something, then tap «Put back»: the planning is as you kept it.': 'Tippe auf «Stand merken», gib ihm einen Namen und tippe auf «Merken». Ändere etwas, tippe dann auf «Zurücksetzen»: Die Planung ist so, wie du sie gemerkt hast.',
  },
};
