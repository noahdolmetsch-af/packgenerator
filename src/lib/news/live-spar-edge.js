// «Live-Karte: Spar-Anzeige, Pulszone, Strecke an den Edge» (Noah «1b 2a 3a 4b 5a» 09.12.2026, aufgehoben 12.12.2026)
export default {
  title: 'Live map: quiet screen, pulse zone, route to the Edge',
  lead: 'On the ride the screen can turn black and show only the turn and your pulse, the pulse tile shows its zone, and the route goes to the Edge.',
  points: [
    { text: 'New option «Quiet screen»: after 2 minutes without a touch the screen turns black and shows only the next turn, your pulse and your speed', go: { href: '#/live', where: 'On the Live map during a ride: Options › «Quiet screen», then do not touch the phone for 2 minutes.' } },
    { text: 'The pulse tile on top has a small dot in the colour of your zone', go: { href: '#/live', where: 'On the Live map during a ride with a pulse belt connected, once your max heart rate stands in «Your zones» of the data pages.' } },
    { text: 'The card «Ready for the ride?» has «Send to the Edge»: one course with the places and every turn', go: { href: '#/live', where: 'On the Live map before the start of a tour with a route: the card «Ready for the ride?».' } },
  ],
  small: [{ box: 'new', text: 'The quiet screen comes back to the map with one touch, and a warning brings it back by itself' }],
  test: [
    'Open the Live map, choose Options › «Quiet screen» and start a ride.',
    'Leave the phone alone for 2 minutes: the screen turns black with the next turn, your pulse and your speed.',
    'Touch the screen: the map comes back.',
    'Before a ride with a route open «Ready for the ride?» and tap «Send to the Edge».',
  ],
  ohneBild: 'The lines have no fixed place (they show during a ride or before a start with a route); the pictures of the pull request show them.',
  since: [],
  de: {
    'Live map: quiet screen, pulse zone, route to the Edge': 'Live-Karte: Spar-Anzeige, Pulszone, Strecke an den Edge',
    'On the ride the screen can turn black and show only the turn and your pulse, the pulse tile shows its zone, and the route goes to the Edge.': 'Auf der Fahrt kann der Bildschirm schwarz werden und nur die Abzweigung und deinen Puls zeigen, die Pulskachel zeigt ihre Zone, und die Strecke geht an den Edge.',
    'New option «Quiet screen»: after 2 minutes without a touch the screen turns black and shows only the next turn, your pulse and your speed': 'Neue Option «Spar-Anzeige»: Nach 2 Minuten ohne Berührung wird der Bildschirm schwarz und zeigt nur die nächste Abzweigung, deinen Puls und dein Tempo',
    'On the Live map during a ride: Options › «Quiet screen», then do not touch the phone for 2 minutes.': 'In der Live-Karte während einer Fahrt: Optionen › «Spar-Anzeige», dann das Handy 2 Minuten nicht berühren.',
    'The pulse tile on top has a small dot in the colour of your zone': 'Die Pulskachel oben hat einen kleinen Punkt in der Farbe deiner Zone',
    'On the Live map during a ride with a pulse belt connected, once your max heart rate stands in «Your zones» of the data pages.': 'In der Live-Karte während einer Fahrt mit verbundenem Pulsgurt, sobald dein Maximalpuls in «Deine Zonen» der Datenseiten steht.',
    'The card «Ready for the ride?» has «Send to the Edge»: one course with the places and every turn': 'Die Karte «Bereit für unterwegs?» hat «An den Edge schicken»: ein Kurs mit den Orten und jeder Abzweigung',
    'On the Live map before the start of a tour with a route: the card «Ready for the ride?».': 'In der Live-Karte vor dem Start einer Tour mit Strecke: die Karte «Bereit für unterwegs?».',
    'The quiet screen comes back to the map with one touch, and a warning brings it back by itself': 'Die Spar-Anzeige geht mit einer Berührung zurück zur Karte, und eine Warnung bringt die Karte von selbst zurück',
    'Open the Live map, choose Options › «Quiet screen» and start a ride.': 'Öffne die Live-Karte, wähle Optionen › «Spar-Anzeige» und starte eine Fahrt.',
    'Leave the phone alone for 2 minutes: the screen turns black with the next turn, your pulse and your speed.': 'Lass das Handy 2 Minuten in Ruhe: Der Bildschirm wird schwarz und zeigt die nächste Abzweigung, deinen Puls und dein Tempo.',
    'Touch the screen: the map comes back.': 'Berühre den Bildschirm: Die Karte kommt zurück.',
    'Before a ride with a route open «Ready for the ride?» and tap «Send to the Edge».': 'Öffne vor einer Fahrt mit Strecke «Bereit für unterwegs?» und tippe auf «An den Edge schicken».',
  },
};
