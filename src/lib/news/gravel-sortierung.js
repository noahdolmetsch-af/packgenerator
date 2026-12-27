// «Gravel» in den Tourenvorschlägen (Noah 23.12.2026 «c Beides nacheinander»), erster Schritt
export default {
  title: 'Gravel first in the tour suggestions',
  lead: 'The tour suggestions can now be sorted by «Most gravel and paths», and the tag of a tour says how much of it is unpaved.',
  points: [
    { text: 'New sort «Most gravel and paths»: the tours with the most gravel and paths come first', go: { href: '#/trips/vorschlaege', where: 'Above the list, the sort field: «Most gravel and paths».' } },
    { text: 'With the filter «Gravel and paths» or this sort, the tag of a tour shows the share of unpaved ground, for example «Gravel and paths 62 %»', go: { href: '#/trips/vorschlaege' } },
  ],
  small: [],
  test: ['Open Trips › Tour suggestions.', 'Above the list choose the sort «Most gravel and paths».', 'The first tours show the tag «Gravel and paths» with a percentage; the shares go down from tour to tour.'],
  since: [],
  ohneBild: 'A new entry in the sort field and a percentage in a tag; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Gravel first in the tour suggestions': 'Gravel zuerst bei den Tourenvorschlägen',
    'The tour suggestions can now be sorted by «Most gravel and paths», and the tag of a tour says how much of it is unpaved.': 'Die Tourenvorschläge lassen sich jetzt nach «Am meisten Schotter und Wege» sortieren, und der Chip einer Tour sagt, wie viel davon ungeteert ist.',
    'New sort «Most gravel and paths»: the tours with the most gravel and paths come first': 'Neue Sortierung «Am meisten Schotter und Wege»: die Touren mit dem meisten Schotter und den meisten Wegen stehen vorne',
    'Above the list, the sort field: «Most gravel and paths».': 'Über der Liste im Feld zum Sortieren: «Am meisten Schotter und Wege».',
    'With the filter «Gravel and paths» or this sort, the tag of a tour shows the share of unpaved ground, for example «Gravel and paths 62 %»': 'Mit dem Filter «Schotter und Wege» oder dieser Sortierung zeigt der Chip einer Tour den Anteil ungeteerter Strecke, zum Beispiel «Schotter und Wege 62 %»',
    'Open Trips › Tour suggestions.': 'Öffne Touren › Tourenvorschläge.',
    'Above the list choose the sort «Most gravel and paths».': 'Wähle über der Liste die Sortierung «Am meisten Schotter und Wege».',
    'The first tours show the tag «Gravel and paths» with a percentage; the shares go down from tour to tour.': 'Die ersten Touren zeigen den Chip «Schotter und Wege» mit einer Prozentzahl; die Anteile werden von Tour zu Tour kleiner.',
  },
};
