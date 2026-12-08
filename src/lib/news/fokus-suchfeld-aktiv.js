// better-interface 07.12.2026, Fund B-02 (Noah «Freigeben»): Fokusrahmen am Suchfeld «Aktivität suchen»
export default {
  title: 'The activity search shows where you are typing',
  lead: 'With the keyboard you now see a frame around the search field «Find a sport» under Active.',
  points: [
    { text: 'The search field under «My activities» gets a clear frame as soon as it has the focus, the same as the search in Evaluate', go: { href: '#/flow/sports', where: 'Active › My activities › search field.' } },
  ],
  small: [],
  test: [
    'Open Active › My activities.',
    'Press the Tab key until the search field is reached, or tap into it.',
    'A frame around the field shows that you are typing there.',
  ],
  since: [],
  de: {
    'The activity search shows where you are typing': 'Die Aktivitätssuche zeigt, wo du tippst',
    'With the keyboard you now see a frame around the search field «Find a sport» under Active.': 'Mit der Tastatur siehst du jetzt einen Rahmen um das Suchfeld «Aktivität suchen» unter Aktiv.',
    'The search field under «My activities» gets a clear frame as soon as it has the focus, the same as the search in Evaluate': 'Das Suchfeld unter «Meine Aktivitäten» bekommt einen klaren Rahmen, sobald es den Fokus hat, genau wie die Suche in Auswerten.',
    'Active › My activities › search field.': 'Aktiv › Meine Aktivitäten › Suchfeld.',
    'Open Active › My activities.': 'Öffne Aktiv › Meine Aktivitäten.',
    'Press the Tab key until the search field is reached, or tap into it.': 'Drücke die Tab-Taste, bis das Suchfeld erreicht ist, oder tippe hinein.',
    'A frame around the field shows that you are typing there.': 'Ein Rahmen um das Feld zeigt, dass du dort tippst.',
  },
};
