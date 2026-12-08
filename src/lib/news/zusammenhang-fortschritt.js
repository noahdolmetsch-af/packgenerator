// «Zusammenhänge: wie weit» (Noah «1-5a» 07.12.2026, thread «App-Aufbau als Übersicht zeigen»): before 20 times a thin bar shows the progress
export default {
  title: 'How far «What goes together» is',
  lead: 'Before a line has enough behind it, it now says «6 of 20 times» and shows a thin bar.',
  points: [
    { text: 'Instead of «14 more times to go», the card says «After meditation: deep sleep. 6 of 20 times.» with a bar that fills up', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-zusammenhang]' }], where: 'Auswerten › Week, the card «What goes together in your days» (only when you ticked a sauna, a meditation or the like).' } },
  ],
  small: [{ box: 'new', text: 'From 20 times on nothing changes: the line says what it found, with how sure it is' }],
  test: [
    'Open Auswerten › Week and scroll to «What goes together in your days».',
    'A line for a ritual with fewer than 20 times shows «n of 20 times» and a thin bar.',
  ],
  since: [],
  de: {
    'How far «What goes together» is': 'Wie weit «Was zusammenpasst» ist',
    'Before a line has enough behind it, it now says «6 of 20 times» and shows a thin bar.': 'Solange eine Zeile noch nicht genug Daten hat, sagt sie jetzt «6 von 20 Malen» und zeigt einen schmalen Balken.',
    'Instead of «14 more times to go», the card says «After meditation: deep sleep. 6 of 20 times.» with a bar that fills up': 'Statt «Noch 14 Mal» steht auf der Karte «Nach Meditation: Tiefschlaf. 6 von 20 Malen.» mit einem Balken, der sich füllt',
    'Auswerten › Week, the card «What goes together in your days» (only when you ticked a sauna, a meditation or the like).': 'Auswerten › Woche, die Karte «Was in deinen Tagen zusammenpasst» (nur wenn du eine Sauna, eine Meditation oder Ähnliches abgehakt hast).',
    'From 20 times on nothing changes: the line says what it found, with how sure it is': 'Ab 20 Malen ändert sich nichts: Die Zeile sagt, was sie gefunden hat, und wie sicher es ist',
    'Open Auswerten › Week and scroll to «What goes together in your days».': 'Öffne Auswerten › Woche und scrolle zu «Was in deinen Tagen zusammenpasst».',
    'A line for a ritual with fewer than 20 times shows «n of 20 times» and a thin bar.': 'Eine Zeile zu einem Ritual mit weniger als 20 Malen zeigt «n von 20 Malen» und einen schmalen Balken.',
  },
};
