// «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): Skirouten von swisstopo und SAC als Vorschläge, mit dem Umschalter «Mountainbike | Skitouren»
export default {
  features: [
    { id: 'f.skivorschlag', group: 'before', title: 'Ski tour suggestions', text: 'Ski routes of swisstopo and the Swiss Alpine Club as suggestions: the route of the day and groups such as «Back home early», «Aim high», «With a hut, overnight» and «Something new». Each route shows the way from your home place, the climb and the numbers of the weather, never a rating. Plan it as a ski tour, keep it as a wish tour or hide it.', href: '#/trips/vorschlaege/ski', words: 'skitour skitouren vorschlag vorschläge skirouten swisstopo sac gipfel hütte wunschtour inspiration', moment: 'planen' },
  ],
  howto: { 'f.skivorschlag': ['Open Ski tours and tap «Tour suggestions».', 'Look at the route of the day or at a group, and open a route.', 'Tap «Plan as a ski tour» or «Wish tour».'] },
  handbook: {
    'f.skivorschlag': {
      on: null,
      steps: ['Open Ski tours and tap «Tour suggestions».', 'Look at the route of the day or at a group, and open a route.', 'Tap «Plan as a ski tour» or «Wish tour».'],
      example: 'Example: «Wissigstock» (1’290 m of climb, 4 h 30 min after the SAC guide) in the group «Back home early».',
    },
  },
  home: { 'f.skivorschlag': '#/trips/vorschlaege/ski' },
};
