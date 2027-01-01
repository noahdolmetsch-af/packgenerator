// «Velo-Mappe stimmt wieder» (Noah 01.01.2027, Impeccable-Test der Velo-Mappe, Reparaturen ohne Frage, Thread «Velo-Seite Canyon mit impeccable testen»)
export default {
  title: 'The bike folder is right again',
  lead: 'Six small mistakes in the bike folder are fixed: the repair kit, the running-in plan, the workshop order, the pick-up check, the sheet picker and the printout.',
  points: [
    { text: 'The repair kit no longer takes a neck tube for a spare tube or a pump sack for a mini pump', go: { href: '#/bikes?bike=canyon-world-cup&sheet=kit' } },
    { text: 'A new bike that has run 300 km gets «First inspection (300 km service)» in the workshop order, and the running-in plan says «step 2 due» until it is done', go: { href: '#/bikes?bike=canyon-world-cup&sheet=order' } },
    { text: '«Choose sheets» opens right under the button, also on the phone, and the printout has no app bars any more', go: { href: '#/bikes?bike=canyon-world-cup&sheet=all' } },
  ],
  small: [{ box: 'new', text: 'A repair you deleted no longer stays in an old pick-up check' }],
  test: [
    'Open the folder of a bike and look at the repair kit: the spare tube and the mini pump are the real ones from your material list.',
    'On a bike with 300 km or more that had no first inspection, open the workshop order: the first inspection is on the list; tick it and the running-in plan ticks it too.',
    'On the phone tap «Choose sheets»: the list of sheets opens below the button, not at the end of the page.',
    'Tap «Share PDF»: the first page starts with the sheet, without the tabs of the bike page.',
  ],
  de: {
    'The bike folder is right again': 'Die Velo-Mappe stimmt wieder',
    'Six small mistakes in the bike folder are fixed: the repair kit, the running-in plan, the workshop order, the pick-up check, the sheet picker and the printout.': 'Sechs kleine Fehler in der Velo-Mappe sind behoben: Reparaturset, Einfahr-Plan, Werkstatt-Auftrag, Abhol-Check, Blätter-Auswahl und Ausdruck.',
    'The repair kit no longer takes a neck tube for a spare tube or a pump sack for a mini pump': 'Das Reparaturset hält ein Halstuch nicht mehr für einen Ersatzschlauch und einen Pumpsack nicht mehr für eine Minipumpe',
    'A new bike that has run 300 km gets «First inspection (300 km service)» in the workshop order, and the running-in plan says «step 2 due» until it is done': 'Ein neues Velo mit 300 km bekommt im Werkstatt-Auftrag die «Erstinspektion (300-km-Service)», und der Einfahr-Plan sagt «Schritt 2 fällig», bis sie gemacht ist',
    '«Choose sheets» opens right under the button, also on the phone, and the printout has no app bars any more': '«Blätter wählen» öffnet sich direkt unter dem Knopf, auch am Handy, und der Ausdruck hat keine App-Leisten mehr',
    'A repair you deleted no longer stays in an old pick-up check': 'Eine gelöschte Reparatur bleibt nicht mehr in einem alten Abhol-Check stehen',
    'Open the folder of a bike and look at the repair kit: the spare tube and the mini pump are the real ones from your material list.': 'Öffne die Mappe eines Velos und schau das Reparaturset an: Ersatzschlauch und Minipumpe sind die echten aus deiner Materialliste.',
    'On a bike with 300 km or more that had no first inspection, open the workshop order: the first inspection is on the list; tick it and the running-in plan ticks it too.': 'Öffne bei einem Velo mit 300 km oder mehr ohne Erstinspektion den Werkstatt-Auftrag: Die Erstinspektion steht auf der Liste; hake sie ab, dann hakt sie der Einfahr-Plan mit ab.',
    'On the phone tap «Choose sheets»: the list of sheets opens below the button, not at the end of the page.': 'Tippe am Handy auf «Blätter wählen»: Die Liste der Blätter öffnet sich unter dem Knopf, nicht am Ende der Seite.',
    'Tap «Share PDF»: the first page starts with the sheet, without the tabs of the bike page.': 'Tippe auf «PDF teilen»: Die erste Seite beginnt mit dem Blatt, ohne die Reiter der Velo-Seite.',
  },
};
