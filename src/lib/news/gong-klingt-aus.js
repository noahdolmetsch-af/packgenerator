// «Gong klingt aus» (Noah 03.12.2026 «gong erklingt aber nur kurz, wie abgeschnitten»): Reparatur bei «Ohne Ende»
export default {
  title: 'The gong rings out again',
  lead: 'In a session without an end, the gong is no longer cut off after a moment.',
  points: [
    { text: 'In «No end» every gong now rings out completely, also when the app plans the next gongs in the background', href: '#/flow/act/meditation/timer?new=1', go: 'f.medopen' },
  ],
  small: [],
  test: [
    'Open Meditation › New session, tap «No end», set «Gong every» 1 minute and start: the start gong rings out slowly.',
    'Wait for the next gong after a minute: it rings out in the same way and is not cut off.',
  ],
  since: [],
  de: {
    'The gong rings out again': 'Der Gong klingt wieder ganz aus',
    'In a session without an end, the gong is no longer cut off after a moment.': 'In einer Sitzung ohne Ende wird der Gong nicht mehr nach einem Moment abgeschnitten.',
    'In «No end» every gong now rings out completely, also when the app plans the next gongs in the background': 'Bei «Ohne Ende» klingt jeder Gong jetzt ganz aus, auch wenn die App im Hintergrund die nächsten Gongs plant',
    'Open Meditation › New session, tap «No end», set «Gong every» 1 minute and start: the start gong rings out slowly.': 'Öffne Meditation › Neue Sitzung, tippe «Ohne Ende», stell «Gong alle» 1 Minute ein und starte: Der Start-Gong klingt langsam aus.',
    'Wait for the next gong after a minute: it rings out in the same way and is not cut off.': 'Warte auf den nächsten Gong nach einer Minute: Er klingt genauso aus und wird nicht abgeschnitten.',
  },
};
