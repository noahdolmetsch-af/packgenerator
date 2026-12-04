// «Tennis-Gutschein» (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»)
export default {
  features: [
    { id: 'f.tennisgutschein', group: 'active', title: 'Tennis voucher', text: 'Give a tennis lesson as a voucher: you make it, send the link yourself, and the person redeems it once and wishes a day and a time of day. The request lands on Today and in your list; you book the court, enter the time and write back.', href: '#/me/tennis/gifts', words: 'gutschein tennis stunde schenken geschenk link einlösen wunschtag tageszeit platz buchen anfrage lektion voucher gift lesson redeem wish geburtstag weihnachten', moment: 'alltag' },
  ],
  howto: { 'f.tennisgutschein': ['Open Tennis › Vouchers and tap «New voucher».', 'Send the link with WhatsApp or copy it.', 'When the person redeems it, book the court and enter the time.'] },
  handbook: {
    'f.tennisgutschein': {
      on: 'Needs an offer for lessons (Tennis › Offers).',
      steps: ['Open Tennis › Vouchers, tap «New voucher»: for whom, until when, a message.', 'Send the prepared message with WhatsApp or copy the link.', 'When it is redeemed, book the court, tap «Enter the time» and write back.'],
      example: 'Example: Lea wishes a Saturday afternoon; you book 15:00 and send her the time.',
    },
  },
  home: { 'f.tennisgutschein': '#/me/tennis/gifts' },
};
