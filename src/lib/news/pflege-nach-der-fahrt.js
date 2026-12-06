// «Pflege nach der Fahrt» (Noah 06.12.2026 «1a 2a 3a 4a 5a»): after a wet, dirty or long tour the tour page says what the bike could use
export default {
  title: 'Care after the ride',
  lead: 'After a wet, dirty or long tour the tour page tells you what the bike could use now.',
  points: [
    { text: 'A quiet line «For the bike afterwards» below the numbers of a tour: dry and oil the chain, wash the bike, look at tyres and bolts', go: { href: '#/trips', where: 'Open a tour of the last two weeks under Tours; it shows when the ride was wet, dirty or long.' } },
    { text: '«Done: bike cared for» saves the care in Bike care, «It was dirty» marks a ride; both can be undone', go: { href: '#/trips', where: 'On the tour page, in the overview.' } },
  ],
  small: [{ box: 'new', text: 'From when a tour counts as long is yours to set (100 km or 4 hours to start with)', go: { href: '#/bikes?tab=care&view=wear', where: 'Bikes › Care › a bike › «Wear» › «Reminders».' } }],
  test: [
    'Open a tour of the last two weeks and tap «It was dirty»: the line says «Dirty: wash the bike, clean and oil the chain.»',
    'Tap «Done: bike cared for»: the line says that the chain has been cared for. «Undo» in the message takes it back.',
  ],
  since: ['f.afterride'],
  de: {
    'Care after the ride': 'Pflege nach der Fahrt',
    'After a wet, dirty or long tour the tour page tells you what the bike could use now.': 'Nach einer nassen, schmutzigen oder langen Tour sagt die Tour-Seite, was das Velo jetzt brauchen kann.',
    'A quiet line «For the bike afterwards» below the numbers of a tour: dry and oil the chain, wash the bike, look at tyres and bolts': 'Eine ruhige Zeile «Danach fürs Velo» unter den Zahlen einer Tour: Kette trocknen und ölen, Velo waschen, Reifen und Schrauben ansehen',
    'Open a tour of the last two weeks under Tours; it shows when the ride was wet, dirty or long.': 'Unter Touren eine Tour der letzten zwei Wochen öffnen; die Zeile erscheint, wenn die Fahrt nass, schmutzig oder lang war.',
    '«Done: bike cared for» saves the care in Bike care, «It was dirty» marks a ride; both can be undone': '«Gemacht: Velo gepflegt» speichert die Pflege in der Velopflege, «Es war schmutzig» markiert eine Fahrt; beides lässt sich zurücknehmen',
    'On the tour page, in the overview.': 'Auf der Tour-Seite, in der Übersicht.',
    'From when a tour counts as long is yours to set (100 km or 4 hours to start with)': 'Ab wann eine Tour als lang gilt, stellst du selbst ein (zu Beginn 100 km oder 4 Stunden)',
    'Bikes › Care › a bike › «Wear» › «Reminders».': 'Velos › Pflege › ein Velo › «Verschleiss» › «Erinnerungen».',
    'Open a tour of the last two weeks and tap «It was dirty»: the line says «Dirty: wash the bike, clean and oil the chain.»': 'Eine Tour der letzten zwei Wochen öffnen und «Es war schmutzig» tippen: die Zeile sagt «Schmutzig: das Velo waschen, die Kette reinigen und ölen.»',
    'Tap «Done: bike cared for»: the line says that the chain has been cared for. «Undo» in the message takes it back.': '«Gemacht: Velo gepflegt» tippen: die Zeile sagt, dass die Kette gepflegt wurde. «Rückgängig» in der Meldung nimmt es zurück.',
  },
};
