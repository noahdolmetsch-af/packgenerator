// «La Gloria live durchgeklickt» (Noah 29.12.2026 «löse alle probleme», «4a 5a»): Paket 3, späte Anmeldung und doppelte Dinge auf der Packliste.
export default {
  title: 'A late entry is no failure, and doubles are found',
  lead: 'Steps and papers whose day lay before you put the race into the app count from today, and the packing list finds the same thing under different names.',
  points: [
    {
      text: 'A race you put into the app late: steps of the bike countdown and papers whose day lay before that count «from today» instead of «overdue»',
      go: { href: '#/racecheck' },
    },
    {
      text: 'The packing list finds the same thing under different names («Spare tube», «Spare tube #2», «Latex spare tube») and offers to merge them, with Undo',
      go: { href: '#/pack' },
    },
  ],
  small: [],
  test: [
    'Open the check of a race that you put into the app a few weeks before the start (Plan races in detail): the bike countdown says «You put this race into the app after the days of … steps» and the steps count from today.',
    'Open the packing list of a bike trip with «Spare tube» and «Spare tube #2»: the line «… pieces twice on the list» offers «Merge»; a power bank of 10,000 mAh next to one of 20,000 stays apart.',
  ],
  since: [],
  de: {
    'A late entry is no failure, and doubles are found': 'Eine späte Anmeldung ist kein Versäumnis, und Doppelte werden gefunden',
    'Steps and papers whose day lay before you put the race into the app count from today, and the packing list finds the same thing under different names.': 'Schritte und Papierkram, deren Tag vor dem Eintragen des Rennens lag, zählen ab heute, und die Packliste findet dasselbe Teil unter verschiedenen Namen.',
    'A race you put into the app late: steps of the bike countdown and papers whose day lay before that count «from today» instead of «overdue»': 'Ein Rennen, das du spät eingetragen hast: Schritte des Velo-Countdowns und Papierkram, deren Tag davor lag, zählen «ab heute» statt «überfällig»',
    'The packing list finds the same thing under different names («Spare tube», «Spare tube #2», «Latex spare tube») and offers to merge them, with Undo': 'Die Packliste findet dasselbe Teil unter verschiedenen Namen («Ersatzschlauch», «Ersatzschlauch #2», «Latex-Ersatzschlauch») und bietet an, sie zusammenzuführen, mit Rückgängig',
    'Open the check of a race that you put into the app a few weeks before the start (Plan races in detail): the bike countdown says «You put this race into the app after the days of … steps» and the steps count from today.': 'Den Check eines Rennens öffnen, das du ein paar Wochen vor dem Start eingetragen hast (Rennen detailliert planen): Der Velo-Countdown sagt «Du hast dieses Rennen erst nach den Tagen von … Schritten eingetragen», und die Schritte zählen ab heute.',
    'Open the packing list of a bike trip with «Spare tube» and «Spare tube #2»: the line «… pieces twice on the list» offers «Merge»; a power bank of 10,000 mAh next to one of 20,000 stays apart.': 'Die Packliste einer Velotour mit «Ersatzschlauch» und «Ersatzschlauch #2» öffnen: Die Zeile «… Teile doppelt auf der Liste» bietet «Zusammenführen» an; eine Powerbank mit 10’000 mAh neben einer mit 20’000 bleibt getrennt.',
  },
};
