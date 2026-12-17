// «Meditation Paket 2» (Noah 13.12.2026): dim the screen, mood before and after, a calmer end screen
export default {
  title: 'Meditation: dark screen, mood before and after',
  lead: 'During a session you can make the screen black with one tap, and note how you feel before you start.',
  points: [
    { text: 'In the session: «Dim the screen» makes everything black, one tap brings it back; the time and the gongs keep running', go: { href: '#/flow/act/meditation', where: 'Meditation › start a session › «Dim the screen».' } },
    { text: 'Choose «Mood before» in the session; the end screen then shows before and after and asks how you feel now with one tap', go: { href: '#/flow/act/meditation', where: 'Meditation › start a session › «Mood before».' } },
  ],
  small: [{ box: 'nicer', text: 'The end screen asks only the depth; the sentence, mood, what helped and the rest are behind «record more»' }],
  test: [
    'Start a session, tap «Dim the screen»: black screen; tap anywhere: the session is back.',
    'Tap «Mood before», choose one, end the session after a minute: the end screen shows «before → after» and the depth.',
  ],
  since: [],
  de: {
    'Meditation: dark screen, mood before and after': 'Meditation: dunkler Bildschirm, Stimmung vorher und nachher',
    'During a session you can make the screen black with one tap, and note how you feel before you start.': 'In einer Sitzung machst du den Bildschirm mit einem Tipp schwarz und hältst fest, wie du dich vor dem Start fühlst.',
    'In the session: «Dim the screen» makes everything black, one tap brings it back; the time and the gongs keep running': 'In der Sitzung: «Bildschirm abdunkeln» macht alles schwarz, ein Tipp holt es zurück; Zeit und Gongs laufen weiter',
    'Meditation › start a session › «Dim the screen».': 'Meditation › Sitzung starten › «Bildschirm abdunkeln».',
    'Choose «Mood before» in the session; the end screen then shows before and after and asks how you feel now with one tap': 'Wähle in der Sitzung «Stimmung vorher»; der Abschluss-Bildschirm zeigt dann vorher und nachher und fragt mit einem Tipp, wie du dich jetzt fühlst',
    'Meditation › start a session › «Mood before».': 'Meditation › Sitzung starten › «Stimmung vorher».',
    'The end screen asks only the depth; the sentence, mood, what helped and the rest are behind «record more»': 'Der Abschluss-Bildschirm fragt nur die Tiefe; Satz, Stimmung, Was half und der Rest stehen hinter «mehr erfassen»',
    'Start a session, tap «Dim the screen»: black screen; tap anywhere: the session is back.': 'Starte eine Sitzung und tippe «Bildschirm abdunkeln»: schwarzer Bildschirm; tippe irgendwo: die Sitzung ist wieder da.',
    'Tap «Mood before», choose one, end the session after a minute: the end screen shows «before → after» and the depth.': 'Tippe «Stimmung vorher», wähle eine, beende die Sitzung nach einer Minute: der Abschluss-Bildschirm zeigt «vorher → nachher» und die Tiefe.',
  },
};
