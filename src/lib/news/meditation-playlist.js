// «Meditations-Playlist» (Noah 30.11.2026 «1a 2a 3a 4a 5b»): eigene YouTube-Playlists unter dem Timer der Meditationsseite
export default {
  title: 'Your playlist on the Meditation page',
  lead: 'Play your own YouTube playlists under the timer, or start the timer along with one.',
  points: [
    { text: 'The card «Playlist» sits under the timer; add as many lists as you like', href: '#/flow/act/meditation', go: 'f.medplaylist' },
    { text: '«Start with playlist» runs the timer along; the session counts as meditation', href: '#/flow/act/meditation', go: 'f.medplaylist' },
    { text: 'One calm sentence «Maybe today», only a suggestion', href: '#/flow/act/meditation', go: 'f.medplaylist' },
  ],
  small: [{ box: 'nicer', text: '«Open in YouTube» is the way to listen with the screen locked' }],
  test: [
    'Open Meditation. Under the timer tap «+ Playlist», paste the link of a YouTube playlist and give it a name.',
    'Tap «Just play»: the player appears only now. Tap «Start with playlist»: the timer runs along; end it and look in the logbook.',
    'Rename the list or remove it: «Undo» brings it back. «Not today» hides the suggestion for the day.',
  ],
  since: ['f.medplaylist'],
  de: {
    'Your playlist on the Meditation page': 'Deine Playlist auf der Meditationsseite',
    'Play your own YouTube playlists under the timer, or start the timer along with one.': 'Spiel deine eigenen YouTube-Playlists unter dem Timer ab oder starte den Timer mit einer.',
    'The card «Playlist» sits under the timer; add as many lists as you like': 'Die Karte «Playlist» steht unter dem Timer; füge so viele Listen hinzu, wie du magst',
    '«Start with playlist» runs the timer along; the session counts as meditation': '«Mit Playlist starten» lässt den Timer mitlaufen; die Sitzung zählt als Meditation',
    'One calm sentence «Maybe today», only a suggestion': 'Ein ruhiger Satz «Heute vielleicht», nur ein Vorschlag',
    '«Open in YouTube» is the way to listen with the screen locked': '«In YouTube öffnen» ist der Weg, bei gesperrtem Bildschirm zu hören',
    'Open Meditation. Under the timer tap «+ Playlist», paste the link of a YouTube playlist and give it a name.': 'Öffne Meditation. Tippe unter dem Timer auf «+ Playlist», füge den Link einer YouTube-Playlist ein und gib ihr einen Namen.',
    'Tap «Just play»: the player appears only now. Tap «Start with playlist»: the timer runs along; end it and look in the logbook.': 'Tippe «Nur abspielen»: Erst jetzt erscheint der Player. Tippe «Mit Playlist starten»: Der Timer läuft mit; beende ihn und schau ins Protokoll.',
    'Rename the list or remove it: «Undo» brings it back. «Not today» hides the suggestion for the day.': 'Benenne die Liste um oder entferne sie: «Rückgängig» holt sie zurück. «Heute nicht» blendet den Vorschlag für den Tag aus.',
  },
};
