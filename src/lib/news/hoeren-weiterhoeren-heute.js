// «Weiterhören» auf Heute (Noah 31.12.2026 «a», Thread «Hören-Bereich mit impeccable testen»)
export default {
  title: 'Keep listening, right on Today',
  lead: 'An episode or chapter you began is waiting on Today, with the minutes left and one tap to go on.',
  points: [
    { text: 'At the top of Today a quiet line «Keep listening» shows the episode or chapter you began, with the time left and a round play button that goes on where you stopped', go: { href: '#/' } },
    { text: 'Without internet the app stays on its page when a small part is missing, instead of loading fresh and showing the browser\'s «no internet» page', go: { href: '#/me', where: 'Me › Help › Version, the row «Version … on this device».' } },
  ],
  small: [{ box: 'new', text: 'On the line «Keep listening», «Not today any more» hides it for the rest of the day' }],
  ohneBild: 'The line only shows once something is begun in the player, so the fictional data set of the picture tool has no spot for it.',
  test: [
    'Start an episode in Listen, stop it halfway and open Today: the line «Keep listening» stands there with the minutes left.',
    'Tap the round button: it goes on at the place you stopped. Tap «Not today any more»: the line is gone for today.',
  ],
  since: [],
  de: {
    'Without internet the app stays on its page when a small part is missing, instead of loading fresh and showing the browser\'s «no internet» page': 'Ohne Internet bleibt die App auf ihrer Seite, wenn ein kleiner Teil fehlt, statt sich frisch zu laden und die «Kein Internet»-Seite des Browsers zu zeigen',
    'Me › Help › Version, the row «Version … on this device».': 'Ich › Hilfe › Version, die Zeile «Version … auf diesem Gerät».',
    'Keep listening, right on Today': 'Weiterhören, gleich auf Heute',
    'An episode or chapter you began is waiting on Today, with the minutes left and one tap to go on.': 'Eine Folge oder ein Kapitel, das du angefangen hast, wartet auf Heute, mit den Minuten, die noch fehlen, und einem Tipp zum Weiterhören.',
    'At the top of Today a quiet line «Keep listening» shows the episode or chapter you began, with the time left and a round play button that goes on where you stopped': 'Oben auf Heute zeigt eine ruhige Zeile «Weiterhören» die angefangene Folge oder das Kapitel, mit der Restzeit und einem runden Knopf, der dort weitermacht, wo du aufgehört hast',
    'On the line «Keep listening», «Not today any more» hides it for the rest of the day': 'Bei der Zeile «Weiterhören» blendet «Heute nicht mehr» sie für den Rest des Tages aus',
    'Start an episode in Listen, stop it halfway and open Today: the line «Keep listening» stands there with the minutes left.': 'Starte in Hören eine Folge, halte sie in der Mitte an und öffne Heute: Die Zeile «Weiterhören» steht da, mit den Minuten, die noch fehlen.',
    'Tap the round button: it goes on at the place you stopped. Tap «Not today any more»: the line is gone for today.': 'Tippe auf den runden Knopf: Es geht dort weiter, wo du aufgehört hast. Tippe auf «Heute nicht mehr»: Die Zeile ist für heute weg.',
  },
};
