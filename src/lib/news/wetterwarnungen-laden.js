// «Wetterwarnungen laden wieder» (Reparatur 31.12.2026, Noahs Bild vom Handy: «Die Quelle antwortet gerade nicht»)
export default {
  title: 'Weather warnings load again',
  lead: 'Alerts and news showed «The source does not answer right now» for the weather warnings. The server now reads the MeteoSwiss feed again.',
  points: [
    { text: 'Weather warnings for your region show again under «Alerts and news»', go: { href: '#/me/hinweise', where: 'Me › Alerts and news, under «For you».' } },
  ],
  test: [
    'Open Me › Alerts and news and tap «Refresh»: «Weather warnings (MeteoSwiss)» no longer says that the source does not answer.',
    'Type a part of a region name, for example «Limmattal» or «Bern»: the warnings of that region show, or «No warning for your region right now».',
  ],
  since: [],
  de: {
    'Weather warnings load again': 'Wetterwarnungen laden wieder',
    'Alerts and news showed «The source does not answer right now» for the weather warnings. The server now reads the MeteoSwiss feed again.': 'Bei Hinweise und News stand bei den Wetterwarnungen «Die Quelle antwortet gerade nicht». Der Server liest den Feed von MeteoSchweiz jetzt wieder.',
    'Weather warnings for your region show again under «Alerts and news»': 'Wetterwarnungen für deine Region zeigen sich wieder unter «Hinweise und News»',
    'Me › Alerts and news, under «For you».': 'Ich › Hinweise und News, unter «Für dich».',
    'Open Me › Alerts and news and tap «Refresh»: «Weather warnings (MeteoSwiss)» no longer says that the source does not answer.': 'Öffne Ich › Hinweise und News und tippe «Aktualisieren»: Bei «Wetterwarnungen (MeteoSchweiz)» steht nicht mehr, dass die Quelle nicht antwortet.',
    'Type a part of a region name, for example «Limmattal» or «Bern»: the warnings of that region show, or «No warning for your region right now».': 'Schreibe einen Teil eines Regionsnamens, zum Beispiel «Limmattal» oder «Bern»: Die Warnungen dieser Region erscheinen, oder «Gerade keine Warnung für deine Region».',
  },
};
