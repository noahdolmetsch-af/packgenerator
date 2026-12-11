// «Wohin gehen die Haken?» (Noah «2a» 10.12.2026, Datenprüfung mit seinem Backup)
export default {
  title: 'Move the ticks of a deleted sport',
  lead: 'When a sport goes, its ticks can go to another one.',
  points: [
    { text: 'Deleting a sport with ticks offers «Move the ticks» to another sport', go: { href: '#/flow/sports' } },
    { text: '«Deleted, history kept» shows how many ticks a sport still has, with «Move …»', go: { href: '#/flow/sports', where: 'Aktiv › My activities, at the bottom «Deleted, history kept», once a deleted sport still has ticks.' } },
  ],
  small: [],
  test: ['Aktiv › Meine Aktivitäten: open «Deleted, history kept» at the bottom; a sport with ticks says how many.', 'Tap «Move …», pick a sport, «Move»: the row goes, «Undo» puts it back.'],
  since: [],
  ohneBild: 'Die Liste «Gelöscht, Verlauf behalten» und die Frage beim Löschen erscheinen nur mit gelöschten Sportarten, die noch Haken haben; die erfundenen Testdaten haben keine.',
  de: {
    'Aktiv › My activities, at the bottom «Deleted, history kept», once a deleted sport still has ticks.': 'Aktiv › Meine Aktivitäten, ganz unten «Gelöscht, Verlauf behalten», sobald eine gelöschte Sportart noch Haken hat.',
    'Move the ticks of a deleted sport': 'Haken einer gelöschten Sportart verschieben',
    'When a sport goes, its ticks can go to another one.': 'Geht eine Sportart, können ihre Haken zu einer anderen gehen.',
    'Deleting a sport with ticks offers «Move the ticks» to another sport': 'Löschen einer Sportart mit Haken bietet «Haken verschieben» zu einer anderen Sportart',
    '«Deleted, history kept» shows how many ticks a sport still has, with «Move …»': '«Gelöscht, Verlauf behalten» zeigt, wie viele Haken eine Sportart noch hat, mit «Verschieben …»',
    'Aktiv › Meine Aktivitäten: open «Deleted, history kept» at the bottom; a sport with ticks says how many.': 'Aktiv › Meine Aktivitäten: unten «Gelöscht, Verlauf behalten» aufklappen; eine Sportart mit Haken sagt, wie viele.',
    'Tap «Move …», pick a sport, «Move»: the row goes, «Undo» puts it back.': 'Tippe «Verschieben …», wähle eine Sportart, «Verschieben»: die Zeile geht, «Rückgängig» holt sie zurück.',
  },
};
