// Klicktest «Ganze Tour-Reise», 2.5: Wetter am Wunschtag (Noah «a» 22.12.2026)
export default {
  title: 'The weather of the day you want to ride',
  lead: 'Every tour suggestion shows one line with the weather of one day: the day of your «Weather?» chip, else the coming weekend.',
  points: [
    { text: 'A line like «Sat 26.12.: dry, 3 to 7 °C, light wind» on every suggestion and in its detail', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions, line under the tour details; with the chip «Weather?» it follows your day.' } },
  ],
  small: [],
  test: [
    'Open the tour suggestions with a connection: each tour shows one line with a day, the sky, the temperature and the wind.',
    'Tap «Tomorrow» in the filter «Weather?»: the day in the line changes to tomorrow.',
  ],
  since: [],
  ohneBild: 'The weather comes from the internet and is invented in the pictures; the thread has pictures of the page.',
  de: {
    'The weather of the day you want to ride': 'Das Wetter des Tages, an dem du fahren willst',
    'Every tour suggestion shows one line with the weather of one day: the day of your «Weather?» chip, else the coming weekend.': 'Jeder Tourenvorschlag zeigt eine Zeile mit dem Wetter eines Tages: dem Tag deines Chips «Wetter?», sonst dem nächsten Wochenende.',
    'A line like «Sat 26.12.: dry, 3 to 7 °C, light wind» on every suggestion and in its detail': 'Eine Zeile wie «Sa. 26.12.: trocken, 3 bis 7 °C, Wind schwach» bei jedem Vorschlag und in seinem Detail',
    'Tour suggestions, line under the tour details; with the chip «Weather?» it follows your day.': 'Tourenvorschläge, Zeile unter den Angaben der Tour; mit dem Chip «Wetter?» folgt sie deinem Tag.',
    'Open the tour suggestions with a connection: each tour shows one line with a day, the sky, the temperature and the wind.': 'Öffne die Tourenvorschläge mit Verbindung: Jede Tour zeigt eine Zeile mit Tag, Himmel, Temperatur und Wind.',
    'Tap «Tomorrow» in the filter «Weather?»: the day in the line changes to tomorrow.': 'Tippe im Filter «Wetter?» auf «Morgen»: Der Tag in der Zeile wechselt auf morgen.',
  },
};
