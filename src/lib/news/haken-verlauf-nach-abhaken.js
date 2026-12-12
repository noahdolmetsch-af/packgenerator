// «Haken-Verlauf nach dem Abhaken» (Noah 09.12.2026 13:16 «Haken verlauf als link, nachdem man eine aktität abhehakt hat (optionaler absprung)», «b» 13:18)
export default {
  title: 'From a tick straight to your tick history',
  lead: 'After a tick the message has a second link «Tick history»: it opens Auswerten › Woche right at the card.',
  points: [
    { text: 'The message after a tick offers «Tick history» next to «What you did»; nothing jumps by itself', go: { href: '#/auswerten/woche?teil=verlauf', steps: [{ sel: '[data-haken-verlauf]' }] } },
  ],
  small: [],
  test: [
    'On Heute tick an activity: the message at the bottom shows «As next» with «What you did» and «Tick history».',
    'Tap «Tick history»: Auswerten › Woche opens, the card «Tick history» is open and the page stands on it, with today ticked.',
  ],
  since: [],
  ohneBild: 'The link sits in the message after a tick, which shows only for a few seconds after a tap; the picture tool opens pages without ticking. Test AN-3 (tests/e2e/abhaken-naechstes.spec.js) takes the screenshots.',
  de: {
    'From a tick straight to your tick history': 'Vom Haken direkt zum Haken-Verlauf',
    'After a tick the message has a second link «Tick history»: it opens Auswerten › Woche right at the card.': 'Nach dem Abhaken hat die Meldung einen zweiten Link «Haken-Verlauf»: er öffnet Auswerten › Woche direkt bei der Karte.',
    'The message after a tick offers «Tick history» next to «What you did»; nothing jumps by itself': 'Die Meldung nach dem Abhaken bietet «Haken-Verlauf» neben «Was du geschafft hast»; nichts springt von selbst',
    'On Heute tick an activity: the message at the bottom shows «As next» with «What you did» and «Tick history».': 'Hake auf Heute eine Aktivität ab: die Meldung unten zeigt «Als Nächstes» mit «Was du geschafft hast» und «Haken-Verlauf».',
    'Tap «Tick history»: Auswerten › Woche opens, the card «Tick history» is open and the page stands on it, with today ticked.': 'Tippe auf «Haken-Verlauf»: Auswerten › Woche öffnet sich, die Karte «Haken-Verlauf» ist offen und die Seite steht dort, mit dem heutigen Haken.',
  },
};
