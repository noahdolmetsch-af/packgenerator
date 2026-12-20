// Klicktest der ganzen App (Noah 19.12.2026): kleine Funde sofort behoben
export default {
  title: 'Clearer week, better search',
  lead: 'A walk through the whole app as a user: the time away in «This week» now says what it is, and the search finds more of what people type.',
  points: [
    { text: 'In «This week», the line with the palm tree now starts with the word «Away» before the days, so you know what the days mean', go: { href: '#/week' } },
    { text: 'The search now finds «holiday» when you type «urlaub», the light and dark colours when you type «dunkelmodus», and the breakdown help when you type «reifen wechseln»', go: { href: '#/me/look' } },
  ],
  small: [],
  test: [
    'Add a time away under Week › Holidays, then open Week › This week: the line under the numbers reads «Away: …» with the days.',
    'Tap the search and type «urlaub», then «dunkelmodus», then «reifen wechseln»: each shows a page or function instead of «Nothing found».',
  ],
  since: [],
  de: {
    'Clearer week, better search': 'Klarere Woche, bessere Suche',
    'A walk through the whole app as a user: the time away in «This week» now says what it is, and the search finds more of what people type.': 'Ein Gang durch die ganze App als Nutzer: Die Abwesenheit in «Diese Woche» sagt jetzt, was sie ist, und die Suche findet mehr von dem, was man tippt.',
    'In «This week», the line with the palm tree now starts with the word «Away» before the days, so you know what the days mean': 'In «Diese Woche» beginnt die Zeile mit der Palme jetzt mit dem Wort «Abwesend» vor den Tagen, so weisst du, was die Tage bedeuten',
    'The search now finds «holiday» when you type «urlaub», the light and dark colours when you type «dunkelmodus», and the breakdown help when you type «reifen wechseln»': 'Die Suche findet jetzt die Ferien, wenn du «urlaub» tippst, die hellen und dunklen Farben bei «dunkelmodus» und die Pannenhilfe bei «reifen wechseln»',
    'Add a time away under Week › Holidays, then open Week › This week: the line under the numbers reads «Away: …» with the days.': 'Trage unter Woche › Ferien eine Abwesenheit ein und öffne Woche › Diese Woche: Die Zeile unter den Zahlen heisst «Abwesend: …» mit den Tagen.',
    'Tap the search and type «urlaub», then «dunkelmodus», then «reifen wechseln»: each shows a page or function instead of «Nothing found».': 'Tippe auf die Suche und gib «urlaub», dann «dunkelmodus», dann «reifen wechseln» ein: Jedes zeigt eine Seite oder Funktion statt «Nichts gefunden».',
  },
};
