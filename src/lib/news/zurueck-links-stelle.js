// «Der Link «Zurück» in der App bringt dich an dieselbe Stelle» (Noah 06.12.2026: «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst»; Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)
export default {
  title: 'Back links and places keep your place',
  lead: 'The links «‹ Back to …» and the steps of the path line above a title now bring you to the place you left on that page, not to the top. The places in the bar (Today, Week, Trips …) come back where you left them; a second tap on the open place goes to the top.',
  points: [{ text: 'On a long page scroll down, open a page below it, tap «‹ Back to …» in the path line: the page stands where you were', go: null }],
  test: ['On Ich scroll down to the middle, open «Was ist neu», then tap the first word of the path line above the title: Ich stands where you were.', 'Open the same page through a link in the menu: it still starts at the top.'],
  de: {
    'Back links and places keep your place': 'Zurück-Links behalten deine Stelle',
    'The links «‹ Back to …» and the steps of the path line above a title now bring you to the place you left on that page, not to the top. The places in the bar (Today, Week, Trips …) come back where you left them; a second tap on the open place goes to the top.': 'Die Links «‹ Zurück zu …» und die Schritte der Pfadzeile über dem Titel bringen dich jetzt an die Stelle, die du auf der Seite verlassen hast, nicht nach oben. Die Orte der Leiste (Heute, Woche, Touren …) kommen dort zurück, wo du sie verlassen hast; ein zweiter Tipp auf den offenen Ort bringt nach oben.',
    'On a long page scroll down, open a page below it, tap «‹ Back to …» in the path line: the page stands where you were': 'Auf einer langen Seite nach unten scrollen, eine Seite darunter öffnen, in der Pfadzeile «‹ Zurück zu …» antippen: die Seite steht wieder dort, wo du warst',
    'On Ich scroll down to the middle, open «Was ist neu», then tap the first word of the path line above the title: Ich stands where you were.': 'Scrolle auf Ich bis zur Mitte, öffne «Was ist neu» und tippe dann das erste Wort der Pfadzeile über dem Titel an: Ich steht wieder dort, wo du warst.',
    'Open the same page through a link in the menu: it still starts at the top.': 'Öffne dieselbe Seite über einen Link im Menü: sie beginnt weiterhin oben.',
  },
};
