// «Daten und Backup: ein Knopf» (Noah «1-5a» 29.12.2026, Impeccable-Test der wenig geprüften Bereiche, Fund 5)
export default {
  title: 'Backup: one main button',
  lead: 'When a backup is due, Ich › Data and backup shows one main button. «Check backup» sits with the other backup buttons.',
  points: [
    { text: 'Data and backup: the warning card has «Save backup» as its only main button; «Check backup» moved to the card «Backup file»', go: { href: '#/me/data', steps: [{ sel: '[data-check-file]' }] } },
  ],
  small: [{ box: 'new', text: '«Save backup» in the card «Backup file» is a plain button while the warning is showing' }],
  test: [
    'Open Ich › Data and backup without a backup: the warning card has one main button.',
    'In the card «Backup file» tap «Check backup» and choose a backup file: the result shows there.',
  ],
  since: [],
  de: {
    'Backup: one main button': 'Backup: ein Hauptknopf',
    'When a backup is due, Ich › Data and backup shows one main button. «Check backup» sits with the other backup buttons.': 'Ist ein Backup fällig, zeigt Ich › Daten und Backup einen Hauptknopf. «Backup prüfen» steht bei den anderen Backup-Knöpfen.',
    'Data and backup: the warning card has «Save backup» as its only main button; «Check backup» moved to the card «Backup file»': 'Daten und Backup: Die Warnkarte hat «Backup speichern» als einzigen Hauptknopf; «Backup prüfen» ist in die Karte «Backup-Datei» gezogen',
    '«Save backup» in the card «Backup file» is a plain button while the warning is showing': '«Backup speichern» in der Karte «Backup-Datei» ist ein einfacher Knopf, solange die Warnung steht',
    'Open Ich › Data and backup without a backup: the warning card has one main button.': 'Öffne Ich › Daten und Backup ohne Backup: Die Warnkarte hat einen Hauptknopf.',
    'In the card «Backup file» tap «Check backup» and choose a backup file: the result shows there.': 'Tippe in der Karte «Backup-Datei» auf «Backup prüfen» und wähle eine Backup-Datei: Das Ergebnis steht dort.',
  },
};
