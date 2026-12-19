// «Radio in Hören» (Noah 19.12.2026 «1a … 5a»: Radio live im Player, alles in Hören mit Reitern)
export default {
  title: 'Radio live in Listen',
  lead: 'Listen has tabs now: Podcasts and Radio. Stations play live in the same player, also in the background.',
  points: [
    { text: 'SRF 1, 2, 3, 4 News, Virus, Radio Swiss Pop, Classic and Jazz and Deutschlandfunk, one tap each; the sleep timer works too', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › tab «Radio»: «Stations for you».' } },
    { text: 'Search thousands of other stations in the open directory radio-browser.info', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio: the search field on top.' } },
    { text: 'The star keeps a station under «My stations»; its «…» renames or removes it (with Undo)', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio: the star next to «Listen live».' } },
  ],
  test: [
    'Open Me › Listen, tap the tab «Radio» and «Listen live» at Radio SRF 3: the player shows «Live».',
    'Open another page: the small pill shows the station with «Live» and Pause.',
    'Search «Jazz», tap the star at a station: it stands under «My stations».',
  ],
  since: [],
  de: {
    'Radio live in Listen': 'Radio live in Hören',
    'Listen has tabs now: Podcasts and Radio. Stations play live in the same player, also in the background.': 'Hören hat jetzt Reiter: Podcasts und Radio. Sender laufen live im selben Player, auch im Hintergrund.',
    'SRF 1, 2, 3, 4 News, Virus, Radio Swiss Pop, Classic and Jazz and Deutschlandfunk, one tap each; the sleep timer works too': 'SRF 1, 2, 3, 4 News, Virus, Radio Swiss Pop, Classic und Jazz und Deutschlandfunk, je ein Tipp; der Schlaf-Timer funktioniert auch',
    'Me › Listen › tab «Radio»: «Stations for you».': 'Ich › Hören › Reiter «Radio»: «Sender für dich».',
    'Search thousands of other stations in the open directory radio-browser.info': 'Tausende weitere Sender im offenen Verzeichnis radio-browser.info suchen',
    'Me › Listen › Radio: the search field on top.': 'Ich › Hören › Radio: das Suchfeld oben.',
    'The star keeps a station under «My stations»; its «…» renames or removes it (with Undo)': 'Der Stern behält einen Sender unter «Meine Sender»; sein «…» benennt ihn um oder nimmt ihn heraus (mit Rückgängig)',
    'Me › Listen › Radio: the star next to «Listen live».': 'Ich › Hören › Radio: der Stern neben «Live hören».',
    'Open Me › Listen, tap the tab «Radio» and «Listen live» at Radio SRF 3: the player shows «Live».': 'Öffne Ich › Hören, tippe auf den Reiter «Radio» und bei Radio SRF 3 auf «Live hören»: Der Player zeigt «Live».',
    'Open another page: the small pill shows the station with «Live» and Pause.': 'Öffne eine andere Seite: Die kleine Leiste zeigt den Sender mit «Live» und Pause.',
    'Search «Jazz», tap the star at a station: it stands under «My stations».': 'Suche «Jazz» und tippe bei einem Sender auf den Stern: Er steht unter «Meine Sender».',
  },
};
