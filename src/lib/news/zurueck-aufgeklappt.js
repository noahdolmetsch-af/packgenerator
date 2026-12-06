// «Zurück bringt aufgeklappte Teile zurück» (Noah 06.12.2026 «1b 2a 3a», Punkt 2; Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)
export default {
  title: 'Back brings opened parts back',
  lead: 'A part you opened on a page (for example «More» on Ich) is still open when you come back to the page with «Back».',
  points: [{ text: 'Open a part, go to another page, tap «Back»: the part is open as you left it', go: null }],
  test: ['On Ich open «Mehr», open «Was ist neu», then go back: «Mehr» is still open.', 'Open Ich again through a link in the menu: «Mehr» is closed.'],
  de: {
    'Back brings opened parts back': 'Zurück bringt aufgeklappte Teile zurück',
    'A part you opened on a page (for example «More» on Ich) is still open when you come back to the page with «Back».': 'Ein Teil, den du auf einer Seite aufgeklappt hast (zum Beispiel «Mehr» auf Ich), ist noch offen, wenn du mit «Zurück» auf die Seite kommst.',
    'Open a part, go to another page, tap «Back»: the part is open as you left it': 'Einen Teil aufklappen, auf eine andere Seite gehen, «Zurück» tippen: der Teil ist so offen, wie du ihn verlassen hast',
    'On Ich open «Mehr», open «Was ist neu», then go back: «Mehr» is still open.': 'Öffne auf Ich «Mehr», öffne «Was ist neu» und gehe dann zurück: «Mehr» ist noch offen.',
    'Open Ich again through a link in the menu: «Mehr» is closed.': 'Öffne Ich wieder über einen Link im Menü: «Mehr» ist zu.',
  },
};
