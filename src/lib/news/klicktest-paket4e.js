// Klicktest «Ganze Tour-Reise», Paket 4 (4.3): ein Rückblick-Satz wird mit den Teilen verknüpft (Noah «einverstanden mit allem» 21.12.2026)
export default {
  title: 'Your debrief sentence finds its parts',
  lead: 'If «Most often forgotten» shows a sentence from your debrief, the app now offers the parts of your wardrobe that the sentence names.',
  points: [
    { text: 'A sentence like «too cold: warmer gloves and fleece jacket» shows the matching parts under it, to add with one tap', go: { href: '#/pack', where: 'Packing page › Plan › «Most often forgotten»: the buttons under the sentence.' } },
    { text: 'If the list already holds a thinner pair of the same kind, the button swaps it («warm gloves instead of thin gloves»), with Undo', go: { href: '#/pack', where: 'Packing page › Plan › «Most often forgotten».' } },
  ],
  small: [],
  test: [
    'Open a trip of the same type as one whose debrief says what was missing in a sentence (for example «too cold: warmer gloves»): under the sentence in «Most often forgotten» stand the parts of your wardrobe it names.',
    'Tap one of them: it is on the list (or replaces the thinner pair); «Undo» brings the old list back.',
  ],
  since: [],
  ohneBild: 'The pictures need the owner\'s debriefs; they lie in the thread and not in the public repository.',
  de: {
    'Your debrief sentence finds its parts': 'Dein Rückblick-Satz findet seine Teile',
    'If «Most often forgotten» shows a sentence from your debrief, the app now offers the parts of your wardrobe that the sentence names.': 'Zeigt «Meist vergessen» einen Satz aus deinem Rückblick, bietet die App jetzt die Teile deines Materials an, die der Satz nennt.',
    'A sentence like «too cold: warmer gloves and fleece jacket» shows the matching parts under it, to add with one tap': 'Ein Satz wie «Bizeli zu kalt: wärmere Handschuhe und Fleece-Jacke» zeigt darunter die passenden Teile, mit einem Tipp dazuzunehmen',
    'Packing page › Plan › «Most often forgotten»: the buttons under the sentence.': 'Packseite › Planen › «Meist vergessen»: die Knöpfe unter dem Satz.',
    'If the list already holds a thinner pair of the same kind, the button swaps it («warm gloves instead of thin gloves»), with Undo': 'Steht schon ein dünneres Paar derselben Art auf der Liste, tauscht der Knopf es aus («Handschuhe warm statt Handschuhe dünn»), mit Rückgängig',
    'Packing page › Plan › «Most often forgotten».': 'Packseite › Planen › «Meist vergessen».',
    'Open a trip of the same type as one whose debrief says what was missing in a sentence (for example «too cold: warmer gloves»): under the sentence in «Most often forgotten» stand the parts of your wardrobe it names.': 'Öffne eine Tour der Art, deren Rückblick in einem Satz sagt, was fehlte (zum Beispiel «Bizeli zu kalt: wärmere Handschuhe»): Unter dem Satz in «Meist vergessen» stehen die Teile deines Materials, die er nennt.',
    'Tap one of them: it is on the list (or replaces the thinner pair); «Undo» brings the old list back.': 'Tippe eines an: Es steht auf der Liste (oder ersetzt das dünnere Paar); «Rückgängig» holt die alte Liste zurück.',
  },
};
