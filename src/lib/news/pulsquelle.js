// Eine Pulsquelle pro Training und die graue Linie nur auf Wunsch (Noah 08.12.2026, Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'One pulse source for every workout',
  lead: 'A workout never mixes two pulse recordings. The pulse of the chest strap on your bike computer counts when it makes sense, otherwise the pulse of your watch, and a small line says which one you see.',
  points: [
    { text: 'Under the pulse curve a small line says where the pulse comes from, for example «Pulse: chest strap» or «Pulse: Fitbit»; when the first recording had holes, stayed flat or showed impossible values, the other one stands in and the line says why', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten: open a workout.' } },
    { text: 'The grey line of the last similar workout is hidden at first; the small button «Compare with last time» shows it', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten: open a workout of the watch.' } },
    { text: 'One table of your heart rate zones with minutes and percent for each zone, zone 2 marked, and one line «Easy · Tempo · Hard» that always adds up to 100 %; the highest pulse and the minutes in zone 2 stand on the card, in the list and where a workout has no distance', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten.' } },
  ],
  small: [],
  test: [
    'Open a ride that your bike computer recorded with a chest strap: under the pulse curve stands «Pulse: chest strap», and the zones come from that one recording only.',
    'Open a workout of your watch and look at the pulse curve: no grey line is there at first. Tap «Compare with last time»: the grey line and its value appear, a second tap hides them.',
  ],
  since: [],
  de: {
    'One pulse source for every workout': 'Eine Pulsquelle pro Training',
    'A workout never mixes two pulse recordings. The pulse of the chest strap on your bike computer counts when it makes sense, otherwise the pulse of your watch, and a small line says which one you see.': 'Ein Training mischt nie zwei Pulsaufzeichnungen. Der Puls vom Brustgurt am Fahrradcomputer zählt, wenn er sinnvoll ist, sonst der Puls deiner Uhr, und eine kleine Zeile sagt, welchen du siehst.',
    'Under the pulse curve a small line says where the pulse comes from, for example «Pulse: chest strap» or «Pulse: Fitbit»; when the first recording had holes, stayed flat or showed impossible values, the other one stands in and the line says why': 'Unter der Pulskurve sagt eine kleine Zeile, woher der Puls kommt, zum Beispiel «Puls: Brustgurt» oder «Puls: Fitbit»; hatte die erste Aufzeichnung Lücken, blieb flach oder zeigte unmögliche Werte, springt die andere ein und die Zeile nennt den Grund',
    'One table of your heart rate zones with minutes and percent for each zone, zone 2 marked, and one line «Easy · Tempo · Hard» that always adds up to 100 %; the highest pulse and the minutes in zone 2 stand on the card, in the list and where a workout has no distance': 'Eine Tabelle deiner Pulszonen mit Minuten und Prozent pro Zone, Zone 2 hervorgehoben, und eine Zeile «Locker · Tempo · Hart», die immer 100 % ergibt; der Höchstpuls und die Minuten in Zone 2 stehen auf der Karte, in der Liste und dort, wo ein Training keine Strecke hat',
    'Training › Aktivitäten.': 'Training › Aktivitäten.',
    'The grey line of the last similar workout is hidden at first; the small button «Compare with last time» shows it': 'Die graue Linie des letzten ähnlichen Trainings ist zuerst weg; der kleine Knopf «Mit letztem Mal vergleichen» zeigt sie',
    'Training › Aktivitäten: open a workout.': 'Training › Aktivitäten: ein Training öffnen.',
    'Training › Aktivitäten: open a workout of the watch.': 'Training › Aktivitäten: ein Training der Uhr öffnen.',
    'Open a ride that your bike computer recorded with a chest strap: under the pulse curve stands «Pulse: chest strap», and the zones come from that one recording only.': 'Öffne eine Fahrt, die dein Fahrradcomputer mit Brustgurt aufgezeichnet hat: Unter der Pulskurve steht «Puls: Brustgurt», und die Zonen kommen nur aus dieser einen Aufzeichnung.',
    'Open a workout of your watch and look at the pulse curve: no grey line is there at first. Tap «Compare with last time»: the grey line and its value appear, a second tap hides them.': 'Öffne ein Training deiner Uhr und schau auf die Pulskurve: Zuerst ist keine graue Linie da. Tippe auf «Mit letztem Mal vergleichen»: Die graue Linie und ihr Wert erscheinen, ein zweiter Tipp blendet sie aus.',
  },
};
