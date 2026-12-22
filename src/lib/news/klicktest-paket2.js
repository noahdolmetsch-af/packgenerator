// Klicktest «Ganze Tour-Reise», Paket 2: Entscheiden leichter machen (Noah 21.12.2026 «einverstanden mit allem 1-5»)
export default {
  title: 'Deciding on a tour suggestion got easier',
  lead: 'The tour card shows a map and a height profile, the reason sits near the top, rises start at 3 % when the tour has no steeper ones, and the sunset is local.',
  points: [
    { text: 'Every tour card shows a small map and a height profile, so you see the shape of the tour before you open it', go: { href: '#/trips/vorschlaege', where: 'The tour suggestions: each card shows the map and the profile next to the name.' } },
    { text: '«Why this suggestion?» stands above the tools, and «Where to sleep» only appears for tours of two days or more than 8 hours', go: { href: '#/trips/vorschlaege', where: 'Open a tour: the reason first, then the tools.' } },
    { text: 'The fitness label is red only when the tour is harder than usual for you; «Only hard tours» says why it starts with them', go: { href: '#/trips/vorschlaege', where: 'The tour card and the filter line.' } },
  ],
  small: [{ box: 'fixed', text: 'Long, even rises count from 3 % when no stretch reaches 4 %, and the daylight window uses the local sunset' }],
  test: [
    'Open the tour suggestions: every card shows a small map and a height profile.',
    'Open a tour of one short day: «Where to sleep» is not offered; a tour of two days offers it.',
    'Pick a tour with only gentle rises: «Climbs» says that the list starts at 3 %.',
  ],
  since: [],
  ohneBild: 'The cards need the owner\'s data (rides, home place) for the fitness label and the profile; the pictures with the owner\'s data lie in the thread and not in the public repository.',
  de: {
    'Deciding on a tour suggestion got easier': 'Das Entscheiden bei den Tourenvorschlägen wird leichter',
    'The tour card shows a map and a height profile, the reason sits near the top, rises start at 3 % when the tour has no steeper ones, and the sunset is local.': 'Die Tourenkarte zeigt Karte und Höhenprofil, der Grund steht weiter oben, Anstiege beginnen bei 3 %, wenn die Tour keine steileren hat, und der Sonnenuntergang ist der örtliche.',
    'Every tour card shows a small map and a height profile, so you see the shape of the tour before you open it': 'Jede Tourenkarte zeigt eine kleine Karte und ein Höhenprofil, so siehst du die Form der Tour, bevor du sie öffnest',
    'The tour suggestions: each card shows the map and the profile next to the name.': 'Die Tourenvorschläge: Jede Karte zeigt Karte und Profil neben dem Namen.',
    '«Why this suggestion?» stands above the tools, and «Where to sleep» only appears for tours of two days or more than 8 hours': '«Warum dieser Vorschlag?» steht über den Werkzeugen, und «Wo schlafen» erscheint nur bei Touren von zwei Tagen oder mehr als 8 Stunden',
    'Open a tour: the reason first, then the tools.': 'Öffne eine Tour: zuerst der Grund, dann die Werkzeuge.',
    'The fitness label is red only when the tour is harder than usual for you; «Only hard tours» says why it starts with them': 'Das Kondition-Schild ist nur rot, wenn die Tour für dich schwerer ist als üblich; «Nur schwere Touren» sagt, warum es damit beginnt',
    'The tour card and the filter line.': 'Die Tourenkarte und die Filterzeile.',
    'Long, even rises count from 3 % when no stretch reaches 4 %, and the daylight window uses the local sunset': 'Lange, gleichmässige Anstiege zählen ab 3 %, wenn keine Strecke 4 % erreicht, und das Tageslicht-Fenster nimmt den örtlichen Sonnenuntergang',
    'Open the tour suggestions: every card shows a small map and a height profile.': 'Öffne die Tourenvorschläge: Jede Karte zeigt eine kleine Karte und ein Höhenprofil.',
    'Open a tour of one short day: «Where to sleep» is not offered; a tour of two days offers it.': 'Öffne eine kurze Tagestour: «Wo schlafen» wird nicht angeboten; eine Tour von zwei Tagen bietet es an.',
    'Pick a tour with only gentle rises: «Climbs» says that the list starts at 3 %.': 'Wähle eine Tour mit nur sanften Anstiegen: «Anstiege» sagt, dass die Liste bei 3 % beginnt.',
  },
};
