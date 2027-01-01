// «Werkstatt, zweite Runde» (Noah «1 a b c 2a 3a 4c 5a» 01.01.2027): one order, receipts said once, costs and refunds in the right column
export default {
  title: 'The workshop page, second round',
  lead: 'One order instead of two, the missing receipts said once above the list, and on a computer the costs by bike and the refunds still to come at the right.',
  points: [
    { text: 'With a bike chosen there is one order card; the sheet («Order as a sheet») and the «Pick-up check» are small links under it', go: { href: '#/bikes?tab=shop', where: 'Workshop, choose a bike: under the order.' } },
    { text: 'Above the visits one line says for how many visits the receipt photo is missing, with «Add one»; the rows no longer repeat it. A refund that has not come says «refund open» on its visit', go: { href: '#/bikes?tab=shop', where: 'Workshop › Visits and receipts.' } },
    { text: 'On a computer the right column holds «Costs by bike» and «Refunds still to come»; in the order window the jobs with a price come first and «no price» is said once', go: { href: '#/bikes?tab=shop', where: 'Workshop, right column (from 1000 px wide), and the order window.' } },
  ],
  test: [
    'Open Workshop and choose a bike: one order card, and «Order as a sheet» and «Pick-up check» as small links under it.',
    'Look above the list of visits: «Bei … von … Besuchen fehlt das Belegfoto» with «Nachtragen».',
    'On a computer look at the right column: costs by bike and, if you noted a refund that has not come, the refunds still to come.',
  ],
  since: [],
  de: {
    'The workshop page, second round': 'Die Werkstatt-Seite, zweite Runde',
    'One order instead of two, the missing receipts said once above the list, and on a computer the costs by bike and the refunds still to come at the right.': 'Ein Auftrag statt zwei, die fehlenden Belege einmal über der Liste, und am Computer rechts die Kosten nach Velo und die Rückerstattungen, die noch ausstehen.',
    'With a bike chosen there is one order card; the sheet («Order as a sheet») and the «Pick-up check» are small links under it': 'Mit gewähltem Velo gibt es eine Auftragskarte; das Blatt («Auftrag als Blatt») und der «Abhol-Check» sind kleine Links darunter',
    'Workshop, choose a bike: under the order.': 'Werkstatt, ein Velo wählen: unter dem Auftrag.',
    'Above the visits one line says for how many visits the receipt photo is missing, with «Add one»; the rows no longer repeat it. A refund that has not come says «refund open» on its visit': 'Über den Besuchen sagt eine Zeile, bei wie vielen Besuchen das Belegfoto fehlt, mit «Nachtragen»; die Zeilen wiederholen es nicht mehr. Eine Rückerstattung, die noch nicht kam, sagt «Rückerstattung offen» an ihrem Besuch',
    'Workshop › Visits and receipts.': 'Werkstatt › Besuche und Belege.',
    'On a computer the right column holds «Costs by bike» and «Refunds still to come»; in the order window the jobs with a price come first and «no price» is said once': 'Am Computer stehen in der rechten Spalte «Kosten nach Velo» und «Rückerstattungen, die noch ausstehen»; im Auftragsfenster kommen die Arbeiten mit Preis zuerst und «ohne Preis» wird nur einmal gesagt',
    'Workshop, right column (from 1000 px wide), and the order window.': 'Werkstatt, rechte Spalte (ab 1000 px Breite), und das Auftragsfenster.',
    'Open Workshop and choose a bike: one order card, and «Order as a sheet» and «Pick-up check» as small links under it.': 'Öffne Werkstatt und wähle ein Velo: eine Auftragskarte und darunter «Auftrag als Blatt» und «Abhol-Check» als kleine Links.',
    'Look above the list of visits: «Bei … von … Besuchen fehlt das Belegfoto» with «Nachtragen».': 'Schau über die Liste der Besuche: «Bei … von … Besuchen fehlt das Belegfoto» mit «Nachtragen».',
    'On a computer look at the right column: costs by bike and, if you noted a refund that has not come, the refunds still to come.': 'Schau am Computer in die rechte Spalte: die Kosten nach Velo und, wenn du eine Rückerstattung notiert hast, die noch nicht kam, die ausstehenden Rückerstattungen.',
  },
};
