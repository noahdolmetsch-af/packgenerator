// Playlist-Player: Hinweis bei «Dieses Video ist nicht verfügbar» (Noah 05.12.2026)
export default {
  title: 'The playlist player says what to do when a video is unavailable',
  lead: 'If YouTube refuses to show a video inside the app, the card now says why and where it plays anyway.',
  points: [
    { text: 'Under the open player a short line explains «This video is unavailable» (embedding blocked) and points to «Open in YouTube»', href: '#/flow/act/meditation', go: 'f.medplaylist' },
  ],
  small: [],
  test: [
    'Open Meditation, tap «Just play» under the playlist: under the player stands a line about «This video is unavailable».',
    'Tap «Open in YouTube»: the playlist plays in YouTube.',
  ],
  since: [],
  de: {
    'The playlist player says what to do when a video is unavailable': 'Der Playlist-Player sagt, was zu tun ist, wenn ein Video nicht verfügbar ist',
    'If YouTube refuses to show a video inside the app, the card now says why and where it plays anyway.': 'Wenn YouTube ein Video in der App nicht zeigt, sagt die Karte jetzt warum und wo es trotzdem läuft.',
    'Under the open player a short line explains «This video is unavailable» (embedding blocked) and points to «Open in YouTube»': 'Unter dem offenen Player erklärt eine kurze Zeile «Dieses Video ist nicht verfügbar» (Einbetten gesperrt) und zeigt auf «In YouTube öffnen»',
    'Open Meditation, tap «Just play» under the playlist: under the player stands a line about «This video is unavailable».': 'Öffne Meditation und tippe unter der Playlist auf «Nur abspielen»: Unter dem Player steht eine Zeile zu «Dieses Video ist nicht verfügbar».',
    'Tap «Open in YouTube»: the playlist plays in YouTube.': 'Tippe «In YouTube öffnen»: Die Playlist spielt in YouTube.',
  },
};
