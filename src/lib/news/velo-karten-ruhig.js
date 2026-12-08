// «Velo-Karten ruhiger» (Noah «5a» 07.12.2026, Browser-Rundgang Fund 5): one main button per bike card, the rest in the ⋯ menu
export default {
  title: 'Calmer bike cards',
  lead: 'Each bike card has one main button; the other jobs wait in its menu.',
  points: [
    { text: 'Each bike card on Bikes has one main button, «Open care»; «Show details», «Log a problem» and «Log a workshop visit» are in its ⋯ menu', go: { href: '#/bikes', steps: [{ sel: '[data-velo-card] .ma button.dots' }] } },
    { text: 'With nothing due in care, the tile on Bikes shows a check mark and «Care: all in order» instead of a big 0', go: { href: '#/bikes', steps: [{ sel: '[data-stand-tile="1"]' }] } },
  ],
  small: [],
  test: ['Open Bikes: every card has one button, «Open care».', 'Tap «⋯» on a card: «Show details», «Log a problem» and «Log a workshop visit» are there.'],
  since: [],
  de: {
    'Calmer bike cards': 'Ruhigere Velo-Karten',
    'Each bike card has one main button; the other jobs wait in its menu.': 'Jede Velo-Karte hat einen Hauptknopf; die anderen Aufgaben warten in ihrem Menü.',
    'Each bike card on Bikes has one main button, «Open care»; «Show details», «Log a problem» and «Log a workshop visit» are in its ⋯ menu': 'Jede Velo-Karte bei Velos hat einen Hauptknopf, «Pflege öffnen»; «Details zeigen», «Problem erfassen» und «Werkstattbesuch erfassen» stehen im ⋯-Menü der Karte',
    'With nothing due in care, the tile on Bikes shows a check mark and «Care: all in order» instead of a big 0': 'Ist in der Pflege nichts fällig, zeigt die Kachel bei Velos ein Häkchen und «Pflege: alles in Ordnung» statt einer grossen 0',
    'Open Bikes: every card has one button, «Open care».': 'Öffne Velos: jede Karte hat einen Knopf, «Pflege öffnen».',
    'Tap «⋯» on a card: «Show details», «Log a problem» and «Log a workshop visit» are there.': 'Tippe bei einer Karte auf «⋯»: «Details zeigen», «Problem erfassen» und «Werkstattbesuch erfassen» stehen dort.',
  },
};
