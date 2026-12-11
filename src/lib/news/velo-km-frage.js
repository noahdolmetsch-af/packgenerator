// «Welches Velo, wie viele Kilometer?» (Noah 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen», Thread «App reagiert auf jeden Haken»)
export default {
  title: 'Which bike, how many km?',
  lead: 'After you tick a ride by hand, a free question asks which bike and how far. The km go into the ride ledger.',
  points: [
    { text: 'On the page «Done», a ride ticked by hand asks (freely) for the bike and the kilometers; the km count for that bike', go: { href: '#/flow/geschafft', steps: [{ sel: '[data-geschafft]' }] } },
    { text: '«Take back» removes the km again, also when you take the whole tick back', go: { href: '#/flow/geschafft', where: 'On the page «Done», under «How was it?», the row «Take back».' } },
  ],
  small: [],
  test: [
    'On Active tick «Cycling outdoors» by hand. The page «Done» opens.',
    'Under «How was it?» pick a bike, type 32 as the km and tap «Set»: «32 km on <bike> are in the ride ledger».',
    'Open the bike in Velos › Ride ledger: the ride of today is there. «Take back» on the page removes it again.',
  ],
  since: [],
  ohneBild: 'The row sits on the page after a tick; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'On the page «Done», under «How was it?», the row «Take back».': 'Auf der Seite «Geschafft», unter «Wie war es?», die Zeile «Zurücknehmen».',
    'Which bike, how many km?': 'Welches Velo, wie viele Kilometer?',
    'After you tick a ride by hand, a free question asks which bike and how far. The km go into the ride ledger.': 'Nach dem Abhaken einer Fahrt von Hand fragt die App freiwillig, welches Velo und wie weit. Die Kilometer kommen ins Fahrten-Buch.',
    'On the page «Done», a ride ticked by hand asks (freely) for the bike and the kilometers; the km count for that bike': 'Auf der Seite «Geschafft» fragt eine von Hand abgehakte Fahrt (freiwillig) nach Velo und Kilometern; die Kilometer zählen für dieses Velo',
    '«Take back» removes the km again, also when you take the whole tick back': '«Zurücknehmen» entfernt die Kilometer wieder, auch wenn du den ganzen Haken zurücknimmst',
    'On Active tick «Cycling outdoors» by hand. The page «Done» opens.': 'Hake auf Aktiv «Velo draussen» von Hand ab. Die Seite «Geschafft» öffnet sich.',
    'Under «How was it?» pick a bike, type 32 as the km and tap «Set»: «32 km on <bike> are in the ride ledger».': 'Wähle unter «Wie war es?» ein Velo, tippe 32 als Kilometer und «Setzen»: «32 km auf <Velo> stehen im Fahrten-Buch».',
    'Open the bike in Velos › Ride ledger: the ride of today is there. «Take back» on the page removes it again.': 'Öffne das Velo unter Velos › Fahrten-Buch: die Fahrt von heute steht dort. «Zurücknehmen» auf der Seite entfernt sie wieder.',
  },
};
