// «Kursblick» am Samstag in der Tageskarte (Noah «5b» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz»): der Satz der Woche auch auf Heute
export default {
  title: 'Saturday: the week in one line on Today',
  lead: 'On a Saturday the day card on Today shows the sentence of the week from Kursblick, one quiet line you can tap.',
  points: [
    {
      text: 'On a Saturday the day card shows «Kursblick · The week to Friday, …» with the sentence of the week; a tap opens Kursblick',
      go: { href: '#/', steps: [{ sel: '[data-kurs-woche-heute]' }], where: 'On Today, in the day card, only on a Saturday' },
    },
    {
      text: 'The line uses only the prices Kursblick already keeps on this device; it shows once Kursblick has loaded prices, and never at night',
      go: { href: '#/kurse', where: 'Open Kursblick once so the prices are on this device' },
    },
  ],
  small: [],
  test: [
    'Open Kursblick once so the prices of the week are on this device.',
    'On a Saturday open Today: in the day card stands «Kursblick · The week to Friday, …» with one sentence.',
    'Tap the line: Kursblick opens with the same sentence at the top.',
  ],
  since: [],
  ohneBild: 'The line shows only on a Saturday and needs prices from the price service, which the picture run cannot reach. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Saturday: the week in one line on Today': 'Samstag: die Woche in einer Zeile auf Heute',
    'On a Saturday the day card on Today shows the sentence of the week from Kursblick, one quiet line you can tap.': 'Am Samstag zeigt die Tageskarte auf Heute den Satz der Woche aus Kursblick, eine ruhige Zeile zum Antippen.',
    'On a Saturday the day card shows «Kursblick · The week to Friday, …» with the sentence of the week; a tap opens Kursblick': 'Am Samstag steht in der Tageskarte «Kursblick · Die Woche bis Freitag, …» mit dem Satz der Woche; ein Tipp öffnet Kursblick',
    'On Today, in the day card, only on a Saturday': 'Auf Heute in der Tageskarte, nur am Samstag',
    'The line uses only the prices Kursblick already keeps on this device; it shows once Kursblick has loaded prices, and never at night': 'Die Zeile nimmt nur die Kurse, die Kursblick schon auf diesem Gerät hat; sie erscheint, sobald Kursblick einmal Kurse geladen hat, und nie in der Nacht',
    'Open Kursblick once so the prices are on this device': 'Öffne Kursblick einmal, damit die Kurse auf dem Gerät sind',
    'Open Kursblick once so the prices of the week are on this device.': 'Öffne Kursblick einmal, damit die Kurse der Woche auf dem Gerät sind.',
    'On a Saturday open Today: in the day card stands «Kursblick · The week to Friday, …» with one sentence.': 'Öffne am Samstag Heute: In der Tageskarte steht «Kursblick · Die Woche bis Freitag, …» mit einem Satz.',
    'Tap the line: Kursblick opens with the same sentence at the top.': 'Tippe auf die Zeile: Kursblick öffnet sich mit demselben Satz ganz oben.',
  },
};
