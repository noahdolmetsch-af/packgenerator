// «Lawinenstufe lädt wieder» (Reparatur 31.12.2026, Thread «Hinweise und Warnungen wieder laden»)
export default {
  title: 'The avalanche level shows again',
  lead: 'Under «Alerts and news» the avalanche bulletin said «The level could not be read». The bulletin had grown too big for the server. Now the level shows.',
  points: [
    { text: 'The avalanche danger level of the day shows again under «Alerts and news»', go: { href: '#/me/hinweise', where: 'Me › Alerts and news, under «Avalanche bulletin (SLF)» (November to May).' } },
  ],
  test: [
    'In winter open Me › Alerts and news and tap «Refresh»: under «Avalanche bulletin (SLF)» it says «Danger up to level … in Switzerland today» instead of «The level could not be read».',
    'Tap «Open the bulletin»: the SLF page opens with the same danger level.',
  ],
  since: [],
  de: {
    'The avalanche level shows again': 'Die Lawinenstufe zeigt sich wieder',
    'Under «Alerts and news» the avalanche bulletin said «The level could not be read». The bulletin had grown too big for the server. Now the level shows.': 'Bei «Hinweise und News» stand beim Lawinenbulletin «Die Stufe liess sich nicht lesen». Das Bulletin war für den Server zu gross geworden. Jetzt erscheint die Stufe.',
    'The avalanche danger level of the day shows again under «Alerts and news»': 'Die Lawinenstufe des Tages zeigt sich wieder unter «Hinweise und News»',
    'Me › Alerts and news, under «Avalanche bulletin (SLF)» (November to May).': 'Ich › Hinweise und News, unter «Lawinenbulletin (SLF)» (November bis Mai).',
    'In winter open Me › Alerts and news and tap «Refresh»: under «Avalanche bulletin (SLF)» it says «Danger up to level … in Switzerland today» instead of «The level could not be read».': 'Öffne im Winter Ich › Hinweise und News und tippe «Aktualisieren»: Unter «Lawinenbulletin (SLF)» steht «Heute Gefahr bis Stufe … in der Schweiz» statt «Die Stufe liess sich nicht lesen».',
    'Tap «Open the bulletin»: the SLF page opens with the same danger level.': 'Tippe «Bulletin öffnen»: Die Seite des SLF öffnet sich mit derselben Gefahrenstufe.',
  },
};
