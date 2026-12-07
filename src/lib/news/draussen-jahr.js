// «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026, Thread «Die 5 stärksten Funktionen ausbauen»): der Rückblick auf die Challenge am 31.12.
export default {
  title: 'Your outdoor year',
  lead: 'On the last day of the challenge Outdoors you get a look back: days, time outdoors, the longest run and a suggestion for the next goal.',
  points: [
    { text: 'On the last day and after, the card Outdoors has the button «Your outdoor year»: days reached, hours outdoors, the longest run in a row and the rainy days you went out anyway', go: { href: '#/', steps: [{ sel: '[data-outdoor-card]' }], where: 'Today, the card Outdoors, under the days.' } },
    { text: 'The look back is a picture you can save or share, made on your phone', go: { href: '#/', steps: [{ sel: '[data-outdoor-card]' }], where: 'Today, the card Outdoors, under the days.' } },
    { text: 'From your own numbers the window suggests a goal for the next 30 days; you decide, and everything stays changeable', go: { href: '#/', steps: [{ sel: '[data-outdoor-card]' }], where: 'Today, the card Outdoors, under the days.' } },
  ],
  small: [{ box: 'new', text: 'After «Close» the look back stays on Challenges under «Over»' }],
  test: [
    'On the last day of the challenge (31 December) open Today: the card Outdoors has the button «Your outdoor year».',
    'Open it: days reached, time outdoors, the longest run and, if it rained, the rainy days you went out anyway; below, the suggestion for the next goal.',
    'Tap «Save picture» or «Share»: the picture has the same numbers.',
    'Tap «Start with … min»: the start window opens with the goal and the 30 days filled in; change what you like.',
  ],
  since: [],
  de: {
    'Your outdoor year': 'Dein Draussen-Jahr',
    'On the last day of the challenge Outdoors you get a look back: days, time outdoors, the longest run and a suggestion for the next goal.': 'Am letzten Tag der Challenge Draussen gibt es einen Rückblick: Tage, Zeit draussen, die längste Serie und ein Vorschlag fürs nächste Ziel.',
    'On the last day and after, the card Outdoors has the button «Your outdoor year»: days reached, hours outdoors, the longest run in a row and the rainy days you went out anyway': 'Am letzten Tag und danach hat die Karte Draussen den Knopf «Dein Draussen-Jahr»: Tage geschafft, Stunden draussen, die längste Serie und die Regentage, an denen du trotzdem draussen warst',
    'Today, the card Outdoors, under the days.': 'Heute, die Karte Draussen, unter den Tagen.',
    'The look back is a picture you can save or share, made on your phone': 'Der Rückblick ist ein Bild zum Speichern oder Teilen, auf deinem Handy gemacht',
    'From your own numbers the window suggests a goal for the next 30 days; you decide, and everything stays changeable': 'Aus deinen eigenen Zahlen schlägt das Fenster ein Ziel für die nächsten 30 Tage vor; du entscheidest, und alles bleibt änderbar',
    'After «Close» the look back stays on Challenges under «Over»': 'Nach «Schliessen» bleibt der Rückblick auf Challenges unter «Vorbei»',
    'On the last day of the challenge (31 December) open Today: the card Outdoors has the button «Your outdoor year».': 'Öffne am letzten Tag der Challenge (31. Dezember) Heute: Die Karte Draussen hat den Knopf «Dein Draussen-Jahr».',
    'Open it: days reached, time outdoors, the longest run and, if it rained, the rainy days you went out anyway; below, the suggestion for the next goal.': 'Öffne ihn: Tage geschafft, Zeit draussen, die längste Serie und, wenn es geregnet hat, die Regentage, an denen du trotzdem draussen warst; darunter der Vorschlag fürs nächste Ziel.',
    'Tap «Save picture» or «Share»: the picture has the same numbers.': 'Tippe «Bild speichern» oder «Teilen»: Das Bild hat dieselben Zahlen.',
    'Tap «Start with … min»: the start window opens with the goal and the 30 days filled in; change what you like.': 'Tippe «Mit … Min starten»: Das Startfenster öffnet sich mit dem Ziel und den 30 Tagen ausgefüllt; ändere, was du willst.',
  },
};
