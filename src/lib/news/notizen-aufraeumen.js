// «Notizen aufräumen» (Noah «Welche ideen: alle drei» 01.01.2027, Impeccable Notizen, Paket 2 der Nachrunde, Idee B)
export default {
  title: 'Tidy up old notes',
  lead: 'Old notes without a topic get a suggestion, and one tap sorts them.',
  points: [
    { text: 'Notes › More › «Tidy up notes» lists the notes without a topic, each with a suggested topic and the reason (a linked bike or trip, a #tag, its words)', go: { href: '#/notes?cleanup=1', where: 'Notes › More › Tidy up notes; the line shows from three notes without a topic.' } },
    { text: 'Change the topic per note or leave it; nothing is written before «Apply», and «Undo» takes it all back', go: { href: '#/notes?cleanup=1', where: 'The window «Tidy up notes», the list and the button at the bottom.' } },
  ],
  test: [
    'Open Notes › More › «Tidy up notes»: every note without a topic stands in the list with a suggestion and says why.',
    'Change one topic in the list, tap «Apply»: the notes move to their topics and the message offers «Undo».',
    'Tap «Undo»: the notes are without a topic again.',
  ],
  since: ['f.notecleanup'],
  ohneBild: 'The new window is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Tidy up old notes': 'Alte Notizen aufräumen',
    'Old notes without a topic get a suggestion, and one tap sorts them.': 'Alte Notizen ohne Thema bekommen einen Vorschlag, und ein Tipp ordnet sie ein.',
    'Notes › More › «Tidy up notes» lists the notes without a topic, each with a suggested topic and the reason (a linked bike or trip, a #tag, its words)': 'Notizen › Mehr › «Notizen aufräumen» listet die Notizen ohne Thema, jede mit einem vorgeschlagenen Thema und dem Grund (ein verknüpftes Velo oder eine Tour, ein #Stichwort, ihre Wörter)',
    'Notes › More › Tidy up notes; the line shows from three notes without a topic.': 'Notizen › Mehr › Notizen aufräumen; die Zeile erscheint ab drei Notizen ohne Thema.',
    'Change the topic per note or leave it; nothing is written before «Apply», and «Undo» takes it all back': 'Ändere das Thema pro Notiz oder lass es; vor «Übernehmen» wird nichts geschrieben, und «Rückgängig» nimmt alles zurück',
    'The window «Tidy up notes», the list and the button at the bottom.': 'Das Fenster «Notizen aufräumen», die Liste und der Knopf unten.',
    'Open Notes › More › «Tidy up notes»: every note without a topic stands in the list with a suggestion and says why.': 'Öffne Notizen › Mehr › «Notizen aufräumen»: Jede Notiz ohne Thema steht in der Liste mit einem Vorschlag und sagt, warum.',
    'Change one topic in the list, tap «Apply»: the notes move to their topics and the message offers «Undo».': 'Ändere ein Thema in der Liste, tippe «Übernehmen»: Die Notizen wandern zu ihren Themen, und die Meldung bietet «Rückgängig» an.',
    'Tap «Undo»: the notes are without a topic again.': 'Tippe «Rückgängig»: Die Notizen sind wieder ohne Thema.',
  },
};
