// «Saubere Titel auch bei alten Notizen» (Noah «ja» 02.01.2027, Impeccable Notizen, Kleinigkeit «#velo im Titel»)
export default {
  title: 'Clean titles for old notes too',
  lead: 'A note saved earlier no longer shows «-.» or a #tag in its name.',
  points: [
    { text: 'In the list of notes the name of an older note has no list mark and no #tag any more; the title field still shows what you typed', go: { href: '#/notes', where: 'Notes, the names in the list.' } },
  ],
  test: [
    'Open Notes: a note whose title was «-. Kette ölen #velo» shows «Kette ölen» in the list.',
    'Open that note: the title field still holds «-. Kette ölen #velo».',
  ],
  ohneBild: 'The list is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Clean titles for old notes too': 'Saubere Titel auch bei alten Notizen',
    'A note saved earlier no longer shows «-.» or a #tag in its name.': 'Eine früher gespeicherte Notiz zeigt in ihrem Namen kein «-.» und kein #Stichwort mehr.',
    'In the list of notes the name of an older note has no list mark and no #tag any more; the title field still shows what you typed': 'In der Liste der Notizen hat der Name einer älteren Notiz kein Listenzeichen und kein #Stichwort mehr; das Titelfeld zeigt weiter, was du getippt hast',
    'Notes, the names in the list.': 'Notizen, die Namen in der Liste.',
    'Open Notes: a note whose title was «-. Kette ölen #velo» shows «Kette ölen» in the list.': 'Öffne Notizen: Eine Notiz mit dem Titel «-. Kette ölen #velo» zeigt in der Liste «Kette ölen».',
    'Open that note: the title field still holds «-. Kette ölen #velo».': 'Öffne diese Notiz: Das Titelfeld enthält weiter «-. Kette ölen #velo».',
  },
};
