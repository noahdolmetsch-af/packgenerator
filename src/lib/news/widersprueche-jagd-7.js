// «Widersprüche-Jagd» Runde 7 (Noah 29.12.2026): ein Flaschenhalter zählt nirgends mehr als Tasche, Packen zählt nur den Inhalt
export default {
  title: 'A bottle cage is no bag',
  lead: 'Bags and bottle cages are counted apart in every line of the app, and «Pack» counts only what is in your list.',
  points: [
    {
      text: 'The line under the steps on the packing page now says «86 items · ~11 kg with food and water»: it counts only the contents, no bags',
      go: { href: '#/pack' },
    },
    {
      text: 'Wherever bags are counted (the bike, the bag plan, «Packing day», the packed list after a trip) a bottle cage is named apart: «1 bag, 2 bottle cages»',
      go: { href: '#/bikes' },
    },
  ],
  test: [
    'Open Pack on a trip with a bike: the line under the steps says «n items · kg with food and water», without any bags.',
    'On the same page the block «Bike and bags» and the bike page say the same: «1 bag, 2 bottle cages».',
  ],
  since: [],
  de: {
    'A bottle cage is no bag': 'Ein Flaschenhalter ist keine Tasche',
    'Bags and bottle cages are counted apart in every line of the app, and «Pack» counts only what is in your list.': 'Taschen und Flaschenhalter werden in jeder Zeile der App getrennt gezählt, und «Packen» zählt nur, was auf deiner Liste steht.',
    'The line under the steps on the packing page now says «86 items · ~11 kg with food and water»: it counts only the contents, no bags': 'Die Zeile unter den Schritten auf der Packen-Seite sagt jetzt «86 Teile · ~11 kg mit Essen und Wasser»: Sie zählt nur den Inhalt, keine Taschen',
    'Wherever bags are counted (the bike, the bag plan, «Packing day», the packed list after a trip) a bottle cage is named apart: «1 bag, 2 bottle cages»': 'Überall, wo Taschen gezählt werden (Velo, Taschen-Plan, «Packtag», die Packliste nach der Tour), steht ein Flaschenhalter für sich: «1 Tasche, 2 Flaschenhalter»',
    'Open Pack on a trip with a bike: the line under the steps says «n items · kg with food and water», without any bags.': 'Öffne Packen bei einer Tour mit Velo: Die Zeile unter den Schritten sagt «n Teile · kg mit Essen und Wasser», ohne Taschen.',
    'On the same page the block «Bike and bags» and the bike page say the same: «1 bag, 2 bottle cages».': 'Auf derselben Seite sagen der Block «Velo und Taschen» und die Velo-Seite dasselbe: «1 Tasche, 2 Flaschenhalter».',
  },
};
