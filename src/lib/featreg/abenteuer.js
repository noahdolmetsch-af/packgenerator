// «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): Touren › Abenteuer › Erlebt | Als Nächstes | Träume
export default {
  features: [
    { id: 'f.abenteuererlebt', group: 'after', title: 'Adventures: what you lived', text: 'Trips › Adventures › Lived: your challenges first, then a card to keep an adventure (name, photo, one line, would you do it again) and your adventure year with the collection wall; Heatmap, New ground, Sports year and Milestones are one tap away.', href: '#/trips/abenteuer', words: 'abenteuer erlebt festhalten festgehalten album jahr foto challenge herausforderung draussen heatmap neuland meilensteine würdest du wieder machen', moment: 'zurueck' },
    { id: 'f.abenteuerlos', group: 'before', title: 'Adventures: what fits the week', text: 'Trips › Adventures › Up next: the next seven days in one row (fog sea, round, short, wet, rest), the best day and one «Go» that makes the trip with its packing list for the weather and a reminder the evening before, each part switchable.', href: '#/trips/abenteuer/naechstes', words: 'abenteuer als nächstes los woche tag passt wetter nebelmeer runde kalender frei zeit licht form tour anlegen packliste erinnerung vorabend', moment: 'lust' },
    { id: 'f.traumausloeser', group: 'before', title: 'Dreams with a trigger', text: 'A dream can wait for fog under a line, free hours, an early start or a form that is no rest day; on Today one quiet line says «Your dream fits tomorrow» when a day fits all you switched on.', href: '#/trips/abenteuer/naechstes', words: 'traum auslöser nebel nebelgrenze freie stunden früh form erholung heute passt meldet wartet', moment: 'lust' },
  ],
  howto: {
    'f.abenteuererlebt': ['Open Trips › Adventures › Lived.', 'Tap «Keep it» at a ride, add a name, a photo and one line, and tap «Done».', 'Look at your adventure year; tap «All» for the collection wall.'],
    'f.abenteuerlos': ['Open Trips › Adventures › Up next and look at the week.', 'Tap a day, then «Go»: the window lists what is made.', 'Take off what you do not need and tap «Set up».'],
    'f.traumausloeser': ['Open Trips › Adventures › Up next, card «Dreams with a trigger».', 'Tap a dream and switch on what it waits for: fog, free hours, early start, form.', 'Save: Today shows a line when a day fits.'],
  },
  handbook: {
    'f.abenteuererlebt': {
      on: null,
      steps: ['Open Trips › Adventures › Lived: the challenges stand first.', 'Tap «Keep it» at a ride, add a name, a photo and one line, say if you would do it again, tap «Done».', 'The adventure lands in «Your adventure year»; tap it to change or delete it (Undo for 8 seconds).'],
      example: 'Example: «Fog sea over the Albis», 62 km, with a photo and «Yes, again».',
    },
    'f.abenteuerlos': {
      on: 'Needs a home place (Me) for the weather and the light; the free time comes from your Google calendar.',
      steps: ['Open Trips › Adventures › Up next: the row «This week fits» shows each day; the best day is marked.', 'Tap «Go»: the window lists the trip with its packing list, a reminder at 18:00 the evening before and, for a dream, its mark.', 'Take off a part with its check box, change the name if you like, tap «Set up». Undo takes everything back.'],
      example: 'Example: Saturday, dry, free 09:30 to 15:40, fog to 900 m with sun above: «Fog sea ride 5.12.».',
    },
    'f.traumausloeser': {
      on: 'Fog is known for today and two days ahead only; further out a fog trigger says «may fit».',
      steps: ['Open Trips › Adventures › Up next, card «Dreams with a trigger», and tap a dream.', 'Switch on what it waits for: fog under a line, free hours, free early, form no rest day. Dry is always needed.', 'Save. When a day fits, the card says which and «Go» makes the ride; Today shows one line («Not today» hides it).'],
      example: 'Example: «Above the fog», trigger: fog under 1000 m. Tuesday fits: «Your dream fits tomorrow».',
    },
  },
  home: { 'f.abenteuererlebt': '#/trips/abenteuer', 'f.abenteuerlos': '#/trips/abenteuer/naechstes', 'f.traumausloeser': '#/trips/abenteuer/naechstes' },
};
