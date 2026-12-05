// «Leihliste: Speichern bleibt im Bild» (Nachtlauf 05.12.2026, Fund 4): the message and the buttons of the new lending list stay together at the bottom edge
export default {
  title: 'Lending list: Save stays in view',
  lead: 'In a new lending list the message and the buttons «Cancel» and «Save» now stay together at the bottom edge of the screen.',
  points: [{ text: 'The message «Please choose at least one thing.» no longer pushes «Save» out of view', go: { href: '#/gear/lend', where: 'Open Bikes and gear › Lent out, then «New lending list».' } }],
  small: [],
  test: [
    'Under Bikes and gear › Lent out tap «New lending list», type a name and tap «Save» without choosing a thing.',
    'The red message and the buttons «Cancel» and «Save» stand together at the bottom edge of the screen, also on the phone.',
  ],
  since: [],
  de: {
    'Lending list: Save stays in view': 'Leihliste: «Speichern» bleibt im Bild',
    'In a new lending list the message and the buttons «Cancel» and «Save» now stay together at the bottom edge of the screen.': 'In einer neuen Leihliste stehen die Meldung und die Knöpfe «Abbrechen» und «Speichern» jetzt zusammen am unteren Bildrand.',
    'The message «Please choose at least one thing.» no longer pushes «Save» out of view': 'Die Meldung «Bitte mindestens eine Sache wählen.» schiebt «Speichern» nicht mehr aus dem Bild',
    'Open Bikes and gear › Lent out, then «New lending list».': 'Unter Velos und Material › Leihliste «Neue Leihliste» öffnen.',
    'Under Bikes and gear › Lent out tap «New lending list», type a name and tap «Save» without choosing a thing.': 'Unter Velos und Material › Leihliste «Neue Leihliste» tippen, einen Namen eintippen und «Speichern» tippen, ohne eine Sache zu wählen.',
    'The red message and the buttons «Cancel» and «Save» stand together at the bottom edge of the screen, also on the phone.': 'Die rote Meldung und die Knöpfe «Abbrechen» und «Speichern» stehen zusammen am unteren Bildrand, auch am Handy.',
  },
};
