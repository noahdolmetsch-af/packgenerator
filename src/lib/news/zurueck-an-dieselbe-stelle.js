// «Zurück an dieselbe Stelle» (Noah 06.12.2026 «1b 2a 3a»: «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war»; Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)
export default {
  title: 'Back lands at the same place',
  lead: 'Going back, a link up or a tap on a place in the bar brings you to the place you left; opened parts are still open, and the link you opened last glows for a moment.',
  points: [
    { text: 'The links «‹ Back to …», the path line and the places in the bar (Today, Week, Trips …) bring you to the place you left, not to the top; a second tap on the open place goes to the top', go: { href: '#/me' } },
    { text: 'A part you opened (for example «More» on Ich) is still open after «Back»', go: { href: '#/me' } },
    { text: 'After «Back» the link you opened last glows for a moment', go: { href: '#/me' } },
  ],
  test: [
    'On Ich scroll down to the middle, open «Was ist neu», then tap the first word of the path line above the title: Ich stands where you were.',
    'On Ich open «Mehr», tap «Was mir gut tut», then go back: «Mehr» is still open and the link «Was mir gut tut» glows for a moment.',
    'Open the same page through a link in the menu: it starts at the top.',
  ],
  de: {
    'Back lands at the same place': 'Zurück landet an derselben Stelle',
    'Going back, a link up or a tap on a place in the bar brings you to the place you left; opened parts are still open, and the link you opened last glows for a moment.': 'Zurück, ein Link nach oben oder ein Tipp auf einen Ort in der Leiste bringt dich an die Stelle, die du verlassen hast; aufgeklappte Teile sind noch offen, und der Link, den du zuletzt geöffnet hast, leuchtet kurz auf.',
    'The links «‹ Back to …», the path line and the places in the bar (Today, Week, Trips …) bring you to the place you left, not to the top; a second tap on the open place goes to the top': 'Die Links «‹ Zurück zu …», die Pfadzeile und die Orte in der Leiste (Heute, Woche, Touren …) bringen dich an die Stelle, die du verlassen hast, nicht nach oben; ein zweiter Tipp auf den offenen Ort geht nach oben',
    'A part you opened (for example «More» on Ich) is still open after «Back»': 'Ein Teil, den du aufgeklappt hast (zum Beispiel «Mehr» auf Ich), ist nach «Zurück» noch offen',
    'After «Back» the link you opened last glows for a moment': 'Nach «Zurück» leuchtet der Link, den du zuletzt geöffnet hast, kurz auf',
    'On Ich scroll down to the middle, open «Was ist neu», then tap the first word of the path line above the title: Ich stands where you were.': 'Scrolle auf Ich bis zur Mitte, öffne «Was ist neu» und tippe dann das erste Wort der Pfadzeile über dem Titel an: Ich steht wieder dort, wo du warst.',
    'On Ich open «Mehr», tap «Was mir gut tut», then go back: «Mehr» is still open and the link «Was mir gut tut» glows for a moment.': 'Öffne auf Ich «Mehr», tippe «Was mir gut tut» an und gehe dann zurück: «Mehr» ist noch offen, und der Link «Was mir gut tut» leuchtet kurz auf.',
    'Open the same page through a link in the menu: it starts at the top.': 'Öffne dieselbe Seite über einen Link im Menü: sie beginnt oben.',
  },
};
