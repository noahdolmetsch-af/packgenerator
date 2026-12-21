// «Videos einfacher» (Noah 20.12.2026 «videos mit youtube ist noch zu kompliziert», Antworten «1a 2b 3a 4b 5a»; «ja youtube schlüssel», «3a»).
export default {
  title: 'Videos: simply search, look, keep',
  lead: 'The Videos tab finds videos on YouTube right in the app, with picture and length. No more copying links.',
  points: [
    { text: 'One field searches YouTube here in the app; below, one section per topic, «For you» first, then your topics and bike care; each video as a card with picture and length; a tap plays it on top, with «Full screen»', go: { href: '#/hoeren?tab=videos', where: 'Me › Listen › tab «Videos».' } },
    { text: '☆ keeps a video under «My videos» and in the tab «Favourites»; a YouTube link in the field still works', go: { href: '#/hoeren?tab=videos', where: 'Me › Listen › Videos › ☆ on a card.' } },
    { text: 'At the tour and at the bike care: a closed line «Videos: tips for …» or «Video: how to, chain»; one tap shows three videos that play right there', go: { href: '#/bikes?tab=care', where: 'Bikes › Care › under «Due now».' } },
  ],
  small: [{ box: 'nicer', text: 'Simpler Videos tab: the field searches here, so the buttons «Search on YouTube» are gone; the video podcasts of Apple stand closed at the end' }],
  test: [
    'Me › Listen › Videos: «For you» shows videos with picture and length; scroll down to the other topics, or type «oil the chain» and «Search».',
    'Tap a picture: the video plays on top; «Full screen» makes it big. Tap ☆: it stands under «My videos» and in «Favourites».',
    'Open a planned tour, card «Ready for today?» › «More» › «Videos: tips for …»: three videos, one tap plays it.',
  ],
  since: [],
  de: {
    'Videos: simply search, look, keep': 'Videos: einfach suchen, schauen, behalten',
    'The Videos tab finds videos on YouTube right in the app, with picture and length. No more copying links.': 'Der Reiter Videos findet Videos auf YouTube direkt in der App, mit Bild und Länge. Kein Link-Kopieren mehr.',
    'One field searches YouTube here in the app; below, one section per topic, «For you» first, then your topics and bike care; each video as a card with picture and length; a tap plays it on top, with «Full screen»':
      'Ein Feld sucht bei YouTube, hier in der App; darunter ein Abschnitt pro Thema, «Für dich» zuerst, dann deine Themen und Velopflege; jedes Video als Karte mit Bild und Länge; ein Tipp spielt es oben, mit «Ganzer Bildschirm»',
    'Me › Listen › tab «Videos».': 'Ich › Hören › Reiter «Videos».',
    '☆ keeps a video under «My videos» and in the tab «Favourites»; a YouTube link in the field still works': '☆ behält ein Video unter «Meine Videos» und im Reiter «Favoriten»; ein YouTube-Link im Feld geht weiterhin',
    'Me › Listen › Videos › ☆ on a card.': 'Ich › Hören › Videos › ☆ auf einer Karte.',
    'At the tour and at the bike care: a closed line «Videos: tips for …» or «Video: how to, chain»; one tap shows three videos that play right there':
      'An der Tour und bei der Velopflege: eine zugeklappte Zeile «Videos: Tipps für …» oder «Video: so geht’s, Kette»; ein Tipp zeigt drei Videos, die gleich dort spielen',
    'Bikes › Care › under «Due now».': 'Velos › Pflege › unter «Jetzt fällig».',
    'Simpler Videos tab: the field searches here, so the buttons «Search on YouTube» are gone; the video podcasts of Apple stand closed at the end': 'Einfacherer Reiter Videos: Das Feld sucht hier, darum fallen die Knöpfe «Auf YouTube suchen» weg; die Video-Podcasts von Apple stehen zugeklappt am Ende',
    'Me › Listen › Videos: «For you» shows videos with picture and length; scroll down to the other topics, or type «oil the chain» and «Search».':
      'Ich › Hören › Videos: «Für dich» zeigt Videos mit Bild und Länge; nach unten zu den anderen Themen scrollen oder «Kette ölen» eingeben und «Suchen».',
    'Tap a picture: the video plays on top; «Full screen» makes it big. Tap ☆: it stands under «My videos» and in «Favourites».':
      'Auf ein Bild tippen: Das Video spielt oben; «Ganzer Bildschirm» macht es gross. ☆ tippen: Es steht unter «Meine Videos» und in «Favoriten».',
    'Open a planned tour, card «Ready for today?» › «More» › «Videos: tips for …»: three videos, one tap plays it.':
      'Eine geplante Tour öffnen, Karte «Bereit für heute?» › «Mehr» › «Videos: Tipps für …»: drei Videos, ein Tipp spielt eins.',
  },
};
