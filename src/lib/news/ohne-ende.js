// «Meditations-Timer: Ohne Ende und Sanduhr» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): Sitzung ohne Zeitlimit, Gong am Start ein/aus, Uhr und Vorlauf in der Vorlage
export default {
  title: 'Meditation without an end, and the hourglass',
  lead: 'Sit without a time limit with a gong every 10 minutes, or a fixed time with the hourglass and a gong only at the end.',
  points: [
    { text: '«No end» next to the durations: the clock counts up, a gong every N minutes, the app counts how long you sat', href: '#/flow/act/meditation/timer?new=1', go: 'f.medopen' },
    { text: '«Gong at the start» on or off, so a 20-minute hourglass sounds only at the end', href: '#/flow/act/meditation/timer?new=1', go: 'f.medopen' },
    { text: 'Clock, lead-in and gongs are kept in the template; two new templates «Hourglass 20» and «No end · every 10»', href: '#/flow/act/meditation', go: 'f.medopen' },
  ],
  small: [{ box: 'nicer', text: 'If the app was closed for a long time, «Still running?» asks before the time is counted' }],
  test: [
    'Open Meditation › New session. Tap «No end», set «Gong every» 1 minute and tap «Start · no end»: the time counts up and the next gong shows. Tap «End»: the time you sat is saved.',
    'Choose 20 minutes, «Gong at the start» off and the clock «Hourglass»: the start is quiet and the only gong sounds at the end. Save it as a template and start it again from the page.',
    'With the screen locked, run «No end · every 10» for half an hour once on your phone and check that the gongs come and the saved time is right.',
  ],
  since: ['f.medopen'],
  de: {
    'Meditation without an end, and the hourglass': 'Meditation ohne Ende und die Sanduhr',
    'Sit without a time limit with a gong every 10 minutes, or a fixed time with the hourglass and a gong only at the end.': 'Sitz ohne Zeitlimit mit einem Gong alle 10 Minuten, oder eine feste Zeit mit der Sanduhr und einem Gong nur am Schluss.',
    '«No end» next to the durations: the clock counts up, a gong every N minutes, the app counts how long you sat': '«Ohne Ende» neben den Dauern: Die Uhr zählt hoch, ein Gong alle N Minuten, die App zählt, wie lange du gesessen hast',
    '«Gong at the start» on or off, so a 20-minute hourglass sounds only at the end': '«Gong am Start» an oder aus, so gongt eine Sanduhr von 20 Minuten nur am Ende',
    'Clock, lead-in and gongs are kept in the template; two new templates «Hourglass 20» and «No end · every 10»': 'Uhr, Vorlauf und Gongs merkt sich die Vorlage; zwei neue Vorlagen «Sanduhr 20» und «Ohne Ende · alle 10»',
    'If the app was closed for a long time, «Still running?» asks before the time is counted': 'War die App lange zu, fragt «Läuft noch?», bevor die Zeit gezählt wird',
    'Open Meditation › New session. Tap «No end», set «Gong every» 1 minute and tap «Start · no end»: the time counts up and the next gong shows. Tap «End»: the time you sat is saved.': 'Öffne Meditation › Neue Sitzung. Tippe «Ohne Ende», stell «Gong alle» 1 Minute ein und tippe «Starten · ohne Ende»: Die Zeit zählt hoch und der nächste Gong steht da. Tippe «Beenden»: Die gesessene Zeit ist gespeichert.',
    'Choose 20 minutes, «Gong at the start» off and the clock «Hourglass»: the start is quiet and the only gong sounds at the end. Save it as a template and start it again from the page.': 'Wähle 20 Minuten, «Gong am Start» aus und die Uhr «Sanduhr»: Der Start ist leise und der einzige Gong kommt am Ende. Speichere es als Vorlage und starte es von der Seite aus noch einmal.',
    'With the screen locked, run «No end · every 10» for half an hour once on your phone and check that the gongs come and the saved time is right.': 'Lass «Ohne Ende · alle 10» einmal eine halbe Stunde auf deinem Handy mit gesperrtem Bildschirm laufen und prüfe, ob die Gongs kommen und die gespeicherte Zeit stimmt.',
  },
};
