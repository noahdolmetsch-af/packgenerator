// «Laufende Tour nur im Banner» (Noah «3a» 12.12.2026): Touren-Seite ohne Doppelung, zwei Knöpfe mit Symbol
export default {
  title: 'Trips: the running trip only in the band',
  lead: 'A trip that is on the way stands only in the band on top; «New trip» and «Upload ride» are buttons.',
  points: [
    { text: 'A running trip is no longer shown twice, in the band and in «Planned»', go: { href: '#/trips', where: 'Trips, while a trip is on the way.' } },
    { text: '«New trip» and «Upload ride» are two buttons with a symbol under «Planned»', go: { href: '#/trips', where: 'Trips, head of «Planned».' } },
  ],
  small: [{ box: 'new', text: '«Upload ride» has its button in the head of «Planned» on a computer too' }],
  test: [
    'Open Trips while a trip is on the way: it stands in the band on top, not again under «Planned».',
    'Under «Planned» there are two buttons: «New trip» with a plus and «Upload ride» with a symbol.',
  ],
  since: [],
  de: {
    'Trips: the running trip only in the band': 'Touren: die laufende Tour nur im Banner',
    'A trip that is on the way stands only in the band on top; «New trip» and «Upload ride» are buttons.': 'Eine Tour, die unterwegs ist, steht nur im Banner oben; «Neue Tour» und «Fahrt hochladen» sind Knöpfe.',
    'A running trip is no longer shown twice, in the band and in «Planned»': 'Eine laufende Tour steht nicht mehr doppelt, im Banner und in «Geplant»',
    'Trips, while a trip is on the way.': 'Touren, solange eine Tour unterwegs ist.',
    '«New trip» and «Upload ride» are two buttons with a symbol under «Planned»': '«Neue Tour» und «Fahrt hochladen» sind zwei Knöpfe mit Symbol unter «Geplant»',
    'Trips, head of «Planned».': 'Touren, Kopf von «Geplant».',
    '«Upload ride» has its button in the head of «Planned» on a computer too': '«Fahrt hochladen» hat auch am Computer seinen Knopf im Kopf von «Geplant»',
    'Open Trips while a trip is on the way: it stands in the band on top, not again under «Planned».': 'Öffne Touren, während eine Tour unterwegs ist: Sie steht im Banner oben, nicht nochmals unter «Geplant».',
    'Under «Planned» there are two buttons: «New trip» with a plus and «Upload ride» with a symbol.': 'Unter «Geplant» stehen zwei Knöpfe: «Neue Tour» mit Plus und «Fahrt hochladen» mit Symbol.',
  },
};
