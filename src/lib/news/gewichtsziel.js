// «Gewichtsziel» (Noah 07.12.2026 «1.1»): ein Ziel pro Tour in der Gewichts-Karte, wie weit drüber, die schwersten Teile mit leichterem Ersatz.
export default {
  title: 'A weight target for every tour',
  lead: 'Write down how heavy a tour may be: the weight card says how far over you are and offers a lighter piece from your own gear for the three heaviest things.',
  points: [
    { text: 'Under «Total weight» you can set a target for the tour; the card says «1.3 kg over your target of 12.0 kg»', go: { href: '#/pack', where: 'Packen › Weight card › Weight target.' } },
    { text: 'When you are over, the three heaviest things stand there, each with a lighter piece of the same kind from your gear; one tap swaps, Undo is at the top of the list', go: { href: '#/pack', where: 'Packen › Weight card › The heaviest things.' } },
  ],
  test: ['Open Packen with a tour that has items with weights, tap «Set a target» under «Total weight» and write «1» (kilogram): the card says how far over you are and lists the heaviest things.', 'Where a thing says «Lighter: …», tap «Swap»: the piece changes on the list and the weight drops; «Undo» at the top of the list takes it back.'],
  since: [],
  de: {
    'A weight target for every tour': 'Ein Gewichtsziel für jede Tour',
    'Write down how heavy a tour may be: the weight card says how far over you are and offers a lighter piece from your own gear for the three heaviest things.': 'Schreib auf, wie schwer eine Tour sein darf: Die Gewichts-Karte sagt, wie weit du drüber bist, und bietet für die drei schwersten Teile ein leichteres Stück aus deinem Material an.',
    'Under «Total weight» you can set a target for the tour; the card says «1.3 kg over your target of 12.0 kg»': 'Unter «Gesamtgewicht» kannst du für die Tour ein Ziel setzen; die Karte sagt «1,3 kg über deinem Ziel von 12,0 kg».',
    'Packen › Weight card › Weight target.': 'Packen › Gewichts-Karte › Gewichtsziel.',
    'When you are over, the three heaviest things stand there, each with a lighter piece of the same kind from your gear; one tap swaps, Undo is at the top of the list': 'Bist du drüber, stehen dort die drei schwersten Teile, jedes mit einem leichteren Stück derselben Art aus deinem Material; ein Tipp tauscht, «Rückgängig» steht oben in der Liste.',
    'Packen › Weight card › The heaviest things.': 'Packen › Gewichts-Karte › Die schwersten Teile.',
    'Open Packen with a tour that has items with weights, tap «Set a target» under «Total weight» and write «1» (kilogram): the card says how far over you are and lists the heaviest things.': 'Öffne Packen mit einer Tour, deren Teile Gewichte haben, tippe unter «Gesamtgewicht» auf «Ziel setzen» und schreibe «1» (Kilogramm): Die Karte sagt, wie weit du drüber bist, und nennt die schwersten Teile.',
    'Where a thing says «Lighter: …», tap «Swap»: the piece changes on the list and the weight drops; «Undo» at the top of the list takes it back.': 'Wo ein Teil «Leichter: …» sagt, tippe auf «Tauschen»: Das Stück wechselt in der Liste und das Gewicht sinkt; «Rückgängig» oben in der Liste nimmt es zurück.',
  },
};
