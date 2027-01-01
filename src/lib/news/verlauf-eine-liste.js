// «Verlauf» als eine Liste (Noah 29.12.2026 «4a»): everything that was done on a bike in one list
export default {
  title: 'One history for each bike',
  lead: 'Chain, wash, repairs, workshop, parts and checks of a bike now stand in one list, newest first.',
  points: [
    { text: 'The history of a bike shows everything that was done: chain lubed, bike washed, repairs, workshop, parts and checks, with filter, year and the sum', go: { href: '#/bikes?tab=care', where: 'On the care page of a bike, the card «History»; «Whole history» opens all of it.' } },
    { text: 'The folded «Log: everything that was done» under «More» is part of it now', go: { href: '#/bikes?tab=care', where: 'On the care page of a bike, the card «History».' } },
  ],
  small: [
    { box: 'new', text: 'The filter has «Care» and «Repairs» now, next to «Service», «Checks» and «Parts»', go: { href: '#/bikes?tab=care', where: 'On the card «History» after «Whole history».' } },
  ],
  test: [
    'Open the care page of a bike and look at the card «History»: the newest three rows include what you did yourself.',
    'Tap «Whole history» and then the filter «Care»: only chain, wash and checks you did yourself stay.',
    'Look under «More»: the log is gone.',
  ],
  de: {
    'One history for each bike': 'Ein Verlauf für jedes Velo',
    'Chain, wash, repairs, workshop, parts and checks of a bike now stand in one list, newest first.': 'Kette, Wäsche, Reparaturen, Werkstatt, Teile und Checks eines Velos stehen jetzt in einer Liste, das Neueste zuerst.',
    'The history of a bike shows everything that was done: chain lubed, bike washed, repairs, workshop, parts and checks, with filter, year and the sum': 'Der Verlauf eines Velos zeigt alles, was gemacht wurde: Kette geölt, Velo gewaschen, Reparaturen, Werkstatt, Teile und Checks, mit Filter, Jahr und Summe',
    'On the care page of a bike, the card «History»; «Whole history» opens all of it.': 'Auf der Pflege-Seite eines Velos, die Karte «Verlauf»; «Ganzer Verlauf» öffnet alles.',
    'The folded «Log: everything that was done» under «More» is part of it now': 'Das zugeklappte «Logbuch: alles, was gemacht wurde» unter «Mehr» ist jetzt darin aufgegangen',
    'On the care page of a bike, the card «History».': 'Auf der Pflege-Seite eines Velos, die Karte «Verlauf».',
    'The filter has «Care» and «Repairs» now, next to «Service», «Checks» and «Parts»': 'Der Filter hat jetzt «Pflege» und «Reparaturen», neben «Service», «Checks» und «Teile»',
    'On the card «History» after «Whole history».': 'Auf der Karte «Verlauf» nach «Ganzer Verlauf».',
    'Open the care page of a bike and look at the card «History»: the newest three rows include what you did yourself.': 'Öffne die Pflege-Seite eines Velos und schau die Karte «Verlauf» an: Die neuesten drei Zeilen enthalten, was du selbst gemacht hast.',
    'Tap «Whole history» and then the filter «Care»: only chain, wash and checks you did yourself stay.': 'Tippe «Ganzer Verlauf» und dann den Filter «Pflege»: Es bleiben nur Kette, Wäsche und Prüfungen, die du selbst gemacht hast.',
    'Look under «More»: the log is gone.': 'Schau unter «Mehr»: Das Logbuch ist weg.',
  },
};
