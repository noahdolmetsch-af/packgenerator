// «Fahrt pausieren und später fortsetzen» (Noah 17.12.2026): Pause bis später, Karte «Angefangene Fahrt» mit Fortsetzen, Beenden und Verwerfen
export default {
  title: 'Pause a ride and go on later',
  lead: 'A ride you began is yours to steer: put it aside for later, go on, end it or discard it.',
  points: [
    { text: 'In your own pause on the live map, «Pause until later» lets the phone sleep and the app close; the ride waits until you go on', go: { href: '#/live', where: 'Shows on the live map during a ride: tap the pause button, then «Pause until later».' } },
    { text: 'A ride that is open but not running shows as «A ride you began» on the live map, with «Resume», «End» and «Discard this ride»', go: { href: '#/live', where: 'Shows on the live map when a ride is waiting: after «Pause until later», or after the app was closed in the middle of a ride.' } },
  ],
  small: [{ box: 'new', text: 'The line «Where you left off» on Today says «Ride paused since …» or «Ride not ended …» instead of «running»', go: 'f.live' }],
  test: [
    'On the live map start a ride, tap the pause button and then «Pause until later»: the map closes and the ride waits.',
    'Open the live map again: the card «A ride you began» shows the km and the riding time. «Resume» takes the ride up again; the time of the pause does not count.',
    'Try «End» (it is kept in Trips) and «Discard this ride» (asks first, then offers Undo).',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop, computer) show the pause band and the card «A ride you began».',
  since: [],
  de: {
    'Pause a ride and go on later': 'Fahrt pausieren und später fortsetzen',
    'A ride you began is yours to steer: put it aside for later, go on, end it or discard it.': 'Eine angefangene Fahrt steuerst du selbst: beiseitelegen, fortsetzen, beenden oder verwerfen.',
    'In your own pause on the live map, «Pause until later» lets the phone sleep and the app close; the ride waits until you go on': 'In deiner eigenen Pause auf der Live-Karte lässt «Pause bis später» das Handy schlafen und die App schliessen; die Fahrt wartet, bis du sie fortsetzt',
    'Shows on the live map during a ride: tap the pause button, then «Pause until later».': 'Steht auf der Live-Karte während einer Fahrt: tippe auf den Pause-Knopf und dann auf «Pause bis später».',
    'A ride that is open but not running shows as «A ride you began» on the live map, with «Resume», «End» and «Discard this ride»': 'Eine Fahrt, die offen ist, aber nicht läuft, steht auf der Live-Karte als «Eine Fahrt, die du angefangen hast», mit «Fortsetzen», «Beenden» und «Fahrt verwerfen»',
    'Shows on the live map when a ride is waiting: after «Pause until later», or after the app was closed in the middle of a ride.': 'Steht auf der Live-Karte, wenn eine Fahrt wartet: nach «Pause bis später» oder wenn die App mitten in einer Fahrt geschlossen wurde.',
    'The line «Where you left off» on Today says «Ride paused since …» or «Ride not ended …» instead of «running»': 'Die Zeile «Weiter, wo du warst» auf Heute sagt «Fahrt pausiert seit …» oder «Fahrt nicht beendet …» statt «läuft»',
    'On the live map start a ride, tap the pause button and then «Pause until later»: the map closes and the ride waits.': 'Starte auf der Live-Karte eine Fahrt, tippe auf den Pause-Knopf und dann auf «Pause bis später»: die Karte schliesst sich und die Fahrt wartet.',
    'Open the live map again: the card «A ride you began» shows the km and the riding time. «Resume» takes the ride up again; the time of the pause does not count.': 'Öffne die Live-Karte wieder: die Karte «Eine Fahrt, die du angefangen hast» zeigt km und Fahrzeit. «Fortsetzen» nimmt die Fahrt wieder auf; die Zeit der Pause zählt nicht.',
    'Try «End» (it is kept in Trips) and «Discard this ride» (asks first, then offers Undo).': 'Probiere «Beenden» (sie bleibt in Touren) und «Fahrt verwerfen» (fragt zuerst, bietet dann Rückgängig).',
    'The pictures of the pull request (phone, laptop, computer) show the pause band and the card «A ride you began».': 'Die Bilder des Pull Requests (Handy, Laptop, Computer) zeigen das Pausenband und die Karte «Eine Fahrt, die du angefangen hast».',
  },
};
