// «Online-Test der ganzen App» (thread «Ganze App online durchtesten und reparieren», Noah 21.12.2026: «repariere genau solche dinge selbständig»)
export default {
  title: 'Two small slips from the full online test',
  lead: 'An empty lending list shows its button once, and a hidden sport no longer leaves a dead link.',
  points: [
    { text: 'Lent out with no list yet shows «New lending list» once, in the middle of the page, instead of twice', go: { href: '#/gear/lend', where: 'Gear › Lent out, while nothing is lent out.' } },
    { text: 'My sports shows the shortcut «Bike park days» only when that sport is on; before, it led to an empty page once the sport was hidden', go: { href: '#/flow/sports', where: 'Training › My sports: the row of shortcuts under «Recently used».' } },
  ],
  small: [],
  test: [
    'Open Gear › Lent out with no lending list: the button «New lending list» is there once, not also at the top.',
    'Open Training › My sports: every shortcut in the row (Activity mosaic, Year goals, Stars) opens a page; «Bike park days» is only there while that sport is not hidden.',
  ],
  since: [],
  de: {
    'Two small slips from the full online test': 'Zwei kleine Patzer aus dem Online-Test der ganzen App',
    'An empty lending list shows its button once, and a hidden sport no longer leaves a dead link.': 'Eine leere Leihliste zeigt ihren Knopf nur einmal, und eine ausgeblendete Sportart lässt keinen toten Link mehr zurück.',
    'Lent out with no list yet shows «New lending list» once, in the middle of the page, instead of twice': 'Ausgeliehen ohne Liste zeigt «Neue Leihliste» nur noch einmal, in der Mitte der Seite, statt zweimal',
    'Gear › Lent out, while nothing is lent out.': 'Material › Leihliste, solange nichts ausgeliehen ist.',
    'My sports shows the shortcut «Bike park days» only when that sport is on; before, it led to an empty page once the sport was hidden': 'Meine Aktivitäten zeigt die Abkürzung «Bikepark-Tage» nur noch, wenn diese Sportart eingeschaltet ist; vorher führte sie ins Leere, sobald die Sportart ausgeblendet war',
    'Training › My sports: the row of shortcuts under «Recently used».': 'Training › Meine Aktivitäten: die Reihe der Abkürzungen unter «Zuletzt genutzt».',
    'Open Gear › Lent out with no lending list: the button «New lending list» is there once, not also at the top.': 'Öffne Material › Leihliste ohne Leihliste: Der Knopf «Neue Leihliste» ist einmal da, nicht auch oben.',
    'Open Training › My sports: every shortcut in the row (Activity mosaic, Year goals, Stars) opens a page; «Bike park days» is only there while that sport is not hidden.': 'Öffne Training › Meine Aktivitäten: Jede Abkürzung in der Reihe (Aktivitäts-Mosaik, Jahresziele, Sterne) öffnet eine Seite; «Bikepark-Tage» ist nur da, solange diese Sportart nicht ausgeblendet ist.',
  },
};
