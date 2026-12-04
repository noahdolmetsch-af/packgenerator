// «Tennis-Gutschein» (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): eine Tennisstunde per Link verschenken
export default {
  title: 'Give a tennis lesson as a voucher',
  lead: 'Make a voucher, send the link, and the person wishes a day and a time of day. You book the court and write back.',
  points: [
    { text: 'Open «Tennis › Vouchers» and tap «New voucher»: for whom, until when, a short message', go: 'f.tennisgutschein' },
    { text: 'The app prepares the message with the link; you send it yourself with WhatsApp or copy the link', go: { href: '#/me/tennis/gifts', steps: [{ text: 'Vouchers' }], where: 'Tennis › Vouchers, tap a voucher.' } },
    { text: 'When the person redeems it, a line appears on Today and under «Redeemed»: enter the time you booked and write back', go: { href: '#/me/tennis/gifts', steps: [{ text: 'Vouchers' }], where: 'Tennis › Vouchers, section «Redeemed».' } },
  ],
  small: [{ box: 'new', text: 'A voucher can be redeemed once and is not guessable' }, { box: 'new', text: '«Give a voucher» also sits on every tennis offer', go: null }],
  test: [
    'Open Tennis › Vouchers and tap «New voucher». Enter a name and tap «Create voucher»: the link and the prepared message appear.',
    'Open the link in a private window: the voucher shows with a form. Choose a place, a day at least two weeks ahead and a time of day, enter a made-up name and a phone number, and tap «Redeem voucher».',
    'Open the same link again: it says the voucher is redeemed. In the app, Today shows a line and Tennis › Vouchers shows the request: tap «Enter the time» and the message to the person is ready.',
  ],
  since: ['f.tennisgutschein'],
  de: {
    'Give a tennis lesson as a voucher': 'Verschenke eine Tennisstunde als Gutschein',
    'Make a voucher, send the link, and the person wishes a day and a time of day. You book the court and write back.': 'Erstelle einen Gutschein, schick den Link, und die Person wünscht Tag und Tageszeit. Du buchst den Platz und schreibst zurück.',
    'Open «Tennis › Vouchers» and tap «New voucher»: for whom, until when, a short message': 'Öffne «Tennis › Gutscheine» und tippe «Neuer Gutschein»: für wen, bis wann, eine kurze Nachricht',
    'The app prepares the message with the link; you send it yourself with WhatsApp or copy the link': 'Die App bereitet die Nachricht mit dem Link vor; du schickst sie selbst per WhatsApp oder kopierst den Link',
    'Tennis › Vouchers, tap a voucher.': 'Tennis › Gutscheine, tippe einen Gutschein an.',
    'When the person redeems it, a line appears on Today and under «Redeemed»: enter the time you booked and write back': 'Löst die Person ein, erscheint eine Zeile auf Heute und unter «Eingelöst»: trag den gebuchten Termin ein und schreib zurück',
    'Tennis › Vouchers, section «Redeemed».': 'Tennis › Gutscheine, Abschnitt «Eingelöst».',
    'A voucher can be redeemed once and is not guessable': 'Ein Gutschein ist einmal einlösbar und nicht erratbar',
    '«Give a voucher» also sits on every tennis offer': '«Gutschein verschenken» steht auch an jedem Tennis-Angebot',
    'Open Tennis › Vouchers and tap «New voucher». Enter a name and tap «Create voucher»: the link and the prepared message appear.': 'Öffne Tennis › Gutscheine und tippe «Neuer Gutschein». Gib einen Namen ein und tippe «Gutschein erstellen»: der Link und die vorbereitete Nachricht erscheinen.',
    'Open the link in a private window: the voucher shows with a form. Choose a place, a day at least two weeks ahead and a time of day, enter a made-up name and a phone number, and tap «Redeem voucher».': 'Öffne den Link in einem privaten Fenster: der Gutschein erscheint mit einem Formular. Wähle einen Ort, einen Tag mindestens zwei Wochen voraus und eine Tageszeit, gib einen erfundenen Namen und eine Telefonnummer ein und tippe «Gutschein einlösen».',
    'Open the same link again: it says the voucher is redeemed. In the app, Today shows a line and Tennis › Vouchers shows the request: tap «Enter the time» and the message to the person is ready.': 'Öffne denselben Link nochmals: er sagt, dass der Gutschein eingelöst ist. In der App zeigt Heute eine Zeile und Tennis › Gutscheine die Anfrage: tippe «Termin eintragen», dann ist die Nachricht an die Person bereit.',
  },
};
