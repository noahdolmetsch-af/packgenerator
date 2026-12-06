// «Die App lernt selbst» (Noah «1a 2a 3a 4a 5a», «alles als 1 PR» 05.12.2026): fünf Stellen, an denen die App aus deinen Antworten lernt
export default {
  title: 'The app learns from you',
  lead: 'Five places where your answers now change what the app suggests. Nothing happens by itself, and you can always take it back.',
  points: [
    { text: '«Does not fit» now works everywhere, and «Fitted» on «For today» tells the app when its suggestion was right', go: { href: '#/me/weiss', where: 'Shows on «What the app knows about you» and, from the afternoon, under the sentence of «For today» on Today.' } },
    { text: 'A bike suggestion says why («Because: Saturday early, mostly this bike»), and the Draussen reminder offers to move to the time you really go out', go: { href: '#/', where: 'Shows on «To check» for a ride that fits your habit, and on the Draussen card once you have gone out at about the same time on 8 of the last 21 days.' } },
    { text: 'In the debrief you can say how much food and drink you used; «Packing learns» then suggests the amount', go: { href: '#/pack', where: 'Shows in the card «Packing learns» after 3 debriefs with an answer for the same food.' } },
  ],
  small: [{ box: 'new', text: 'Every suggestion can be answered with «Keep» or «No», and the new amounts and times offer «Undo»', go: null }],
  test: [
    'Open Me › What the app knows about you, tap «Does not fit» on a line about what goes with your better days, then open Me › Connections: that line is gone, with a note «hidden» and a link back',
    'On Today in the afternoon tap «Fitted» under the sentence of «For today»: it says «Noted, thanks.» once per day',
    'Open the debrief of a trip with food packed twice or more, open «How much did you use?» and tap «−»; after 3 such trips the card «Packing learns» offers «Pack {n}»',
  ],
  de: {
    'The app learns from you': 'Die App lernt von dir',
    'Five places where your answers now change what the app suggests. Nothing happens by itself, and you can always take it back.': 'Fünf Stellen, an denen deine Antworten jetzt ändern, was die App vorschlägt. Nichts passiert von selbst, und du kannst es immer zurücknehmen.',
    '«Does not fit» now works everywhere, and «Fitted» on «For today» tells the app when its suggestion was right': '«Stimmt nicht» wirkt jetzt überall, und «Hat gepasst» bei «Für heute» sagt der App, wann ihr Vorschlag richtig war',
    'Shows on «What the app knows about you» and, from the afternoon, under the sentence of «For today» on Today.': 'Steht auf «Was die App über dich weiss» und ab dem Nachmittag unter dem Satz von «Für heute» auf Heute.',
    'A bike suggestion says why («Because: Saturday early, mostly this bike»), and the Draussen reminder offers to move to the time you really go out': 'Ein Velo-Vorschlag sagt, warum («Weil: Samstag früh, meist dieses Velo»), und die Draussen-Erinnerung bietet an, auf die Zeit zu wechseln, zu der du wirklich losgehst',
    'Shows on «To check» for a ride that fits your habit, and on the Draussen card once you have gone out at about the same time on 8 of the last 21 days.': 'Steht bei «Zum Prüfen» bei einer Fahrt, die zu deiner Gewohnheit passt, und auf der Draussen-Karte, sobald du an 8 der letzten 21 Tage etwa zur gleichen Zeit losgegangen bist.',
    'In the debrief you can say how much food and drink you used; «Packing learns» then suggests the amount': 'Im Rückblick kannst du sagen, wie viel Essen und Trinken du gebraucht hast; «Packen lernt» schlägt dann die Menge vor',
    'Shows in the card «Packing learns» after 3 debriefs with an answer for the same food.': 'Steht in der Karte «Packen lernt» nach 3 Rückblicken mit einer Antwort zum gleichen Essen.',
    'Every suggestion can be answered with «Keep» or «No», and the new amounts and times offer «Undo»': 'Jeden Vorschlag kannst du mit «Behalten» oder «Nein» beantworten, und neue Mengen und Zeiten bieten «Rückgängig» an',
    'Open Me › What the app knows about you, tap «Does not fit» on a line about what goes with your better days, then open Me › Connections: that line is gone, with a note «hidden» and a link back': 'Öffne Ich › Was die App weiss, tippe bei einer Zeile darüber, was zu deinen besseren Tagen passt, auf «Stimmt nicht», und öffne dann Ich › Zusammenhänge: Die Zeile fehlt dort, mit einem Hinweis «ausgeblendet» und einem Link zurück',
    'On Today in the afternoon tap «Fitted» under the sentence of «For today»: it says «Noted, thanks.» once per day': 'Tippe auf Heute am Nachmittag unter dem Satz von «Für heute» auf «Hat gepasst»: Es steht «Gemerkt, danke.», einmal pro Tag',
    'Open the debrief of a trip with food packed twice or more, open «How much did you use?» and tap «−»; after 3 such trips the card «Packing learns» offers «Pack {n}»': 'Öffne den Rückblick einer Tour mit Essen, das du mindestens zweimal gepackt hast, öffne «Wie viel hast du gebraucht?» und tippe auf «−»; nach 3 solchen Touren bietet die Karte «Packen lernt» «{n} einpacken» an',
  },
};
