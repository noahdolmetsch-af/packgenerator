// «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): the tab «Träume» of Touren is «Abenteuer» now
export default {
  title: 'Adventures',
  lead: 'Trips › Dreams became Adventures: what you lived, what fits the week, and dreams that wait for the right day. Dreams and all old addresses stay.',
  points: [
    { text: 'Trips › Adventures › Lived: keep a ride as an adventure with a photo and one line', go: 'f.abenteuererlebt' },
    { text: 'Trips › Adventures › Up next: the week at a glance and one «Go» for the best day', go: 'f.abenteuerlos' },
    { text: 'A dream can wait for fog, free hours or a fresh form; Today says when it fits', go: 'f.traumausloeser' },
  ],
  small: [{ box: 'new', text: 'Dreams is now the third chip of Adventures; nothing was removed', go: null }],
  test: [
    'Open Trips: the second tab is «Adventures» with the chips «Lived», «Up next» and «Dreams».',
    'On «Lived» tap «Keep it» at a ride, type a name and tap «Done»: it shows in «Your adventure year».',
    'On «Up next» tap a day and «Go»: the window lists the trip, the reminder and what else is made; take one off and tap «Set up».',
    'Tap a dream in «Dreams with a trigger», switch on «Free hours in the calendar» and save.',
  ],
  since: ['f.abenteuererlebt', 'f.abenteuerlos', 'f.traumausloeser'],
  de: {
    'Adventures': 'Abenteuer',
    'Trips › Dreams became Adventures: what you lived, what fits the week, and dreams that wait for the right day. Dreams and all old addresses stay.': 'Touren › Träume heisst jetzt Abenteuer: was du erlebt hast, was zur Woche passt und Träume, die auf den richtigen Tag warten. Die Träume und alle alten Adressen bleiben.',
    'Trips › Adventures › Lived: keep a ride as an adventure with a photo and one line': 'Touren › Abenteuer › Erlebt: eine Fahrt als Abenteuer festhalten, mit Foto und einer Zeile',
    'Trips › Adventures › Up next: the week at a glance and one «Go» for the best day': 'Touren › Abenteuer › Als Nächstes: die Woche auf einen Blick und ein «Los» für den besten Tag',
    'A dream can wait for fog, free hours or a fresh form; Today says when it fits': 'Ein Traum kann auf Nebel, freie Stunden oder frische Form warten; Heute sagt, wann er passt',
    'Dreams is now the third chip of Adventures; nothing was removed': 'Träume ist jetzt der dritte Chip von Abenteuer; nichts wurde entfernt',
    'Open Trips: the second tab is «Adventures» with the chips «Lived», «Up next» and «Dreams».': 'Öffne Touren: der zweite Reiter heisst «Abenteuer» mit den Chips «Erlebt», «Als Nächstes» und «Träume».',
    'On «Lived» tap «Keep it» at a ride, type a name and tap «Done»: it shows in «Your adventure year».': 'Tippe bei «Erlebt» auf «Festhalten» bei einer Fahrt, tippe einen Namen und «Fertig»: es erscheint in «Dein Abenteuer-Jahr».',
    'On «Up next» tap a day and «Go»: the window lists the trip, the reminder and what else is made; take one off and tap «Set up».': 'Tippe bei «Als Nächstes» auf einen Tag und «Los»: das Fenster listet Tour, Erinnerung und was sonst angelegt wird; nimm einen Teil weg und tippe «Anlegen».',
    'Tap a dream in «Dreams with a trigger», switch on «Free hours in the calendar» and save.': 'Tippe in «Träume mit Auslöser» auf einen Traum, schalte «Freie Stunden im Kalender» ein und speichere.',
  },
};
