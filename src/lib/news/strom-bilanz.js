// «Strom-Bilanz» (Noah «1-5a» 01.01.2027, Idee B im Thread «Neue Ideen für die App gemeinsam entwickeln»)
export default {
  title: 'Does the power last?',
  lead: 'Packing now has one closed line about power: lights, bike computer and phone against your power bank.',
  points: [
    { text: 'The line «Power for 3 days: enough, spare about 2 phone charges» opens a small table in mAh', go: { href: '#/pack?charge', where: 'Packing › under «Enough for the tour?» › the line «Power for …» (it shows when the tour has devices).' } },
    { text: 'Only when it does not last, the line turns orange, says how much is missing and offers «Plan a socket» or a small power bank', go: { href: '#/pack?charge', where: 'Packing › the orange line «Power for …: about … missing», open by itself.' } },
    { text: 'The phone is counted from your own rides: the arrival report keeps how much battery a ride took', go: { href: '#/gear/power', where: 'Gear › Power: the phone row says «… % an hour, from your rides» once a ride has been measured.' } },
  ],
  small: [{ box: 'new', text: 'The dark hours of the tour now count in Gear › Power as well, not only one hour a day' }],
  test: [
    'Open a tour with a phone, a light, a bike computer and a power bank on the packing list and look under «Enough for the tour?»: a closed line «Power for … days».',
    'Tap the line: the table shows what each device needs, what its own battery gives and what comes from the power bank.',
    'Give the tour more days without a socket: the line turns orange and stands open with «Plan a socket». Tap it, then «Undo».',
  ],
  since: [],
  de: {
    'Does the power last?': 'Reicht der Strom?',
    'Packing now has one closed line about power: lights, bike computer and phone against your power bank.': 'Packen hat jetzt eine zugeklappte Zeile zum Strom: Licht, Velocomputer und Handy gegen deine Powerbank.',
    'The line «Power for 3 days: enough, spare about 2 phone charges» opens a small table in mAh': 'Die Zeile «Strom für 3 Tage: reicht, Reserve etwa 2 Handy-Ladungen» öffnet eine kleine Tabelle in mAh',
    'Packing › under «Enough for the tour?» › the line «Power for …» (it shows when the tour has devices).': 'Packen › unter «Reicht es für die Tour?» › die Zeile «Strom für …» (sie erscheint, wenn die Tour Geräte hat).',
    'Only when it does not last, the line turns orange, says how much is missing and offers «Plan a socket» or a small power bank': 'Nur wenn es nicht reicht, wird die Zeile orange, sagt, wie viel fehlt, und bietet «Steckdose einplanen» oder eine kleine Powerbank an',
    'Packing › the orange line «Power for …: about … missing», open by itself.': 'Packen › die orange Zeile «Strom für …: es fehlen etwa …», von selbst offen.',
    'The phone is counted from your own rides: the arrival report keeps how much battery a ride took': 'Das Handy wird nach deinen eigenen Fahrten gerechnet: Der Ankunfts-Bericht merkt sich, wie viel Akku eine Fahrt gebraucht hat',
    'Gear › Power: the phone row says «… % an hour, from your rides» once a ride has been measured.': 'Material › Strom: Die Zeile des Handys sagt «… % je Stunde, aus deinen Fahrten», sobald eine Fahrt gemessen wurde.',
    'The dark hours of the tour now count in Gear › Power as well, not only one hour a day': 'Die dunklen Stunden der Tour zählen jetzt auch in Material › Strom, nicht nur eine Stunde am Tag',
    'Open a tour with a phone, a light, a bike computer and a power bank on the packing list and look under «Enough for the tour?»: a closed line «Power for … days».': 'Öffne eine Tour mit Handy, Licht, Velocomputer und Powerbank auf der Packliste und schau unter «Reicht es für die Tour?»: eine zugeklappte Zeile «Strom für … Tage».',
    'Tap the line: the table shows what each device needs, what its own battery gives and what comes from the power bank.': 'Tippe die Zeile: Die Tabelle zeigt, was jedes Gerät braucht, was sein eigener Akku gibt und was aus der Powerbank kommt.',
    'Give the tour more days without a socket: the line turns orange and stands open with «Plan a socket». Tap it, then «Undo».': 'Gib der Tour mehr Tage ohne Steckdose: Die Zeile wird orange und steht offen mit «Steckdose einplanen». Tippe darauf, dann «Rückgängig».',
  },
};
