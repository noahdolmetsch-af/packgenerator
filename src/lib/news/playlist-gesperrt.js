// Gesperrte Videos in der Meditations-Playlist werden übersprungen (Noah 22.12.2026 «a»)
export default {
  title: 'Blocked videos in the playlist are skipped',
  lead: 'When the owner of a video forbids embedding it, the player goes on with the next video by itself.',
  points: [
    { text: 'In the card «Playlist» on Meditation the player skips a blocked video and says how many it skipped', go: { href: '#/flow/act/meditation', where: 'Meditation, the card «Playlist», after «Just play» or «Start with playlist».' } },
  ],
  ohneBild: 'The skipped video shows in the player of YouTube, which cannot be shown here; the pictures of the pull request show the line with the count (390, 1440×800 and 1440×900).',
  test: [
    'Open Meditation, tap «Just play» on a playlist that starts with a blocked video: the player goes on with the next video and a line says «1 blocked video skipped.»',
    'If the player stays stuck, «Open in YouTube» still plays the whole list.',
  ],
  since: [],
  de: {
    'Blocked videos in the playlist are skipped': 'Gesperrte Videos in der Playlist werden übersprungen',
    'When the owner of a video forbids embedding it, the player goes on with the next video by itself.': 'Wenn der Besitzer eines Videos das Einbetten verbietet, spielt der Player von selbst das nächste Video.',
    'In the card «Playlist» on Meditation the player skips a blocked video and says how many it skipped': 'In der Karte «Playlist» auf Meditation überspringt der Player ein gesperrtes Video und sagt, wie viele er übersprungen hat',
    'Meditation, the card «Playlist», after «Just play» or «Start with playlist».': 'Meditation, die Karte «Playlist», nach «Nur abspielen» oder «Mit Playlist starten».',
    'Open Meditation, tap «Just play» on a playlist that starts with a blocked video: the player goes on with the next video and a line says «1 blocked video skipped.»': 'Öffne Meditation und tippe bei einer Playlist, die mit einem gesperrten Video beginnt, auf «Nur abspielen»: Der Player spielt das nächste Video, und eine Zeile sagt «1 gesperrtes Video übersprungen.»',
    'If the player stays stuck, «Open in YouTube» still plays the whole list.': 'Bleibt der Player hängen, spielt «In YouTube öffnen» die ganze Liste.',
  },
};
