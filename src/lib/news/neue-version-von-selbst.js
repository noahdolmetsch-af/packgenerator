// «Neue Version von selbst laden» (Noah 29.12.2026: «neuste Versionen sollen immer automatisch geladen werden»): Ich › Hilfe › Version lädt wirklich
export default {
  title: 'The newest version loads by itself',
  lead: 'When a new version is online, the app now loads it at the start, when you come back after a break, and from Ich › Help › Version.',
  points: [
    { text: 'Ich › Help › Version: «the new version is loading …» now really loads it, and the page opens again with the newest version', go: { href: '#/me', steps: [{ sel: '[data-version-row]' }], where: 'Shows in Me under Help, when a newer version is online.' } },
    { text: 'A new version that was stored is switched on at the start of the app, and when you come back after a break of two minutes or more, before you tap anything', go: { href: '#/me', steps: [{ sel: '[data-version-row]' }], where: 'Happens in the background; you see it as the version number in Ich › Help.' } },
  ],
  small: [{ box: 'new', text: 'A page you are working on is still never loaded anew under your hands' }],
  test: [
    'Open Ich › Help: the row «Version … on this device» shows the version online.',
    'When a newer one is online, the line says «the new version is loading …» and the page loads anew by itself with the newest version.',
    'Leave the app for more than two minutes and come back: the version number in Ich › Help is the newest one.',
  ],
  since: [],
  de: {
    'The newest version loads by itself': 'Die neueste Version lädt von selbst',
    'When a new version is online, the app now loads it at the start, when you come back after a break, and from Ich › Help › Version.': 'Ist eine neue Version online, lädt die App sie jetzt beim Start, wenn du nach einer Pause zurückkommst, und unter Ich › Hilfe › Version.',
    'Ich › Help › Version: «the new version is loading …» now really loads it, and the page opens again with the newest version': 'Ich › Hilfe › Version: «die neue Version wird geladen …» lädt sie jetzt wirklich, und die Seite öffnet sich wieder mit der neuesten Version',
    'Shows in Me under Help, when a newer version is online.': 'Steht in Ich unter Hilfe, wenn eine neuere Version online ist.',
    'A new version that was stored is switched on at the start of the app, and when you come back after a break of two minutes or more, before you tap anything': 'Eine gespeicherte neue Version wird beim Start der App eingeschaltet und wenn du nach einer Pause von zwei Minuten oder mehr zurückkommst, bevor du etwas antippst',
    'Happens in the background; you see it as the version number in Ich › Help.': 'Geschieht im Hintergrund; du siehst es an der Versionsnummer unter Ich › Hilfe.',
    'A page you are working on is still never loaded anew under your hands': 'Eine Seite, an der du arbeitest, wird weiterhin nie unter deinen Händen neu geladen',
    'Open Ich › Help: the row «Version … on this device» shows the version online.': 'Öffne Ich › Hilfe: Die Zeile «Version … auf diesem Gerät» zeigt die Version, die online ist.',
    'When a newer one is online, the line says «the new version is loading …» and the page loads anew by itself with the newest version.': 'Ist eine neuere online, steht in der Zeile «die neue Version wird geladen …», und die Seite lädt von selbst neu mit der neuesten Version.',
    'Leave the app for more than two minutes and come back: the version number in Ich › Help is the newest one.': 'Verlasse die App für mehr als zwei Minuten und komm zurück: Die Versionsnummer unter Ich › Hilfe ist die neueste.',
  },
};
