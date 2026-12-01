// «Vereinfachen» 3 (Noah 01.12.2026 «1-9»): der Eingang ist die eine Tür zum Aufschreiben, Mail eine Zeile darin
export default {
  title: 'One door for writing things down',
  lead: 'Under «Notes» the Inbox is now first, and Mail is a line in the Inbox instead of a tab of its own.',
  points: [
    { text: 'Plan › Notes opens on the Inbox; the tab shows four chips: Inbox, Notes, Remember, Diary', go: { href: '#/inbox', steps: [] } },
    { text: 'Your Gmail mails are one tap away in the line «Matters · Mails from Gmail» at the top of the Inbox', go: { href: '#/inbox', steps: [{ sel: '[data-mail-open]' }] } },
  ],
  small: [{ box: 'new', text: 'The old address #/me/mail still works' }],
  test: [
    'Open Plan › Notes: the Inbox shows first, with four chips under the tab.',
    'In the Inbox tap «Mails from Gmail» in the line under the title: your mail page opens.',
  ],
  since: [],
  de: {
    'One door for writing things down': 'Eine Tür zum Aufschreiben',
    'Under «Notes» the Inbox is now first, and Mail is a line in the Inbox instead of a tab of its own.': 'Unter «Notizen» steht jetzt der Eingang vorn, und Mail ist eine Zeile im Eingang statt eines eigenen Reiters.',
    'Plan › Notes opens on the Inbox; the tab shows four chips: Inbox, Notes, Remember, Diary': 'Woche › Notizen öffnet auf dem Eingang; der Reiter zeigt vier Chips: Eingang, Notizen, Merken, Tagebuch',
    'Your Gmail mails are one tap away in the line «Matters · Mails from Gmail» at the top of the Inbox': 'Deine Gmail-Mails sind einen Tipp entfernt, in der Zeile «Vorgänge · Mails aus Gmail» oben im Eingang',
    'The old address #/me/mail still works': 'Die alte Adresse #/me/mail funktioniert weiter',
    'Open Plan › Notes: the Inbox shows first, with four chips under the tab.': 'Öffne Woche › Notizen: Der Eingang steht zuerst, mit vier Chips unter dem Reiter.',
    'In the Inbox tap «Mails from Gmail» in the line under the title: your mail page opens.': 'Tippe im Eingang in der Zeile unter dem Titel auf «Mails aus Gmail»: Deine Mail-Seite öffnet sich.',
  },
};
