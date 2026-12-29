// «Pflanzenpass und Mail klarer» (Noah «1-5a» 29.12.2026, Impeccable-Test der wenig geprüften Bereiche, Fund 4): leere Seite mit Knopf, Mail-Satz ohne Fachwort
export default {
  title: 'Plant passport and Mail say what to do',
  lead: 'The empty plant passport has a button «Add a plant», and Mail, Trello and Appointments say in plain words how to unlock this device.',
  points: [
    { text: 'Plant passport: without a plant, the page has the button «Add a plant» (it opens the window «Plant»)', go: { href: '#/calendar/pflanzen', steps: [{ sel: '[data-plant-add]' }], where: 'Shows on the empty plant passport, before you have a plant.' } },
    { text: 'Mail, Trello and Appointments: «unlock this device once» now says that it works through a Strava login, and what to tap', go: { href: '#/me/mail', steps: [{ text: 'Unlock this device (once)' }], where: 'Shows in Mail until this device is unlocked.' } },
  ],
  small: [{ box: 'new', text: 'The old path «Calendar › Remember › Plant» is gone from the empty plant passport' }],
  test: [
    'Open the plant passport without a plant: tap «Add a plant», name a plant, save.',
    'Open Ich › Mail on a device that is not unlocked: the text names the Strava login and the button.',
  ],
  since: [],
  de: {
    'Plant passport and Mail say what to do': 'Pflanzenpass und Mail sagen, was zu tun ist',
    'The empty plant passport has a button «Add a plant», and Mail, Trello and Appointments say in plain words how to unlock this device.': 'Der leere Pflanzenpass hat einen Knopf «Pflanze hinzufügen», und Mail, Trello und Termine sagen in einfachen Worten, wie du dieses Gerät freischaltest.',
    'Plant passport: without a plant, the page has the button «Add a plant» (it opens the window «Plant»)': 'Pflanzenpass: Ohne Pflanze hat die Seite den Knopf «Pflanze hinzufügen» (er öffnet das Fenster «Pflanze»)',
    'Mail, Trello and Appointments: «unlock this device once» now says that it works through a Strava login, and what to tap': 'Mail, Trello und Termine: «Dieses Gerät einmal freischalten» sagt jetzt, dass es über eine Strava-Anmeldung geht und was du antippst',
    'The old path «Calendar › Remember › Plant» is gone from the empty plant passport': 'Der alte Weg «Kalender › Merken › Pflanze» ist aus dem leeren Pflanzenpass weg',
    'Open the plant passport without a plant: tap «Add a plant», name a plant, save.': 'Öffne den Pflanzenpass ohne Pflanze: Tippe auf «Pflanze hinzufügen», gib einer Pflanze einen Namen und speichere.',
    'Open Ich › Mail on a device that is not unlocked: the text names the Strava login and the button.': 'Öffne Ich › Mail auf einem Gerät, das noch nicht freigeschaltet ist: Der Text nennt die Strava-Anmeldung und den Knopf.',
    'Shows on the empty plant passport, before you have a plant.': 'Steht im leeren Pflanzenpass, solange du noch keine Pflanze hast.',
    'Shows in Mail until this device is unlocked.': 'Steht in Mail, bis dieses Gerät freigeschaltet ist.',
  },
};
