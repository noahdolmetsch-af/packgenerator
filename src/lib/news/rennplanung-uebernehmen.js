// «Rennplanung» Schritte 5 und 6 (Noah 05.12.2026 «4a» und «5b»): von anderem Rennen übernehmen, Stand merken
export default {
  ohneBild: 'The two buttons live inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Race planning: take over and keep a state',
  lead: 'Start a new race from the planning of another one, and keep a named state of your planning to put back later.',
  points: [
    { text: 'Take over from another race: you choose which race and what comes along (lists, notes, ticks, lights, reminders); what you already have stays; Undo puts it all back', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
    { text: 'Keep a state: give the planning of this race a name, rename it, put it back or delete it; the planning saves itself anyway', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
  ],
  test: [
    'Open a race with a planning, tab «Planning», tap «Take over from another race». Pick another race, leave «My notes» unticked and tap «Take over».',
    'The lists and ticks of the other race are there, the notes are not. Tap «Undo»: everything is as before.',
    'Tap «Keep a state», give it a name and tap «Keep state». Change something, then tap «Put back»: the planning is as you kept it.',
  ],
  since: [],
  de: {
    'Race planning: take over and keep a state': 'Rennplanung: übernehmen und Stand merken',
    'Start a new race from the planning of another one, and keep a named state of your planning to put back later.': 'Starte ein neues Rennen mit der Planung eines anderen und merke dir einen Stand deiner Planung unter einem Namen, um ihn später zurückzuholen.',
    'Take over from another race: you choose which race and what comes along (lists, notes, ticks, lights, reminders); what you already have stays; Undo puts it all back': 'Von anderem Rennen übernehmen: Du wählst das Rennen und was mitkommt (Listen, Notizen, Haken, Lichter, Erinnerungen); was du schon hast, bleibt; «Rückgängig» macht alles wieder wie vorher',
    'Keep a state: give the planning of this race a name, rename it, put it back or delete it; the planning saves itself anyway': 'Stand merken: Gib der Planung dieses Rennens einen Namen, benenne ihn um, setze ihn zurück oder lösche ihn; die Planung speichert sich ohnehin von selbst',
    'Open a race with a planning, tab «Planning», tap «Take over from another race». Pick another race, leave «My notes» unticked and tap «Take over».': 'Öffne ein Rennen mit Planung, Reiter «Planung», tippe auf «Von anderem Rennen übernehmen». Wähle ein anderes Rennen, nimm den Haken bei «Meine Notizen» weg und tippe auf «übernehmen».',
    'The lists and ticks of the other race are there, the notes are not. Tap «Undo»: everything is as before.': 'Die Listen und Haken des anderen Rennens sind da, die Notizen nicht. Tippe auf «Rückgängig»: Alles ist wie vorher.',
    'Tap «Keep a state», give it a name and tap «Keep state». Change something, then tap «Put back»: the planning is as you kept it.': 'Tippe auf «Stand merken», gib ihm einen Namen und tippe auf «Merken». Ändere etwas, tippe dann auf «Zurücksetzen»: Die Planung ist so, wie du sie gemerkt hast.',
  },
};
