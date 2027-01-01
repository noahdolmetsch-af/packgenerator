// «Serviceheft» (Noah «1 a b c» 01.01.2027, Idee c): the list of receipts of the sheet «Warranty & receipts» is now the service book of the bike
export default {
  title: 'The service book of your bike',
  lead: 'The sheet «Warranty and receipts» now lists every workshop visit of a bike by year, with km, a small receipt photo and what the year cost, ready to print or share.',
  points: [
    { text: 'Per year every visit stands there with the shop, the km, the work and the amount; the year says how many visits and what they cost', go: { href: '#/bikes?tab=shop', where: 'Workshop, choose a bike: «Service book» under the order.' } },
    { text: 'The small receipt photo sits in front of the visit, an open refund says «refund open», and a missing photo has a «Photo» link', go: { href: '#/bikes?tab=shop', where: 'Workshop › «Service book» › Service book.' } },
    { text: '«Copy text» and «Share PDF» take the whole service book along, for the buyer when you sell the bike or for the warranty', go: { href: '#/bikes?tab=shop', where: 'Workshop › «Service book», the buttons at the end.' } },
  ],
  test: [
    'Open Workshop, choose a bike and tap «Service book» under the order.',
    'Look at the part «Serviceheft»: the visits by year with km, photo and amount.',
    'Tap «Text kopieren»: the text has a «Serviceheft 2026» part with the visits.',
  ],
  since: [],
  de: {
    'The service book of your bike': 'Das Serviceheft deines Velos',
    'The sheet «Warranty and receipts» now lists every workshop visit of a bike by year, with km, a small receipt photo and what the year cost, ready to print or share.': 'Das Blatt «Garantie und Belege» führt jetzt jeden Werkstattbesuch eines Velos nach Jahr auf, mit Kilometern, einem kleinen Belegfoto und dem, was das Jahr gekostet hat, bereit zum Drucken oder Teilen.',
    'Per year every visit stands there with the shop, the km, the work and the amount; the year says how many visits and what they cost': 'Pro Jahr steht jeder Besuch mit Werkstatt, Kilometern, Arbeit und Betrag da; das Jahr sagt, wie viele Besuche es waren und was sie gekostet haben',
    'Workshop, choose a bike: «Service book» under the order.': 'Werkstatt, ein Velo wählen: «Serviceheft» unter dem Auftrag.',
    'The small receipt photo sits in front of the visit, an open refund says «refund open», and a missing photo has a «Photo» link': 'Das kleine Belegfoto steht vor dem Besuch, eine offene Rückerstattung sagt «Rückerstattung offen», und bei einem fehlenden Foto gibt es den Link «Foto»',
    'Workshop › «Service book» › Service book.': 'Werkstatt › «Serviceheft» › Serviceheft.',
    '«Copy text» and «Share PDF» take the whole service book along, for the buyer when you sell the bike or for the warranty': '«Text kopieren» und «PDF teilen» nehmen das ganze Serviceheft mit, für den Käufer beim Verkauf oder für die Garantie',
    'Workshop › «Service book», the buttons at the end.': 'Werkstatt › «Serviceheft», die Knöpfe am Ende.',
    'Open Workshop, choose a bike and tap «Service book» under the order.': 'Öffne Werkstatt, wähle ein Velo und tippe unter dem Auftrag auf «Serviceheft».',
    'Look at the part «Serviceheft»: the visits by year with km, photo and amount.': 'Schau den Teil «Serviceheft» an: die Besuche nach Jahr mit Kilometern, Foto und Betrag.',
    'Tap «Text kopieren»: the text has a «Serviceheft 2026» part with the visits.': 'Tippe auf «Text kopieren»: der Text hat einen Teil «Serviceheft 2026» mit den Besuchen.',
  },
};
