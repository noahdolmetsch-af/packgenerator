// «Alle Aktivitäten als Tabelle» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a», Variante A «Tabelle»): one page with everything you did
export default {
  title: 'All your activities in one table',
  lead: 'A new page lists everything you did, newest first: Strava, your watch and what you ticked.',
  points: [
    { text: 'Training › Activities is now the page «All activities»: one table with a sport chip per sport, «Races» and «Quiet»', go: { href: '#/flow/alle', where: 'Training › Activities.' } },
    { text: '«Columns» chooses what the table shows (resting pulse, sleep before, power, calories, your note …); the sum of your choice stands under the chips', go: { href: '#/flow/alle', where: 'Training › Activities, button «Columns», once you have activities.' } },
    { text: '«As file» saves the rows for Excel; the top line says when Strava and Google Health were last fetched, «Fetch now» fetches them at once', go: { href: '#/flow/alle', where: 'Training › Activities, button «As file», once you have activities.' } },
  ],
  small: [{ box: 'new', text: 'Meditation and sauna show under the chip «Quiet»' }],
  test: [
    'Open Training › Activities: the page «All activities» shows a table, the newest activity first.',
    'Tap a sport chip: only that sport stays and the line «In your choice:» shows the sum; tap «Columns» and switch one on.',
    'Tap «As file»: the rows of your choice are saved as a file for Excel.',
  ],
  since: ['f.allactivities'],
  ohneBild: 'The new page is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'The new page is shown in the pictures of the pull request (390, 1440×800 and 1440×900).': 'Die neue Seite steht in den Bildern des Pull Requests (390, 1440×800 und 1440×900).',
    'All your activities in one table': 'Alle deine Aktivitäten in einer Tabelle',
    'A new page lists everything you did, newest first: Strava, your watch and what you ticked.': 'Eine neue Seite listet alles, was du gemacht hast, die neuste zuerst: Strava, deine Uhr und was du abgehakt hast.',
    'Training › Activities is now the page «All activities»: one table with a sport chip per sport, «Races» and «Quiet»': 'Training › Aktivitäten ist jetzt die Seite «Alle Aktivitäten»: eine Tabelle mit einem Chip je Sportart, «Rennen» und «Ruhe»',
    'Training › Activities.': 'Training › Aktivitäten.',
    '«Columns» chooses what the table shows (resting pulse, sleep before, power, calories, your note …); the sum of your choice stands under the chips': '«Spalten wählen» bestimmt, was die Tabelle zeigt (Ruhepuls, Schlaf davor, Leistung, Kalorien, deine Notiz …); die Summe deiner Auswahl steht unter den Chips',
    '«As file» saves the rows for Excel; the top line says when Strava and Google Health were last fetched, «Fetch now» fetches them at once': '«Als Datei» speichert die Zeilen für Excel; die oberste Zeile sagt, wann Strava und Google Health zuletzt geholt wurden, «Jetzt holen» holt sie sofort',
    'Training › Activities, button «Columns», once you have activities.': 'Training › Aktivitäten, Knopf «Spalten», sobald du Aktivitäten hast.',
    'Training › Activities, button «As file», once you have activities.': 'Training › Aktivitäten, Knopf «Als Datei», sobald du Aktivitäten hast.',
    'Meditation and sauna show under the chip «Quiet»': 'Meditation und Sauna stehen unter dem Chip «Ruhe»',
    'Open Training › Activities: the page «All activities» shows a table, the newest activity first.': 'Öffne Training › Aktivitäten: Die Seite «Alle Aktivitäten» zeigt eine Tabelle, die neuste Aktivität zuerst.',
    'Tap a sport chip: only that sport stays and the line «In your choice:» shows the sum; tap «Columns» and switch one on.': 'Tippe auf einen Sport-Chip: Nur diese Sportart bleibt und die Zeile «In deiner Auswahl:» zeigt die Summe; tippe auf «Spalten wählen» und schalte eine ein.',
    'Tap «As file»: the rows of your choice are saved as a file for Excel.': 'Tippe auf «Als Datei»: Die Zeilen deiner Auswahl werden als Datei für Excel gespeichert.',
  },
};
