// «Rennvelo» in den Tourenvorschlägen (Noah 23.12.2026 «c Beides nacheinander»), erster Schritt
export default {
  title: 'Road bike first in the tour suggestions',
  lead: 'The tour suggestions can now be sorted by «Most asphalt, flat», and the tag of a tour says how much of it is paved.',
  points: [
    { text: 'New sort «Most asphalt, flat»: the tours with the most asphalt come first, the flatter one first when equal', go: { href: '#/trips/vorschlaege', where: 'Above the list, the sort field: «Most asphalt, flat».' } },
  ],
  small: [],
  test: ['Open Trips › Tour suggestions.', 'Above the list choose the sort «Most asphalt, flat».', 'The first tours show the tag «Asphalt» with a percentage; the shares go down from tour to tour.'],
  since: [],
  ohneBild: 'A new entry in the sort field and a percentage in a tag; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Road bike first in the tour suggestions': 'Rennvelo zuerst bei den Tourenvorschlägen',
    'The tour suggestions can now be sorted by «Most asphalt, flat», and the tag of a tour says how much of it is paved.': 'Die Tourenvorschläge lassen sich jetzt nach «Am meisten Asphalt, flach» sortieren, und der Chip einer Tour sagt, wie viel davon geteert ist.',
    'New sort «Most asphalt, flat»: the tours with the most asphalt come first, the flatter one first when equal': 'Neue Sortierung «Am meisten Asphalt, flach»: die Touren mit dem meisten Asphalt stehen vorne, bei gleichem Anteil die flachere',
    'Open Trips › Tour suggestions.': 'Öffne Touren › Tourenvorschläge.',
    'Above the list, the sort field: «Most asphalt, flat».': 'Über der Liste im Feld zum Sortieren: «Am meisten Asphalt, flach».',
    'Above the list choose the sort «Most asphalt, flat».': 'Wähle über der Liste die Sortierung «Am meisten Asphalt, flach».',
    'The first tours show the tag «Asphalt» with a percentage; the shares go down from tour to tour.': 'Die ersten Touren zeigen den Chip «Asphalt» mit einer Prozentzahl; die Anteile werden von Tour zu Tour kleiner.',
  },
};
