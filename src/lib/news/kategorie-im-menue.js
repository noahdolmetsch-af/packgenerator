// «Kategorie ändern …» im Menü «⋯» (Noah 01.12.2026 «ja», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Change the category from the menu',
  lead: 'In Active › My activities the menu «⋯» of every activity has a new entry «Change category …»: one tap, four choices, with Undo.',
  points: [
    { text: 'The entry «Change category …» sits in the menu «⋯» of each activity and opens a small window with the four categories (Move, Mindful, Recovery, Everyday), each with one line on what it counts as', go: { href: '#/flow/sports', steps: [{ sel: '[data-my-sports]' }] } },
    { text: 'A tap on a category saves it at once and offers «Undo» for a few seconds; the editor of the sport still has the same choice', go: { href: '#/flow/sports', steps: [{ sel: '[data-my-sports]' }] } },
  ],
  small: [{ box: 'new', text: 'Nothing changes by itself: set a habit like brushing teeth to «Everyday» once.' }],
  test: [
    'Open Active › My activities, tap «⋯» next to brushing teeth and choose «Change category …».',
    'Tap «Everyday». The window closes and the line ««Brushing teeth» is now in «Everyday».» offers «Undo».',
  ],
  since: [],
  de: {
    'Change the category from the menu': 'Kategorie direkt im Menü ändern',
    'In Active › My activities the menu «⋯» of every activity has a new entry «Change category …»: one tap, four choices, with Undo.': 'In Aktiv › Meine Aktivitäten hat das Menü «⋯» jeder Aktivität einen neuen Eintrag «Kategorie ändern …»: ein Tipp, vier Wahlen, mit Rückgängig.',
    'The entry «Change category …» sits in the menu «⋯» of each activity and opens a small window with the four categories (Move, Mindful, Recovery, Everyday), each with one line on what it counts as': 'Der Eintrag «Kategorie ändern …» steht im Menü «⋯» jeder Aktivität und öffnet ein kleines Fenster mit den vier Kategorien (Bewegen, Achtsam, Erholung, Alltag), je mit einer Zeile, wofür sie zählt',
    'A tap on a category saves it at once and offers «Undo» for a few seconds; the editor of the sport still has the same choice': 'Ein Tipp auf eine Kategorie speichert sofort und bietet einige Sekunden «Rückgängig» an; der Editor der Sportart hat dieselbe Wahl weiterhin',
    'Nothing changes by itself: set a habit like brushing teeth to «Everyday» once.': 'Von selbst ändert sich nichts: stelle eine Gewohnheit wie Zähneputzen einmal auf «Alltag».',
    'Open Active › My activities, tap «⋯» next to brushing teeth and choose «Change category …».': 'Öffne Aktiv › Meine Aktivitäten, tippe auf «⋯» neben Zähneputzen und wähle «Kategorie ändern …».',
    'Tap «Everyday». The window closes and the line ««Brushing teeth» is now in «Everyday».» offers «Undo».': 'Tippe auf «Alltag». Das Fenster schliesst sich und die Zeile ««Zähneputzen» steht jetzt in «Alltag».» bietet «Rückgängig» an.',
  },
};
