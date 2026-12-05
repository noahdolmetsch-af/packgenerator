// «Rennplanung» Schritte 2 bis 4 (Noah 05.12.2026 «1a 2a 3a 4a 5b», «so baue»): Listen, Lichter-Rechnung, Erinnerung pro Punkt
export default {
  ohneBild: 'The windows of the points live inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Race planning: lists, lights and reminders',
  lead: 'Every point of the race planning opens its own window: your lists for this race, the lights counted against the night, a note and a reminder.',
  points: [
    { text: 'Bottles, mounts and hygiene are lists of this race: add things (or pick one of your things), tick them off, give bottles their litres', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
    { text: 'Lights: the lights of the packing list with their burn time, counted against the longest night of your plan; it says how many hours are missing', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
    { text: 'Remind me: a week, 3 days or the evening before the start, or your own date; the reminder stands in your to-dos and moves with the start date', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
  ],
  test: [
    'Open a race, tab «Planning», tap «Bottles». Add «Bottle» with 0.75 litres and tick it.',
    'The point now says «1 ready» and the window adds up the litres.',
    'Tap «3 days before»: the window shows the day, and the point shows a bell with it. The reminder is in your to-dos.',
    'Tap «3 days before» again: the reminder and its to-do are gone.',
  ],
  since: [],
  de: {
    'Race planning: lists, lights and reminders': 'Rennplanung: Listen, Lichter und Erinnerungen',
    'Every point of the race planning opens its own window: your lists for this race, the lights counted against the night, a note and a reminder.': 'Jeder Punkt der Rennplanung öffnet ein eigenes Fenster: deine Listen für dieses Rennen, die Lichter gegen die Nacht gerechnet, eine Notiz und eine Erinnerung.',
    'Bottles, mounts and hygiene are lists of this race: add things (or pick one of your things), tick them off, give bottles their litres': 'Flaschen, Halterungen und Hygiene sind Listen dieses Rennens: Dinge hinzufügen (oder eines deiner Dinge wählen), abhaken, Flaschen mit ihren Litern',
    'Lights: the lights of the packing list with their burn time, counted against the longest night of your plan; it says how many hours are missing': 'Lichter: die Lichter der Packliste mit ihrer Leuchtdauer, gegen die längste Nacht deines Plans gerechnet; es sagt, wie viele Stunden fehlen',
    'Remind me: a week, 3 days or the evening before the start, or your own date; the reminder stands in your to-dos and moves with the start date': 'Erinnere mich: eine Woche, 3 Tage oder am Vorabend vor dem Start oder an einem eigenen Datum; die Erinnerung steht in deinen To-dos und rutscht mit dem Startdatum',
    'Open a race, tab «Planning», tap «Bottles». Add «Bottle» with 0.75 litres and tick it.': 'Öffne ein Rennen, Reiter «Planung», tippe auf «Flaschen». Füge «Flasche» mit 0,75 Litern hinzu und hake sie ab.',
    'The point now says «1 ready» and the window adds up the litres.': 'Der Punkt sagt jetzt «1 bereit» und das Fenster zählt die Liter zusammen.',
    'Tap «3 days before»: the window shows the day, and the point shows a bell with it. The reminder is in your to-dos.': 'Tippe auf «3 Tage vorher»: Das Fenster zeigt den Tag, und der Punkt zeigt eine Glocke dazu. Die Erinnerung steht in deinen To-dos.',
    'Tap «3 days before» again: the reminder and its to-do are gone.': 'Tippe nochmal auf «3 Tage vorher»: Die Erinnerung und ihr To-do sind weg.',
  },
};
