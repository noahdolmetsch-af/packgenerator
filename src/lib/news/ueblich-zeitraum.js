// «Üblich» nennt seinen Zeitraum, laufende Zeiträume vergleichen die gleichen Tage (Noah «5a», «D1», «D6» 10.12.2026, Datenprüfung mit seinem Backup)
export default {
  title: '«Usual» says what it stands for',
  lead: 'Every «usual» names its weeks, and a running month meets the same days before.',
  points: [
    { text: 'The sentences with «usual» in your week name their window, e.g. «mean of the 4 weeks before, each up to Wednesday»', go: { href: '#/auswerten/woche' } },
    { text: 'A running month or year meets the same days of the one before, not the whole one', go: { href: '#/auswerten/woche' } },
  ],
  small: [{ box: 'fixed', text: '«The period before» no longer shows the «h» twice', go: null }],
  test: ['Auswerten › Woche: the sentence with «usual» under «This week» ends with the weeks it is the mean of.', 'Switch the period to «Month»: the line under the numbers says «up to the same day».'],
  since: [],
  de: {
    '«Usual» says what it stands for': '«Üblich» sagt, wofür es steht',
    'Every «usual» names its weeks, and a running month meets the same days before.': 'Jedes «üblich» nennt seine Wochen, und ein laufender Monat trifft die gleichen Tage davor.',
    'The sentences with «usual» in your week name their window, e.g. «mean of the 4 weeks before, each up to Wednesday»': 'Die Sätze mit «üblich» in deiner Woche nennen ihren Zeitraum, z. B. «Mittel der 4 Wochen davor, je bis Mittwoch»',
    'A running month or year meets the same days of the one before, not the whole one': 'Ein laufender Monat oder ein laufendes Jahr trifft die gleichen Tage davor, nicht den ganzen',
    '«The period before» no longer shows the «h» twice': '«Der Zeitraum davor» zeigt das «h» nicht mehr doppelt',
    'Auswerten › Woche: the sentence with «usual» under «This week» ends with the weeks it is the mean of.': 'Auswerten › Woche: Der Satz mit «üblich» unter «Diese Woche» endet mit den Wochen, deren Mittel er ist.',
    'Switch the period to «Month»: the line under the numbers says «up to the same day».': 'Stelle den Zeitraum auf «Monat»: Die Zeile unter den Zahlen sagt «bis zum gleichen Tag».',
  },
};
