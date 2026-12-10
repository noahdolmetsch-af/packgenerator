// «Merken und Alltag ruhiger» (Noah «1a 2a» 08.12.2026, impeccable-Test Woche): one way in for a new to-do, no empty numbers on Alltag
export default {
  title: 'Remember and Everyday life calmer',
  lead: 'Remember has one way to add a to-do instead of two, and Everyday life shows its numbers only when one of them says something.',
  points: [
    { text: 'Remember: only the field «New to-do» stays; the dashed button is gone, search and the chips «Birthday» and «Plant» stand under the list', go: { href: '#/calendar', steps: [{ sel: '[data-quick-line]' }], where: 'Plan › Remember, right under the title.' } },
    { text: 'Everyday life: the three numbers appear only when one has a value, and the sentence about the outdoor challenge no longer stands twice', go: { href: '#/me/alltag', where: 'Me › Everyday life (the card shows when a challenge runs, the shopping list has an open point or a contract has a deadline).' } },
  ],
  small: [],
  ohneBild: 'Beides sind Wegnahmen: ein Vorher/Nachher aus den erfundenen Daten zeigt es nicht besser als die Bilder im Thread.',
  test: [
    'Open Plan › Remember: under the title stands the field «New to-do …» with «Add», and no dashed button; «More …» opens the full window.',
    'Scroll down in Remember: search and the chips «Birthday» and «Plant» stand under the to-dos.',
    'Open Me › Everyday life with nothing running, an empty shopping list and no contract deadline: no numbers card, the helpers start at the top.',
  ],
  since: [],
  de: {
    'Remember and Everyday life calmer': 'Merken und Alltag ruhiger',
    'Remember has one way to add a to-do instead of two, and Everyday life shows its numbers only when one of them says something.': 'Merken hat einen Weg für ein neues To-do statt zwei, und Alltag zeigt seine Zahlen nur, wenn eine davon etwas sagt.',
    'Remember: only the field «New to-do» stays; the dashed button is gone, search and the chips «Birthday» and «Plant» stand under the list': 'Merken: nur das Feld «Neues To-do» bleibt; der gestrichelte Knopf entfällt, Suche und die Chips «Geburtstag» und «Pflanze» stehen unter der Liste',
    'Plan › Remember, right under the title.': 'Planen › Merken, gleich unter dem Titel.',
    'Everyday life: the three numbers appear only when one has a value, and the sentence about the outdoor challenge no longer stands twice': 'Alltag: die drei Zahlen erscheinen nur, wenn eine einen Wert hat, und der Satz zur Draussen-Challenge steht nicht mehr doppelt',
    'Me › Everyday life (the card shows when a challenge runs, the shopping list has an open point or a contract has a deadline).': 'Ich › Alltag (die Karte erscheint, wenn eine Challenge läuft, die Einkaufsliste einen offenen Punkt hat oder ein Vertrag eine Frist hat).',
    'Open Plan › Remember: under the title stands the field «New to-do …» with «Add», and no dashed button; «More …» opens the full window.': 'Öffne Planen › Merken: unter dem Titel steht das Feld «Neues To-do …» mit «Hinzufügen», kein gestrichelter Knopf; «Mehr …» öffnet das volle Fenster.',
    'Scroll down in Remember: search and the chips «Birthday» and «Plant» stand under the to-dos.': 'Scrolle in Merken nach unten: Suche und die Chips «Geburtstag» und «Pflanze» stehen unter den To-dos.',
    'Open Me › Everyday life with nothing running, an empty shopping list and no contract deadline: no numbers card, the helpers start at the top.': 'Öffne Ich › Alltag, wenn nichts läuft, die Einkaufsliste leer ist und keine Vertragsfrist ansteht: keine Zahlenkarte, die Helfer beginnen oben.',
  },
};
