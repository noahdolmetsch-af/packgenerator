// «Wochenblick: ganze Wochen» (Datenprüfung mit Noahs Backup 09.12.2026): «KW 48 1.7 h» war nur Montag bis Mittwoch
export default {
  title: 'Week view: whole weeks in the course',
  lead: 'The bars of the earlier weeks now show the whole week, not only the days up to today.',
  points: [{ text: 'Open a course, e.g. Hours: earlier weeks count Monday to Sunday, the running week says «so far»', go: { href: '#/flow/review/tile?k=hours', steps: [{ sel: '[data-wd-cap]' }] } }],
  small: [
    { box: 'fixed', text: 'The average in the sentence still compares the same days, so a running week is never measured against whole weeks', go: null },
    { box: 'fixed', text: 'Hours also count the ticked sessions of your training plan, like Training › Week', go: null },
  ],
  test: ['Open Auswerten › Wochenblick and tap the hours: under the sentence it says «up to today, the weeks before as whole weeks».', 'Compare an earlier week with Auswerten › Woche of that week: the hours are the same.'],
  since: [],
  de: {
    'Week view: whole weeks in the course': 'Wochenblick: ganze Wochen im Verlauf',
    'The bars of the earlier weeks now show the whole week, not only the days up to today.': 'Die Balken der früheren Wochen zeigen jetzt die ganze Woche, nicht nur die Tage bis heute.',
    'Open a course, e.g. Hours: earlier weeks count Monday to Sunday, the running week says «so far»': 'Öffne einen Verlauf, zum Beispiel Stunden: frühere Wochen zählen Montag bis Sonntag, die laufende Woche sagt «bis jetzt»',
    'The average in the sentence still compares the same days, so a running week is never measured against whole weeks': 'Das Mittel im Satz vergleicht weiter die gleichen Tage, damit eine laufende Woche nie an ganzen Wochen gemessen wird',
    'Hours also count the ticked sessions of your training plan, like Training › Week': 'Die Stunden zählen auch die abgehakten Einheiten deines Trainingsplans, wie Training › Woche',
    'Open Auswerten › Wochenblick and tap the hours: under the sentence it says «up to today, the weeks before as whole weeks».': 'Öffne Auswerten › Wochenblick und tippe auf die Stunden: unter dem Satz steht «bis heute, die Wochen davor als ganze Wochen».',
    'Compare an earlier week with Auswerten › Woche of that week: the hours are the same.': 'Vergleiche eine frühere Woche mit Auswerten › Woche dieser Woche: die Stunden sind gleich.',
  },
};
