// Klicktest «Ganze Tour-Reise», Paket 3: Türen zusammenlegen und ruhiger Einstieg (Noah 21.12.2026 «einverstanden mit allem 1-5»)
export default {
  title: 'Planning a tour starts calmer',
  lead: '«Find a route» opens on the suggestions, the plan window says which day it suggests and asks for the night only from two days, and the tour page folds the line of what is missing.',
  points: [
    { text: '«Find a route» opens on the suggestions of the app; «My routes» no longer lists ski tours or what you have already ridden; «All suggestions with filters» stands in the foot', go: { href: '#/trips', where: 'Trips › a tour › Route › «Find a route»: the suggestions first.' } },
    { text: 'The plan window names the suggested day («Saturday 26 December») and asks «Where do you sleep?» only for two days or more', go: { href: '#/trips/vorschlaege', where: 'A tour suggestion › Plan as a trip.' } },
    { text: 'On the tour page «What is still missing» is one closed line; the route block of «New trip» no longer states a number that disagrees with the suggestions page', go: { href: '#/pack', where: 'A trip › Plan: the closed line under the first figures.' } },
  ],
  small: [],
  test: [
    'Open Trips › a tour without a route › «Find a route»: «Suggestions of the app» is selected, «All suggestions with filters ›» stands beside «Without a route».',
    'Open a suggestion › «Plan as a trip»: under «When» it says which day is suggested; «Where do you sleep?» is there only when the days are two or more.',
    'Open a tour in Plan: the line «What is still missing» is closed until you tap it.',
  ],
  since: [],
  ohneBild: 'The windows need the owner\'s routes and trips to show the difference; the pictures with the owner\'s data lie in the thread and not in the public repository.',
  de: {
    'Planning a tour starts calmer': 'Eine Tour zu planen beginnt ruhiger',
    '«Find a route» opens on the suggestions, the plan window says which day it suggests and asks for the night only from two days, and the tour page folds the line of what is missing.': '«Route finden» öffnet bei den Vorschlägen, das Planfenster nennt den vorgeschlagenen Tag und fragt nach der Nacht erst ab zwei Tagen, und die Tour-Seite klappt die Zeile «Was noch fehlt» zu.',
    '«Find a route» opens on the suggestions of the app; «My routes» no longer lists ski tours or what you have already ridden; «All suggestions with filters» stands in the foot': '«Route finden» öffnet bei den Vorschlägen der App; «Meine Routen» führt keine Skitouren und nichts Gefahrenes mehr; «Alle Vorschläge mit Filtern» steht im Fuss',
    'Trips › a tour › Route › «Find a route»: the suggestions first.': 'Touren › eine Tour › Strecke › «Route finden»: zuerst die Vorschläge.',
    'The plan window names the suggested day («Saturday 26 December») and asks «Where do you sleep?» only for two days or more': 'Das Planfenster nennt den vorgeschlagenen Tag («Samstag, 26. Dezember») und fragt «Wo schläfst du?» erst ab zwei Tagen',
    'A tour suggestion › Plan as a trip.': 'Ein Tourenvorschlag › Als Tour planen.',
    'On the tour page «What is still missing» is one closed line; the route block of «New trip» no longer states a number that disagrees with the suggestions page': 'Auf der Tour-Seite ist «Was noch fehlt» eine geschlossene Zeile; der Routenblock von «Neue Tour» nennt keine Zahl mehr, die der Vorschlagsseite widerspricht',
    'A trip › Plan: the closed line under the first figures.': 'Eine Tour › Planen: die geschlossene Zeile unter den ersten Zahlen.',
    'Open Trips › a tour without a route › «Find a route»: «Suggestions of the app» is selected, «All suggestions with filters ›» stands beside «Without a route».': 'Öffne Touren › eine Tour ohne Strecke › «Route finden»: «Vorschläge der App» ist gewählt, «Alle Vorschläge mit Filtern ›» steht neben «Ohne Route weiter».',
    'Open a suggestion › «Plan as a trip»: under «When» it says which day is suggested; «Where do you sleep?» is there only when the days are two or more.': 'Öffne einen Vorschlag › «Als Tour planen»: Unter «Wann» steht, welcher Tag vorgeschlagen ist; «Wo schläfst du?» gibt es nur bei zwei oder mehr Tagen.',
    'Open a tour in Plan: the line «What is still missing» is closed until you tap it.': 'Öffne eine Tour in Planen: Die Zeile «Was noch fehlt» ist zu, bis du sie antippst.',
  },
};
