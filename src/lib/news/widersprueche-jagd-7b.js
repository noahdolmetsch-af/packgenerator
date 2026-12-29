// «Widersprüche-Jagd» Runde 7, Teil 2 (Noah 29.12.2026): Wetter, Karten-Seiten, Ich
export default {
  title: 'Links open the right part',
  lead: 'An address of a page you are already on now opens the part it names, and the Fitbit page names the right period of «your normal».',
  points: [
    {
      text: 'On the weather page a link to «Radar and cameras» or «Plan» opens that part, also when the weather page is already open',
      go: { href: '#/wetter?tab=radar' },
    },
    {
      text: 'On New ground a link to a collection (passes, lakes, towers) opens it, also when New ground is already open',
      go: { href: '#/neuland?c=lakes' },
    },
    {
      text: 'The Fitbit page says «your normal (12 months)», as everywhere else; it said 30 days',
      go: { href: '#/me/fitbit' },
    },
  ],
  test: [
    'Open the weather page, then tap the first point of this news: the part «Radar and cameras» opens, although the weather page was already open.',
    'Open Ich › Fitbit: under «Welche Werte» the line for resting pulse says «neben deinem Normal (12 Monate)».',
  ],
  since: [],
  de: {
    'Links open the right part': 'Links öffnen den richtigen Teil',
    'An address of a page you are already on now opens the part it names, and the Fitbit page names the right period of «your normal».': 'Eine Adresse der Seite, auf der du schon bist, öffnet jetzt den Teil, den sie nennt, und die Fitbit-Seite nennt den richtigen Zeitraum von «dein Normal».',
    'On the weather page a link to «Radar and cameras» or «Plan» opens that part, also when the weather page is already open': 'Auf der Wetterseite öffnet ein Link zu «Radar und Kameras» oder «Planen» diesen Teil, auch wenn die Wetterseite schon offen ist',
    'On New ground a link to a collection (passes, lakes, towers) opens it, also when New ground is already open': 'Auf Neuland öffnet ein Link zu einer Sammlung (Pässe, Seen, Türme) diese Sammlung, auch wenn Neuland schon offen ist',
    'The Fitbit page says «your normal (12 months)», as everywhere else; it said 30 days': 'Die Fitbit-Seite sagt «dein Normal (12 Monate)», wie überall sonst; vorher stand dort 30 Tage',
    'Open the weather page, then tap the first point of this news: the part «Radar and cameras» opens, although the weather page was already open.': 'Öffne die Wetterseite und tippe dann auf den ersten Punkt dieser Neuigkeit: Der Teil «Radar und Kameras» öffnet sich, obwohl die Wetterseite schon offen war.',
    'Open Ich › Fitbit: under «Welche Werte» the line for resting pulse says «neben deinem Normal (12 Monate)».': 'Öffne Ich › Fitbit: Unter «Welche Werte» steht bei Ruhepuls «neben deinem Normal (12 Monate)».',
  },
};
