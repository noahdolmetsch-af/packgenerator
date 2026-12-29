// «Pause ist keine Lücke, Vergleich mit der echten Uhr» (Noah «1a 2a» 29.12.2026, Thread «Heutige Doppel-Aufzeichnung genau analysieren»)
export default {
  title: 'A stop is no hole in the pulse, and the watch is compared fairly',
  lead: 'On the page of a ride the chest strap stays, even when your bike computer stood still for a while, and the Fitbit card compares with the watch\u2019s own recording.',
  points: [
    {
      text: 'A ride with a long stop (for example a coffee break with the timer stopped) keeps the pulse of the chest strap on its page, the same as on Today and in All activities; before, the stop counted as a hole and the page switched to the watch',
      go: { href: '#/flow/alle' },
    },
    {
      text: '«Fitbit recorded this ride too» compares with the watch\u2019s own workout, not with the ride that Google Health holds again as a workout, and counts its pulse only for the ride minutes the watch recorded',
      go: { href: '#/flow/alle' },
    },
    {
      text: '«Recovery» after a ride stands only when the watch\u2019s recording ended about when the ride ended',
      go: { href: '#/flow/alle' },
    },
  ],
  test: [
    'Open All activities and pick a ride with a Garmin bike computer that had a long stop: the heart rate at the top, the zones and the line «Pulse: chest strap» all come from the strap.',
    'On the same page the card «Fitbit recorded this ride too» names the watch\u2019s own pulse and says for how many ride minutes it counts.',
  ],
  since: [],
  de: {
    'A stop is no hole in the pulse, and the watch is compared fairly': 'Eine Pause ist keine Pulslücke, und die Uhr wird fair verglichen',
    'On the page of a ride the chest strap stays, even when your bike computer stood still for a while, and the Fitbit card compares with the watch\u2019s own recording.': 'Auf der Seite einer Fahrt bleibt der Brustgurt, auch wenn dein Velocomputer eine Weile stillstand, und die Fitbit-Karte vergleicht mit der eigenen Aufzeichnung der Uhr.',
    'A ride with a long stop (for example a coffee break with the timer stopped) keeps the pulse of the chest strap on its page, the same as on Today and in All activities; before, the stop counted as a hole and the page switched to the watch': 'Eine Fahrt mit langer Pause (zum Beispiel ein Kaffeehalt mit angehaltenem Timer) behält auf ihrer Seite den Puls des Brustgurts, gleich wie auf Heute und in Alle Aktivitäten; vorher zählte die Pause als Lücke, und die Seite wechselte zur Uhr',
    '«Fitbit recorded this ride too» compares with the watch\u2019s own workout, not with the ride that Google Health holds again as a workout, and counts its pulse only for the ride minutes the watch recorded': '«Fitbit hat diese Fahrt auch aufgezeichnet» vergleicht mit dem eigenen Training der Uhr, nicht mit der Fahrt, die Google Health nochmals als Training führt, und zählt ihren Puls nur für die Fahrminuten, die die Uhr aufgezeichnet hat',
    '«Recovery» after a ride stands only when the watch\u2019s recording ended about when the ride ended': '«Erholung» nach einer Fahrt steht nur, wenn die Aufzeichnung der Uhr etwa mit der Fahrt endete',
    'Open All activities and pick a ride with a Garmin bike computer that had a long stop: the heart rate at the top, the zones and the line «Pulse: chest strap» all come from the strap.': 'Öffne Alle Aktivitäten und wähle eine Fahrt mit Garmin-Velocomputer und langer Pause: der Puls oben, die Zonen und die Zeile «Puls: Brustgurt» kommen alle vom Brustgurt.',
    'On the same page the card «Fitbit recorded this ride too» names the watch\u2019s own pulse and says for how many ride minutes it counts.': 'Auf derselben Seite nennt die Karte «Fitbit hat diese Fahrt auch aufgezeichnet» den eigenen Puls der Uhr und sagt, für wie viele Fahrminuten er zählt.',
  },
};
