// «Tür: Was die App über dich weiss» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 3 der Analysen-Liste)
export default {
  title: 'What the app has learned about you, up front',
  lead: 'On Auswerten › Status a new card under the answer of the day shows what the app has learned about you, and what is new this week.',
  points: [
    { text: 'Auswerten › Status: the card «What the app knows about you» shows up to five lines and the way to all of them', go: { href: '#/auswerten', where: 'Auswerten › Status: right under the answer of the day, once the app has learned a first line.' } },
    { text: 'A line that was not there a week ago says «New this week»; the page «What the app knows» marks it the same way', go: { href: '#/me/weiss', where: 'Me › What the app knows: next to a line that is new.' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Status: under the answer of the day stands the card «What the app knows about you» with up to five lines.',
    'Tap «See all … lines and answer»: the page «What the app knows» opens; «Does not fit» takes a line out of the card too.',
  ],
  since: [],
  de: {
    'What the app has learned about you, up front': 'Was die App über dich gelernt hat, gleich vorn',
    'On Auswerten › Status a new card under the answer of the day shows what the app has learned about you, and what is new this week.': 'Auf Auswerten › Stand zeigt eine neue Karte unter der Antwort des Tages, was die App über dich gelernt hat und was diese Woche neu ist.',
    'Auswerten › Status: the card «What the app knows about you» shows up to five lines and the way to all of them': 'Auswerten › Stand: Die Karte «Was die App über dich weiss» zeigt bis zu fünf Zeilen und den Weg zu allen',
    'Auswerten › Status: right under the answer of the day, once the app has learned a first line.': 'Auswerten › Stand: gleich unter der Antwort des Tages, sobald die App eine erste Zeile gelernt hat.',
    'A line that was not there a week ago says «New this week»; the page «What the app knows» marks it the same way': 'Eine Zeile, die vor einer Woche noch nicht da war, trägt «Neu diese Woche»; die Seite «Was die App weiss» markiert sie genauso',
    'Me › What the app knows: next to a line that is new.': 'Ich › Was die App weiss: neben einer Zeile, die neu ist.',
    'Open Auswerten › Status: under the answer of the day stands the card «What the app knows about you» with up to five lines.': 'Öffne Auswerten › Stand: Unter der Antwort des Tages steht die Karte «Was die App über dich weiss» mit bis zu fünf Zeilen.',
    'Tap «See all … lines and answer»: the page «What the app knows» opens; «Does not fit» takes a line out of the card too.': 'Tippe «Alle … Zeilen ansehen und beantworten»: Die Seite «Was die App weiss» öffnet sich; «Stimmt nicht» nimmt eine Zeile auch aus der Karte.',
  },
};
