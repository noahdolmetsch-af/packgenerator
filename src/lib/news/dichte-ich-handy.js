// «Platz am Handy: Ich › Aufs Handy» (Noah «1-5a» 06.12.2026): the text stands beside the QR code on a phone
export default {
  title: 'To the phone: the text stands beside the code',
  lead: 'On a phone the code and its text stand side by side, so the page needs less height.',
  points: [
    { text: 'Me › To the phone: the QR code and its text stand side by side on a phone (about 110 px less height)', go: { href: '#/me/phone', where: 'Me › Data › To the phone (the scan card on top)' } },
  ],
  small: [],
  test: ['On a phone open Me › Data › To the phone: the QR code stands on the left, the text «Scan with the phone» beside it.', 'Make the window very narrow (under 340 px): the text goes below the code again.'],
  since: [],
  de: {
    'To the phone: the text stands beside the code': 'Aufs Handy: Der Text steht neben dem Code',
    'On a phone the code and its text stand side by side, so the page needs less height.': 'Am Handy stehen der Code und sein Text nebeneinander, die Seite braucht weniger Höhe.',
    'Me › To the phone: the QR code and its text stand side by side on a phone (about 110 px less height)': 'Ich › Aufs Handy: Der QR-Code und sein Text stehen am Handy nebeneinander (etwa 110 px weniger Höhe)',
    'Me › Data › To the phone (the scan card on top)': 'Ich › Daten › Aufs Handy (die Karte «Scannen» oben)',
    'On a phone open Me › Data › To the phone: the QR code stands on the left, the text «Scan with the phone» beside it.': 'Öffne am Handy Ich › Daten › Aufs Handy: Der QR-Code steht links, der Text «Mit dem Handy scannen» daneben.',
    'Make the window very narrow (under 340 px): the text goes below the code again.': 'Mach das Fenster sehr schmal (unter 340 px): Der Text steht wieder unter dem Code.',
  },
};
