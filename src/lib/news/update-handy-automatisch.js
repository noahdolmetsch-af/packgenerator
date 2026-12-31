// «Updates auf dem Handy automatisch laden» (Noah 31.12.2026): the new version is stored while the app rests
export default {
  title: 'New versions arrive on the phone by themselves',
  lead: 'The app now fetches a new version while it rests, so it is ready when you come back.',
  points: [
    { text: 'Leave the app for two minutes or more: the new version is already there when you come back', go: { href: '#/me', where: 'Me › Help › Version, the row «Version … on this device».' } },
  ],
  small: [{ box: 'new', text: 'The version row says so when playing or a ride holds the new version back' }],
  test: [
    'Open the app, switch the screen off for two minutes, open it again without tapping anything.',
    'Open Me › Help › Version: the number is the newest one.',
  ],
  since: [],
  de: {
    'New versions arrive on the phone by themselves': 'Neue Versionen kommen am Handy von selbst',
    'The app now fetches a new version while it rests, so it is ready when you come back.': 'Die App holt eine neue Version jetzt, solange sie ruht, damit sie bereit ist, wenn du zurückkommst.',
    'Leave the app for two minutes or more: the new version is already there when you come back': 'Lass die App zwei Minuten oder länger liegen: Beim Zurückkommen ist die neue Version schon da',
    'Me › Help › Version, the row «Version … on this device».': 'Ich › Hilfe › Version, die Zeile «Version … auf diesem Gerät».',
    'The version row says so when playing or a ride holds the new version back': 'Die Versionszeile sagt es, wenn Abspielen oder eine Fahrt die neue Version zurückhält',
    'Open the app, switch the screen off for two minutes, open it again without tapping anything.': 'Öffne die App, schalte den Bildschirm zwei Minuten aus und öffne sie wieder, ohne etwas anzutippen.',
    'Open Me › Help › Version: the number is the newest one.': 'Öffne Ich › Hilfe › Version: Die Nummer ist die neueste.',
  },
};
