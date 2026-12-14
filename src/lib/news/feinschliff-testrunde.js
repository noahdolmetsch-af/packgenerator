// «Feinschliff nach der Testrunde» (Noah 14.12.2026 «kleinere Fehler direkt beheben», Thread «App bis Mittwoch durchtesten und polieren»)
export default {
  title: 'Small fixes after the test round',
  lead: 'Trip lists show a readable date, the dark time of a tour reads like every other time, and screen readers get cleaner headings.',
  points: [
    {
      text: 'The lists «For which trip» (Power, Stops, Race, Photo for packing) show «16 Dec» instead of «2026-12-16»',
      go: { href: '#/gear/power', where: 'Gear › Power: the list «For which trip» names each trip with its day, for example «16 Dec».' },
    },
    {
      text: 'Pack: «Dark on this tour» says «about 12 min» or «1 h 20» instead of «0.2 h»',
      go: { href: '#/pack', where: 'Pack, a tour with a place: under the sky picture the line «Dark on this tour».' },
    },
    {
      text: 'Screen readers: each «i» sheet and the Favourite pieces have their own heading name',
      go: null,
    },
  ],
  small: [{ box: 'new', text: 'The small «Rain» text on past tours and the version badge are a little darker, so they read better', go: null }],
  test: [
    'Open Gear › Power and open the list «For which trip»: every trip with a date shows «16 Dec» (a trip in another year adds the year), no «2026-12-16».',
    'Open Race: the list under «Make a trip a race» names the date the same way.',
    'Open a tour with a place and look at «Dark on this tour»: a short time reads «about 12 min», a longer one «about 1 h 20».',
  ],
  since: [],
  de: {
    'Small fixes after the test round': 'Feinschliff nach der Testrunde',
    'Trip lists show a readable date, the dark time of a tour reads like every other time, and screen readers get cleaner headings.': 'Tourenlisten zeigen ein lesbares Datum, die Dunkelzeit einer Tour liest sich wie jede andere Zeit, und Screenreader bekommen sauberere Überschriften.',
    'The lists «For which trip» (Power, Stops, Race, Photo for packing) show «16 Dec» instead of «2026-12-16»': 'Die Listen «Für welche Tour» (Strom, Stopps, Rennen, Foto zum Packen) zeigen «16. Dez.» statt «2026-12-16»',
    'Gear › Power: the list «For which trip» names each trip with its day, for example «16 Dec».': 'Material › Strom: Die Liste «Für welche Tour» nennt jede Tour mit ihrem Tag, zum Beispiel «16. Dez.».',
    'Pack: «Dark on this tour» says «about 12 min» or «1 h 20» instead of «0.2 h»': 'Packen: «Dunkel auf dieser Tour» sagt «etwa 12 min» oder «1 h 20» statt «0.2 h»',
    'Pack, a tour with a place: under the sky picture the line «Dark on this tour».': 'Packen, eine Tour mit Ort: Unter dem Himmelsbild steht die Zeile «Dunkel auf dieser Tour».',
    'Screen readers: each «i» sheet and the Favourite pieces have their own heading name': 'Screenreader: Jedes «i»-Fenster und die Lieblingsteile haben ihren eigenen Überschriftsnamen',
    'The small «Rain» text on past tours and the version badge are a little darker, so they read better': 'Der kleine Text «Regen» bei vergangenen Touren und das Versionsschild sind etwas dunkler und lesen sich besser',
    'Open Gear › Power and open the list «For which trip»: every trip with a date shows «16 Dec» (a trip in another year adds the year), no «2026-12-16».': 'Material › Strom öffnen und die Liste «Für welche Tour» aufklappen: Jede Tour mit Datum zeigt «16. Dez.» (eine Tour in einem anderen Jahr nennt das Jahr dazu), kein «2026-12-16».',
    'Open Race: the list under «Make a trip a race» names the date the same way.': 'Rennen öffnen: Die Liste unter «Tour zum Rennen machen» nennt das Datum genauso.',
    'Open a tour with a place and look at «Dark on this tour»: a short time reads «about 12 min», a longer one «about 1 h 20».': 'Eine Tour mit Ort öffnen und «Dunkel auf dieser Tour» ansehen: Eine kurze Zeit steht als «etwa 12 min», eine längere als «etwa 1 h 20».',
  },
};
