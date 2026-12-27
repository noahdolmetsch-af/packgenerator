// «Länger gesessen» (Noah 23.12.2026 «1a und c 2c 3b 4a 5a», Thread «Länger meditiert automatisch erfassen»): nach dem Gong noch sitzen bleiben, die App zählt die Zusatzzeit
export default {
  title: 'Sat on after the gong',
  lead: 'Sit longer than the timer? One tap when you get up adds the time since the gong, to the second, and the pulse follows.',
  points: [
    { text: 'After the gong: «Sat longer? Stood up now» in the message and under the start; the session grows by the time since the gong', href: '#/flow/act/meditation', go: 'f.medlonger' },
    { text: 'Change the end of a session later: open it, «Change», «When did you get up?»', href: '#/flow/act/meditation/log', go: 'f.medlonger' },
    { text: 'The pulse shows the whole new time, the patterns compare sessions where you sat on with the others', href: '#/flow/act/meditation/muster', go: 'f.medlonger' },
  ],
  small: [{ box: 'nicer', text: 'If you often sit on, the start offers the next longer duration (and stays quiet for 30 days if you say «Not now»)' }],
  test: [
    'On Meditation start 10 minutes; at the gong keep sitting for a minute and tap «Stood up now» in the message: the session shows 11 min with «+1:0x after the gong».',
    'Open the session in the log › «Change»: under «When did you get up?» set another time: the minutes follow, «Undo» puts the old time back.',
    'Open Meditation › Patterns after a few sessions with a watch pulse: the card «What helps your pulse fall» lists «Sat on after the gong» against «As planned».',
  ],
  since: ['f.medlonger'],
  de: {
    'Sat on after the gong': 'Nach dem Gong sitzen geblieben',
    'Sit longer than the timer? One tap when you get up adds the time since the gong, to the second, and the pulse follows.': 'Länger gesessen als der Timer? Ein Tipp beim Aufstehen ergänzt die Zeit seit dem Gong auf die Sekunde, und der Puls folgt.',
    'After the gong: «Sat longer? Stood up now» in the message and under the start; the session grows by the time since the gong': 'Nach dem Gong: «Länger gesessen? Jetzt aufgestanden» in der Meldung und unter dem Start; die Sitzung wächst um die Zeit seit dem Gong',
    'Change the end of a session later: open it, «Change», «When did you get up?»': 'Das Ende einer Sitzung später ändern: öffnen, «Ändern», «Wann bist du aufgestanden?»',
    'The pulse shows the whole new time, the patterns compare sessions where you sat on with the others': 'Der Puls zeigt die ganze neue Zeit, die Muster vergleichen Sitzungen mit Zusatzzeit mit den anderen',
    'If you often sit on, the start offers the next longer duration (and stays quiet for 30 days if you say «Not now»)': 'Sitzt du oft länger, bietet der Start die nächste längere Dauer an (und schweigt 30 Tage, wenn du «Nicht jetzt» sagst)',
    'On Meditation start 10 minutes; at the gong keep sitting for a minute and tap «Stood up now» in the message: the session shows 11 min with «+1:0x after the gong».': 'Starte auf Meditation 10 Minuten; bleib am Gong eine Minute sitzen und tippe in der Meldung auf «Jetzt aufgestanden»: Die Sitzung zeigt 11 min mit «+1:0x nach dem Gong».',
    'Open the session in the log › «Change»: under «When did you get up?» set another time: the minutes follow, «Undo» puts the old time back.': 'Öffne die Sitzung im Protokoll › «Ändern»: Stell unter «Wann bist du aufgestanden?» eine andere Zeit ein: Die Minuten folgen, «Rückgängig» bringt die alte Zeit zurück.',
    'Open Meditation › Patterns after a few sessions with a watch pulse: the card «What helps your pulse fall» lists «Sat on after the gong» against «As planned».': 'Öffne Meditation › Muster nach ein paar Sitzungen mit Puls der Uhr: Die Karte «Was deinen Puls sinken lässt» führt «Nach dem Gong sitzen geblieben» gegen «Wie geplant».',
  },
};
