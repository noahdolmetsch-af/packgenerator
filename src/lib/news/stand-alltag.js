// «Dein Stand in Zahlen» auf Alltag (Noah 25.11.2026, zweiter Bereich nach Velos und Material)
export default {
  title: 'Your standing in numbers on Everyday life',
  lead: 'Alltag starts with three big numbers: the days in a row outdoors, the open points of your shopping list and the days to your next contract deadline.',
  points: [
    { text: 'Open Plan › Everyday life: three big numbers stand on top, each one leads to where it comes from', go: { href: '#/me/alltag', steps: [{ sel: '[data-stand="alltag"]' }], where: 'Me › Everyday life (the card shows when a challenge runs, the shopping list has an open point or a contract has a deadline).' } },
    { text: 'Below them the minutes outdoors of the last 14 days, while the challenge «Outdoors» runs (a closed line on the phone)', go: { href: '#/me/alltag', steps: [{ sel: '[data-stand="alltag"]' }], where: 'Me › Everyday life (the card shows when a challenge runs, the shopping list has an open point or a contract has a deadline).' } },
  ],
  small: [{ box: 'new', text: '«Hide» switches all these cards off, with Undo; they come back under Me › Look › Operation' }],
  test: ['Open Plan › Everyday life: three numbers on top, the list of helpers right below.', 'Tap a number: it leads to the challenges, the shopping list or the contracts.'],
  since: [],
  de: {
    'Me › Everyday life (the card shows when a challenge runs, the shopping list has an open point or a contract has a deadline).': 'Ich › Alltag (die Karte erscheint, wenn eine Challenge läuft, die Einkaufsliste einen offenen Punkt hat oder ein Vertrag eine Frist hat).',
    'Your standing in numbers on Everyday life': 'Dein Stand in Zahlen auf Alltag',
    'Alltag starts with three big numbers: the days in a row outdoors, the open points of your shopping list and the days to your next contract deadline.': 'Alltag beginnt mit drei grossen Zahlen: die Tage in Folge draussen, die offenen Punkte deiner Einkaufsliste und die Tage bis zur nächsten Frist eines Vertrags.',
    'Open Plan › Everyday life: three big numbers stand on top, each one leads to where it comes from': 'Öffne Woche › Alltag: Oben stehen drei grosse Zahlen, jede führt dorthin, woher sie kommt',
    'Below them the minutes outdoors of the last 14 days, while the challenge «Outdoors» runs (a closed line on the phone)': 'Darunter die Minuten draussen der letzten 14 Tage, solange die Challenge «Draussen» läuft (am Handy eine geschlossene Zeile)',
    '«Hide» switches all these cards off, with Undo; they come back under Me › Look › Operation': '«Ausblenden» schaltet alle diese Karten aus, mit Rückgängig; zurück unter Ich › Darstellung › Bedienung',
    'Open Plan › Everyday life: three numbers on top, the list of helpers right below.': 'Öffne Woche › Alltag: oben drei Zahlen, direkt darunter die Liste der Helfer.',
    'Tap a number: it leads to the challenges, the shopping list or the contracts.': 'Tippe eine Zahl: sie führt zu den Challenges, zur Einkaufsliste oder zu den Verträgen.',
  },
};
