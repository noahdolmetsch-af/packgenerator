// «Trainingswoche jede Woche leicht anpassen» (Noah «1-5a» 13.12.2026), Teil 2b: Meine Ziele diese Woche
export default {
  title: 'My goals this week: one more or less, only for this week',
  lead: '«Plan the week» now has a card with your weekly units (tennis, yoga, gym, bike …) and a «−» and «+» for each. A change counts for this week only.',
  points: [
    { text: 'Open «My goals this week» and tap «+» at a unit: this week gets one more of it (the plan of the week follows). Your standard goals stay as they are', go: { href: '#/week/plan', where: 'Plan the week, card «My goals this week».' } },
    { text: 'With «Always like this» the same taps change your standard goal for every week instead. A unit that differs from your standard says so under its name', go: { href: '#/week/plan', where: 'Plan the week, card «My goals this week».' } },
  ],
  small: [],
  test: [
    'Open Plan the week and open the card «My goals this week».',
    'Tap «+» at Tennis: the number goes up, «Standard: n» appears under the name, and the week has one more tennis unit.',
    'Tap «Always like this», then «−» at Yoga: the standard goal for yoga goes down (see Training › Plan adjust). Back on «Only this week» the next taps change only this week.',
  ],
  since: [],
  de: {
    'My goals this week: one more or less, only for this week': 'Meine Ziele diese Woche: eine mehr oder weniger, nur für diese Woche',
    '«Plan the week» now has a card with your weekly units (tennis, yoga, gym, bike …) and a «−» and «+» for each. A change counts for this week only.': '«Woche planen» hat jetzt eine Karte mit deinen Wocheneinheiten (Tennis, Yoga, Gym, Velo …) und «−» und «+» für jede. Eine Änderung gilt nur für diese Woche.',
    'Open «My goals this week» and tap «+» at a unit: this week gets one more of it (the plan of the week follows). Your standard goals stay as they are': 'Öffne «Meine Ziele diese Woche» und tippe bei einer Einheit auf «+»: Diese Woche bekommt eine mehr davon (der Plan der Woche folgt). Deine Standardziele bleiben, wie sie sind.',
    'Plan the week, card «My goals this week».': 'Woche planen, Karte «Meine Ziele diese Woche».',
    'With «Always like this» the same taps change your standard goal for every week instead. A unit that differs from your standard says so under its name': 'Mit «Immer so» ändern dieselben Tipps stattdessen dein Standardziel für jede Woche. Eine Einheit, die von deinem Standard abweicht, sagt es unter ihrem Namen.',
    'Open Plan the week and open the card «My goals this week».': 'Öffne Woche planen und klappe die Karte «Meine Ziele diese Woche» auf.',
    'Tap «+» at Tennis: the number goes up, «Standard: n» appears under the name, and the week has one more tennis unit.': 'Tippe bei Tennis auf «+»: Die Zahl steigt, «Standard: n» erscheint unter dem Namen, und die Woche hat eine Tennis-Einheit mehr.',
    'Tap «Always like this», then «−» at Yoga: the standard goal for yoga goes down (see Training › Plan adjust). Back on «Only this week» the next taps change only this week.': 'Tippe «Immer so», dann «−» bei Yoga: Das Standardziel für Yoga sinkt (siehe Training › Plan anpassen). Zurück auf «Nur diese Woche» ändern die nächsten Tipps nur diese Woche.',
  },
};
