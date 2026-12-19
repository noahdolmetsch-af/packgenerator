// Test-Fix ohne sichtbare Änderung (PR 2027 brachte die Zeile «Kurzcheck am Velo»)
// Ohne Stelle: ein angepasster Test, an der App ändert sich nichts
export default {
  title: 'Test update for the quick-check row',
  lead: 'Nothing changes in the app: a test now knows the row «Quick check at the bike».',
  points: [{ text: 'Behind the scenes: the test of the Today page counts the new row «Quick check at the bike»', go: null }],
  small: [],
  test: ['Nothing to try: nothing visible changed.', 'Today works as before; the row «Quick check at the bike» appears the day before a trip.'],
  since: [],
  de: {
    'Test update for the quick-check row': 'Test an die Kurzcheck-Zeile angepasst',
    'Nothing changes in the app: a test now knows the row «Quick check at the bike».': 'In der App ändert sich nichts: Ein Test kennt jetzt die Zeile «Kurzcheck am Velo».',
    'Behind the scenes: the test of the Today page counts the new row «Quick check at the bike»': 'Im Hintergrund: Der Test der Heute-Seite zählt die neue Zeile «Kurzcheck am Velo»',
    'Nothing to try: nothing visible changed.': 'Nichts auszuprobieren: Es hat sich nichts Sichtbares geändert.',
    'Today works as before; the row «Quick check at the bike» appears the day before a trip.': 'Heute funktioniert wie vorher; die Zeile «Kurzcheck am Velo» erscheint am Tag vor einer Tour.',
  },
};
