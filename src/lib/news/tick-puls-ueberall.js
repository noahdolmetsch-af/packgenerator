// «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026, Thread «Detaillierten Pulsverlauf überall zeigen»)
export default {
  title: 'The pulse of your watch for every tick',
  lead: 'A meditation, yoga or sauna with a duration now shows its pulse, and the app fetches it by itself.',
  points: [
    {
      text: 'The page «Done» of a ticked activity with a duration shows the pulse of your watch: average, highest, lowest and the whole course as a line (a meditation of the timer shows its full pulse card)',
      go: { href: '#/flow/alle' },
    },
    {
      text: 'In «All activities» the column «Ø pulse» is filled for ticked things too, for example Meditation, Yoga, Sauna or a walk with a duration',
      go: { href: '#/flow/alle' },
    },
    {
      text: 'The app fetches the pulse of the last days by itself when Today opens (at most every ten minutes, only with a watch that gave data lately); you no longer have to open the session first',
      go: { href: '#/' },
    },
  ],
  test: [
    'Tick Yoga on Today, then on the page «Done» tap «30 min»: below «This time» the card «Pulse» shows what the watch measured in those 30 minutes (once the watch has synced).',
    'Open All activities: the row of the yoga tick has an «Ø pulse» now, and so has every meditation.',
    'Open Today a few minutes after a meditation and open the session later: its pulse is already there.',
  ],
  since: [],
  de: {
    'The pulse of your watch for every tick': 'Der Puls deiner Uhr zu jedem Haken',
    'A meditation, yoga or sauna with a duration now shows its pulse, and the app fetches it by itself.': 'Eine Meditation, Yoga oder Sauna mit Dauer zeigt jetzt ihren Puls, und die App holt ihn selbst.',
    'The page «Done» of a ticked activity with a duration shows the pulse of your watch: average, highest, lowest and the whole course as a line (a meditation of the timer shows its full pulse card)': 'Die Seite «Geschafft» einer abgehakten Aktivität mit Dauer zeigt den Puls deiner Uhr: im Schnitt, am höchsten, am tiefsten und den ganzen Verlauf als Linie (eine Meditation mit dem Timer zeigt ihre volle Pulskarte)',
    'In «All activities» the column «Ø pulse» is filled for ticked things too, for example Meditation, Yoga, Sauna or a walk with a duration': 'In «Alle Aktivitäten» ist die Spalte «Ø Puls» auch bei abgehakten Dingen gefüllt, zum Beispiel bei Meditation, Yoga, Sauna oder einem Spaziergang mit Dauer',
    'The app fetches the pulse of the last days by itself when Today opens (at most every ten minutes, only with a watch that gave data lately); you no longer have to open the session first': 'Die App holt den Puls der letzten Tage selbst, wenn Heute sich öffnet (höchstens alle zehn Minuten, nur mit einer Uhr, die zuletzt Daten geliefert hat); du musst die Sitzung nicht mehr zuerst öffnen',
    'Tick Yoga on Today, then on the page «Done» tap «30 min»: below «This time» the card «Pulse» shows what the watch measured in those 30 minutes (once the watch has synced).': 'Hake Yoga auf Heute ab und tippe auf der Seite «Geschafft» auf «30 min»: unter «Dieses Mal» zeigt die Karte «Puls», was die Uhr in diesen 30 Minuten gemessen hat (sobald die Uhr abgeglichen hat).',
    'Open All activities: the row of the yoga tick has an «Ø pulse» now, and so has every meditation.': 'Öffne Alle Aktivitäten: die Zeile des Yoga-Hakens hat jetzt einen «Ø Puls», und jede Meditation auch.',
    'Open Today a few minutes after a meditation and open the session later: its pulse is already there.': 'Öffne Heute einige Minuten nach einer Meditation und öffne die Sitzung später: ihr Puls ist schon da.',
  },
};
