// «Hören» (Noah 05.12.2026 «1a und b später 2a 3a», «1b 3a 4a 5b», «andere Vorschläge laden», «Heute auch»): podcast episodes for the topics of the app
export default {
  title: 'Listen: podcast episodes for your topics',
  lead: 'A new place Me › Listen shows fresh podcast episodes for the topics of your app. A tap opens one in your podcast app.',
  points: [
    { text: 'Me › Listen: episodes for Bikepacking, Training, Recovery, Meditation, Ski touring, Tennis, Cooking and outdoors, found by search words you can change', go: { href: '#/hoeren', where: 'Me › Listen. It needs a connection; the last answer stays when you are offline.' } },
    { text: '«Other suggestions» under a topic shows more; «Topics and shows» adds other topics and suggests shows', go: { href: '#/hoeren', where: 'Me › Listen, under a topic and in the window «Topics and shows».' } },
    { text: 'On Today one calm line «Listen today» fits your recovery, your next trip and the evening; switch it off in «Topics and shows»', go: { href: '#/', where: 'Today, below the greeting, once Listen has loaded episodes.' } },
  ],
  small: [{ box: 'new', text: 'Save an episode for later, mark it as heard or hide it; every step can be undone' }],
  test: [
    'Open Me › Listen: the topics show a few episodes each; tap «Listen» at one: it opens in your podcast app.',
    'Under a topic tap «Other suggestions»: other episodes of the topic appear.',
    'Tap «Topics and shows»: change the search words or the language of a topic, and see the episodes change.',
    'On Today look for the line «Listen today»; «Other» shows the next suggestion, «Not today» hides it for the day.',
  ],
  since: ['f.hoeren'],
  de: {
    'Listen: podcast episodes for your topics': 'Hören: Podcast-Folgen zu deinen Themen',
    'A new place Me › Listen shows fresh podcast episodes for the topics of your app. A tap opens one in your podcast app.': 'Ein neuer Ort Ich › Hören zeigt frische Podcast-Folgen zu den Themen deiner App. Ein Tipp öffnet eine in deiner Podcast-App.',
    'Me › Listen: episodes for Bikepacking, Training, Recovery, Meditation, Ski touring, Tennis, Cooking and outdoors, found by search words you can change': 'Ich › Hören: Folgen zu Bikepacking, Training, Erholung, Meditation, Skitouren, Tennis, Kochen und draussen, gefunden mit Suchwörtern, die du ändern kannst',
    'Me › Listen. It needs a connection; the last answer stays when you are offline.': 'Ich › Hören. Es braucht eine Verbindung; ohne bleibt die letzte Antwort stehen.',
    '«Other suggestions» under a topic shows more; «Topics and shows» adds other topics and suggests shows': '«Andere Vorschläge» unter einem Thema zeigt mehr; «Themen und Sendungen» legt andere Themen an und schlägt Sendungen vor',
    'Me › Listen, under a topic and in the window «Topics and shows».': 'Ich › Hören, unter einem Thema und im Fenster «Themen und Sendungen».',
    'On Today one calm line «Listen today» fits your recovery, your next trip and the evening; switch it off in «Topics and shows»': 'Auf Heute passt eine ruhige Zeile «Heute hören» zu Erholung, nächster Tour und Abend; in «Themen und Sendungen» schaltest du sie aus',
    'Today, below the greeting, once Listen has loaded episodes.': 'Heute, unter dem Gruss, sobald Hören Folgen geladen hat.',
    'Save an episode for later, mark it as heard or hide it; every step can be undone': 'Eine Folge für später merken, als gehört markieren oder ausblenden; jeder Schritt lässt sich rückgängig machen',
    'Open Me › Listen: the topics show a few episodes each; tap «Listen» at one: it opens in your podcast app.': 'Öffne Ich › Hören: Die Themen zeigen je ein paar Folgen; tippe bei einer auf «Anhören»: Sie öffnet sich in deiner Podcast-App.',
    'Under a topic tap «Other suggestions»: other episodes of the topic appear.': 'Tippe unter einem Thema auf «Andere Vorschläge»: Andere Folgen des Themas erscheinen.',
    'Tap «Topics and shows»: change the search words or the language of a topic, and see the episodes change.': 'Tippe auf «Themen und Sendungen»: Ändere die Suchwörter oder die Sprache eines Themas und sieh, wie sich die Folgen ändern.',
    'On Today look for the line «Listen today»; «Other» shows the next suggestion, «Not today» hides it for the day.': 'Suche auf Heute die Zeile «Heute hören»; «Andere» zeigt den nächsten Vorschlag, «Heute nicht» blendet sie für den Tag aus.',
  },
};
