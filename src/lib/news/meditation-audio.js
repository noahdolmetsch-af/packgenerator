// «Eigene Audios» (Noah 05.12.2026 «4a», «1a 2a 3a»): eigene Audiodateien auf der Meditationsseite, offline, mit Timer
export default {
  title: 'Your own audio files for meditation',
  lead: 'Put an audio file on your phone once; it plays offline and the timer can run along.',
  points: [
    { text: 'The card «Own audios» sits under the playlist: choose an MP3, M4A, OGG or WAV from your phone and give it a name', href: '#/flow/act/meditation', go: 'f.medaudio' },
    { text: '«Start with audio» runs the timer along; if the file is shorter than the time, it is quiet until the end gong', href: '#/flow/act/meditation', go: 'f.medaudio' },
    { text: 'The files stay on this phone, they are not in the backup; at most 100 MB per file', href: '#/flow/act/meditation', go: 'f.medaudio' },
  ],
  small: [{ box: 'nicer', text: 'Pause on the lock screen pauses the audio and the timer together' }],
  test: [
    'Open Meditation. Under the playlist tap «+ Audio» and choose an audio file from your phone: it shows as a chip with its size.',
    'Tap «Start with audio · 20 min»: the session runs and the audio plays. Tap pause: both stop; tap on: both go on.',
    'Lock the screen once on your phone: the audio should go on and the lock screen shows Pause.',
  ],
  since: ['f.medaudio'],
  de: {
    'Your own audio files for meditation': 'Deine eigenen Audios für die Meditation',
    'Put an audio file on your phone once; it plays offline and the timer can run along.': 'Leg eine Audiodatei einmal aufs Handy; sie spielt ohne Internet, und der Timer kann mitlaufen.',
    'The card «Own audios» sits under the playlist: choose an MP3, M4A, OGG or WAV from your phone and give it a name': 'Die Karte «Eigene Audios» steht unter der Playlist: Wähle eine MP3, M4A, OGG oder WAV von deinem Handy und gib ihr einen Namen',
    '«Start with audio» runs the timer along; if the file is shorter than the time, it is quiet until the end gong': '«Mit Audio starten» lässt den Timer mitlaufen; ist die Datei kürzer als die Zeit, ist es still bis zum Gong am Schluss',
    'The files stay on this phone, they are not in the backup; at most 100 MB per file': 'Die Dateien bleiben auf diesem Handy, sie sind nicht im Backup; höchstens 100 MB pro Datei',
    'Pause on the lock screen pauses the audio and the timer together': 'Pause auf dem Sperrbildschirm hält Audio und Timer zusammen an',
    'Open Meditation. Under the playlist tap «+ Audio» and choose an audio file from your phone: it shows as a chip with its size.': 'Öffne Meditation. Tippe unter der Playlist auf «+ Audio» und wähle eine Audiodatei von deinem Handy: Sie erscheint als Chip mit ihrer Grösse.',
    'Tap «Start with audio · 20 min»: the session runs and the audio plays. Tap pause: both stop; tap on: both go on.': 'Tippe «Mit Audio starten · 20 Min.»: Die Sitzung läuft und das Audio spielt. Tippe Pause: beides hält an; tippe Weiter: beides geht weiter.',
    'Lock the screen once on your phone: the audio should go on and the lock screen shows Pause.': 'Sperr einmal den Bildschirm auf deinem Handy: Das Audio sollte weiterlaufen, und der Sperrbildschirm zeigt Pause.',
  },
};
