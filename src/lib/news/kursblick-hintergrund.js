// «Kursblick» Hintergrund (Noah «2a» 19.12.2026, thread «Kursblick mit vielen neuen Ideen ausbauen», Paket 2): Texte und Links pro Titel, Geschichte auf der langen Linie, deine Titel zuerst
export default {
  title: 'Kursblick: background to every title',
  lead: 'Every title now says what it is, what often moves its price and where to read on; long lines name a few days of market history.',
  points: [
    {
      text: 'Under the price history of a title: what it is, what often moves its price, what your own prices show and links to read on',
      go: { href: '#/kurse/titel/gold', steps: [{ sel: '[data-hintergrund]' }], where: 'In Kursblick, tap a row of the list' },
    },
    {
      text: 'Long lines carry small numbers for days like the franc shock 2015; «What happened then» under the line explains them',
      go: { href: '#/kurse', steps: [{ sel: '[data-zeitraum]' }], where: 'In Kursblick, the line at the end of the page' },
    },
    {
      text: 'The list shows your titles first; the suggestions of the app wait in a closed row, and «Sort and discover titles» opens Markets',
      go: { href: '#/kurse', steps: [{ sel: '[data-liste]' }], where: 'In Kursblick, on «Today»' },
    },
  ],
  test: [
    'Open Kursblick: under your titles stands «Suggestions of the app»; tap it and the other titles show.',
    'Tap a row, for example Nestlé: under the price history stands «Background: Nestlé» with text, links and «In your prices».',
    'At the line at the end of the page choose «20 years»: small numbers stand on the line; open «What happened then».',
  ],
  since: [],
  ohneBild: 'Kursblick needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Kursblick: background to every title': 'Kursblick: Hintergrund zu jedem Titel',
    'Every title now says what it is, what often moves its price and where to read on; long lines name a few days of market history.': 'Jeder Titel sagt jetzt, was er ist, was seinen Preis oft bewegt und wo du mehr liest; lange Linien nennen ein paar Tage der Börsengeschichte.',
    'Under the price history of a title: what it is, what often moves its price, what your own prices show and links to read on': 'Unter dem Kursverlauf eines Titels: was er ist, was seinen Preis oft bewegt, was deine eigenen Kurse zeigen und Links zum Weiterlesen',
    'In Kursblick, tap a row of the list': 'Im Kursblick eine Zeile der Liste antippen',
    'Long lines carry small numbers for days like the franc shock 2015; «What happened then» under the line explains them': 'Lange Linien tragen kleine Nummern für Tage wie den Frankenschock 2015; «Was damals war» unter der Linie erklärt sie',
    'In Kursblick, the line at the end of the page': 'Im Kursblick, die Linie am Ende der Seite',
    'The list shows your titles first; the suggestions of the app wait in a closed row, and «Sort and discover titles» opens Markets': 'Die Liste zeigt zuerst deine Titel; die Vorschläge der App warten zugeklappt, und «Titel ordnen und entdecken» öffnet Märkte',
    'In Kursblick, on «Today»': 'Im Kursblick auf «Tageskurse»',
    'Open Kursblick: under your titles stands «Suggestions of the app»; tap it and the other titles show.': 'Öffne Kursblick: Unter deinen Titeln steht «Vorschläge der App»; ein Tipp zeigt die übrigen Titel.',
    'Tap a row, for example Nestlé: under the price history stands «Background: Nestlé» with text, links and «In your prices».': 'Tippe auf eine Zeile, zum Beispiel Nestlé: Unter dem Kursverlauf steht «Hintergrund: Nestlé» mit Text, Links und «Bei dir zu sehen».',
    'At the line at the end of the page choose «20 years»: small numbers stand on the line; open «What happened then».': 'Wähle bei der Linie am Ende der Seite «20 Jahre»: Kleine Nummern stehen auf der Linie; klappe «Was damals war» auf.',
  },
};
