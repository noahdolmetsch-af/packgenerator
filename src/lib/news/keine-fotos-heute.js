// «Keine Fotos auf Heute» (Noah 08.12.2026): the photo strip on Today is gone; the photos stay in the album
export default {
  title: 'No photo strip on Today any more',
  lead: 'Today no longer shows a photo on top. Your photos stay in the photo album and in the look back at a tour.',
  points: [{ text: 'Today starts with the greeting; the photo album lives under Me › Photo album', go: { href: '#/me/album', where: 'Me › Photo album.' } }],
  test: ['Open Today: no photo stands on top, the greeting comes first.', 'Open Me › Photo album: your photos are all there, the switch «Show on Today» is gone.'],
  de: {
    'No photo strip on Today any more': 'Kein Fotostreifen mehr auf Heute',
    'Today no longer shows a photo on top. Your photos stay in the photo album and in the look back at a tour.': 'Heute zeigt kein Foto mehr oben. Deine Fotos bleiben im Fotoalbum und im Rückblick einer Tour.',
    'Today starts with the greeting; the photo album lives under Me › Photo album': 'Heute beginnt mit dem Gruss; das Fotoalbum findest du unter Ich › Fotoalbum',
    'Me › Photo album.': 'Ich › Fotoalbum.',
    'Open Today: no photo stands on top, the greeting comes first.': 'Öffne Heute: Oben steht kein Foto, der Gruss kommt zuerst.',
    'Open Me › Photo album: your photos are all there, the switch «Show on Today» is gone.': 'Öffne Ich › Fotoalbum: Deine Fotos sind alle da, der Schalter «Auf Heute zeigen» ist weg.',
  },
};
