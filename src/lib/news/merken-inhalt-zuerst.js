// «Merken: Inhalt zuerst» (Noah «1a 2a 3a» 04.12.2026, impeccable-Gesamttest Punkt 6): the links no longer stand before the to-do field
export default {
  title: 'Remember: your to-dos first',
  lead: 'On Remember the to-do field is now the first thing. The links to reminders and more moved to the end of the page.',
  points: [
    { text: 'The line «Reminders · To-dos in My day · Not seen for a while» stands at the end of the page, no longer above the to-do field', go: { href: '#/calendar', steps: [{ sel: '[data-merken-links]' }], where: 'Plan › Remember, scroll to the end of the page.' } },
  ],
  small: [{ box: 'new', text: 'The Trello box follows directly below the lists, so the extra «Trello» link is gone' }],
  test: [
    'Open Plan › Remember: the field «New to-do …» stands right under the page title.',
    'Scroll to the end: the line with «Reminders», «To-dos in My day» and «Not seen for a while» is there; each link opens its page.',
  ],
  since: [],
  de: {
    'Remember: your to-dos first': 'Merken: deine To-dos zuerst',
    'On Remember the to-do field is now the first thing. The links to reminders and more moved to the end of the page.': 'Bei Merken steht jetzt das To-do-Feld als Erstes. Die Links zu Erinnerungen und mehr sind ans Seitenende gerückt.',
    'The line «Reminders · To-dos in My day · Not seen for a while» stands at the end of the page, no longer above the to-do field': 'Die Zeile «Erinnerungen · To-dos in Mein Tag · Lange nicht gesehen» steht am Seitenende, nicht mehr über dem To-do-Feld',
    'Plan › Remember, scroll to the end of the page.': 'Woche › Merken, ans Seitenende scrollen.',
    'The Trello box follows directly below the lists, so the extra «Trello» link is gone': 'Die Trello-Box folgt gleich unter den Listen, darum entfällt der zusätzliche Link «Trello»',
    'Open Plan › Remember: the field «New to-do …» stands right under the page title.': 'Öffne Woche › Merken: das Feld «Neues To-do …» steht gleich unter dem Seitentitel.',
    'Scroll to the end: the line with «Reminders», «To-dos in My day» and «Not seen for a while» is there; each link opens its page.': 'Scrolle ans Ende: die Zeile mit «Erinnerungen», «To-dos in Mein Tag» und «Lange nicht gesehen» ist da; jeder Link öffnet seine Seite.',
  },
};
