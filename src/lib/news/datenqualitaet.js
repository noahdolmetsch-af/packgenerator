// «Datenqualität» (Noah «D3» 10.12.2026, Datenprüfung mit seinem Backup)
export default {
  title: 'Data quality at a glance',
  lead: 'One line says whether every number can count what it needs.',
  points: [
    { text: 'Ich › Data and backup: «Data quality» says «All clean» or how many things wait', go: { href: '#/me/data', steps: [{ sel: '[data-dq] summary' }] } },
    { text: 'Each thing has a button to the place where you fix it', go: { href: '#/me/data' } },
  ],
  small: [],
  test: ['Ich › Data and backup: the line «Data quality» says «All clean» or a number after a moment.', 'Open it: each row has a button that leads to the place where you fix it.'],
  since: [],
  de: {
    'Data quality at a glance': 'Datenqualität auf einen Blick',
    'One line says whether every number can count what it needs.': 'Eine Zeile sagt, ob jede Zahl zählen kann, was sie braucht.',
    'Ich › Data and backup: «Data quality» says «All clean» or how many things wait': 'Ich › Daten und Backup: «Datenqualität» sagt «Alles sauber» oder wie viele Sachen warten',
    'Each thing has a button to the place where you fix it': 'Jede Sache hat einen Knopf zur Stelle, wo du sie behebst',
    'Ich › Data and backup: the line «Data quality» says «All clean» or a number after a moment.': 'Ich › Daten und Backup: Die Zeile «Datenqualität» sagt nach einem Moment «Alles sauber» oder eine Zahl.',
    'Open it: each row has a button that leads to the place where you fix it.': 'Aufklappen: Jede Zeile hat einen Knopf, der zur Stelle führt, wo du es behebst.',
  },
};
