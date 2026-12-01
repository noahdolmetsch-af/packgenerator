// «Sofort sehen, was die Antwort bringt» (Noah 30.11.2026 «1-5a», Datenanalyse Teil C): after a tap on Heute, one quiet line says which link of «What goes together?» waits for days
export default {
  title: 'See at once what your answer brings',
  lead: 'After you answer a question on Heute, one quiet line says which link in «What goes together?» your answers feed and how many days it still needs.',
  points: [
    { text: 'After a tap: «Still 5 days until sleep felt against mood», a tap on the line opens the page with the links', go: { href: '#/', where: 'Heute, the line «Morning question» or «Evening question» under the greeting.' } },
  ],
  small: [{ box: 'new', text: 'The line only shows when a link is waiting; nothing is counted or reminded' }],
  test: [
    'Open Heute and answer the morning question (sleep) with one tap.',
    'Under your answer stands «Still … days until … against …» when a link is still collecting days; a tap opens «What goes together?».',
  ],
  since: [],
  de: {
    'See at once what your answer brings': 'Sofort sehen, was die Antwort bringt',
    'After you answer a question on Heute, one quiet line says which link in «What goes together?» your answers feed and how many days it still needs.': 'Nach einer Antwort auf Heute sagt eine ruhige Zeile, welchen Zusammenhang deine Antworten füttern und wie viele Tage er noch braucht.',
    'After a tap: «Still 5 days until sleep felt against mood», a tap on the line opens the page with the links': 'Nach dem Tipp: «Noch 5 Tage bis Schlafgefühl gegen Stimmung», ein Tipp auf die Zeile öffnet die Seite mit den Zusammenhängen',
    'Heute, the line «Morning question» or «Evening question» under the greeting.': 'Heute, die Zeile «Frage am Morgen» oder «Frage am Abend» unter dem Gruss.',
    'The line only shows when a link is waiting; nothing is counted or reminded': 'Die Zeile steht nur, wenn ein Zusammenhang wartet; nichts wird gezählt oder erinnert',
    'Open Heute and answer the morning question (sleep) with one tap.': 'Öffne Heute und beantworte die Frage am Morgen (Schlaf) mit einem Tipp.',
    'Under your answer stands «Still … days until … against …» when a link is still collecting days; a tap opens «What goes together?».': 'Unter deiner Antwort steht «Noch … Tage bis … gegen …», wenn ein Zusammenhang noch Tage sammelt; ein Tipp öffnet «Was hängt zusammen?».',
  },
};
