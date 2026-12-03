// «Erfahrungen zurück in den Rennatlas» (Noah 02.12.2026 «1b dann c», Warteliste 2 am 03.12.2026): what you lived at a race stands at the race of your list
export default {
  title: 'Your experience at a race, back in the race atlas',
  lead: 'A race you rode before shows what you lived there: the year, the days, your note and what you learned.',
  points: [
    { text: 'Race atlas › List: a race you rode in an earlier year says «rode 2026» next to its name', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
    { text: 'Tap such a race: «Your experience» shows each year with days, km, your note for the year and your learnings, with a link to «After the race»', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
  ],
  test: [
    'Go to Trips › Races › «Open the race atlas» (with your file loaded).',
    'Find a race you rode in an earlier year (its name stands with «rode 2026»).',
    'Tap it: «Your experience» shows the year, days, km, your note and your learnings; «To «After the race»» opens that race.',
  ],
  since: [],
  ohneBild: 'the lines only show with your race list file and a race you rode in an earlier year, so the picture machine would show an ordinary list without them',
  de: {
    'Your experience at a race, back in the race atlas': 'Deine Erfahrung bei einem Rennen, zurück im Rennatlas',
    'A race you rode before shows what you lived there: the year, the days, your note and what you learned.': 'Ein Rennen, das du schon gefahren bist, zeigt, was du dort erlebt hast: das Jahr, die Tage, deine Notiz und was du gelernt hast.',
    'Race atlas › List: a race you rode in an earlier year says «rode 2026» next to its name': 'Rennatlas › Liste: Ein Rennen, das du in einem früheren Jahr gefahren bist, trägt neben dem Namen «gefahren 2026»',
    'Tap such a race: «Your experience» shows each year with days, km, your note for the year and your learnings, with a link to «After the race»': 'Tippe auf ein solches Rennen: «Deine Erfahrung» zeigt jedes Jahr mit Tagen, km, deiner Notiz zum Jahr und deinen Erkenntnissen, mit einem Link zu «Danach»',
    'Go to Trips › Races › «Open the race atlas» (with your file loaded).': 'Geh zu Touren › Rennen › «Zum Rennatlas» (mit geladener Datei).',
    'Find a race you rode in an earlier year (its name stands with «rode 2026»).': 'Suche ein Rennen, das du in einem früheren Jahr gefahren bist (sein Name steht mit «gefahren 2026»).',
    'Tap it: «Your experience» shows the year, days, km, your note and your learnings; «To «After the race»» opens that race.': 'Tippe darauf: «Deine Erfahrung» zeigt das Jahr, Tage, km, deine Notiz und deine Erkenntnisse; «Zu «Danach»» öffnet dieses Rennen.',
  },
};
