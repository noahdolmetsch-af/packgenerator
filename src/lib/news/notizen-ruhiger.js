// «Notizen ruhiger» (Noah «Allgemein a, Kleinigkeiten a, Alle bauen» 01.01.2027, Impeccable-Test der Seite Notizen, F7 und F8)
export default {
  title: 'Notes are calmer',
  lead: 'Under a note only a topic that tells something is shown, and five small things on the Notes page work better.',
  points: [
    { text: 'The topic «General» is no longer written under every note; a real topic still is', go: { href: '#/notes', where: 'Notes, under every note in the list and in the window of a note.' } },
    { text: 'Ctrl+Enter (Cmd+Enter on a Mac) saves a note from the writing field', go: { href: '#/notes', where: 'Notes, the writing field on a computer.' } },
    { text: '«At a glance» no longer says «0 notes this month», «Inbox» under «More» shows only when notes wait there, «Select all» is gone when nothing is found, and «Open» stays in view in the table beside an open note', go: { href: '#/notes', where: 'Notes, «At a glance» and «More» at the bottom of the page, and «Edit as table».' } },
  ],
  test: [
    'Open Notes: under a note without a real topic there is no «Topic General»; a note about the bike still says «Topic Bike».',
    'On a computer write a few words in the writing field and press Ctrl+Enter: the note is saved.',
    'Open «Edit as table», search for a word nothing contains: there is no «Select all».',
  ],
  since: [],
  de: {
    'Notes are calmer': 'Notizen ruhiger',
    'Under a note only a topic that tells something is shown, and five small things on the Notes page work better.': 'Unter einer Notiz steht nur noch ein Thema, das etwas sagt, und fünf Kleinigkeiten auf der Seite Notizen klappen besser.',
    'The topic «General» is no longer written under every note; a real topic still is': 'Das Thema «Allgemein» steht nicht mehr unter jeder Notiz; ein richtiges Thema schon',
    'Notes, under every note in the list and in the window of a note.': 'Notizen, unter jeder Notiz in der Liste und im Fenster einer Notiz.',
    'Ctrl+Enter (Cmd+Enter on a Mac) saves a note from the writing field': 'Strg+Enter (am Mac Cmd+Enter) speichert eine Notiz aus dem Schreibfeld',
    'Notes, the writing field on a computer.': 'Notizen, das Schreibfeld am Computer.',
    '«At a glance» no longer says «0 notes this month», «Inbox» under «More» shows only when notes wait there, «Select all» is gone when nothing is found, and «Open» stays in view in the table beside an open note': '«Auf einen Blick» sagt nicht mehr «0 Notizen diesen Monat», «Eingang» unter «Mehr» steht nur, wenn dort Notizen warten, «Alle auswählen» fehlt, wenn nichts gefunden wird, und «Öffnen» bleibt in der Tabelle neben einer offenen Notiz sichtbar',
    'Notes, «At a glance» and «More» at the bottom of the page, and «Edit as table».': 'Notizen, «Auf einen Blick» und «Mehr» unten auf der Seite, und «Als Tabelle bearbeiten».',
    'Open Notes: under a note without a real topic there is no «Topic General»; a note about the bike still says «Topic Bike».': 'Öffne Notizen: Unter einer Notiz ohne richtiges Thema steht kein «Thema Allgemein»; bei einer Notiz zum Velo steht weiter «Thema Velo».',
    'On a computer write a few words in the writing field and press Ctrl+Enter: the note is saved.': 'Schreibe am Computer ein paar Wörter ins Schreibfeld und drücke Strg+Enter: Die Notiz wird gespeichert.',
    'Open «Edit as table», search for a word nothing contains: there is no «Select all».': 'Öffne «Als Tabelle bearbeiten» und suche ein Wort, das nirgends steht: Es gibt kein «Alle auswählen».',
  },
};
