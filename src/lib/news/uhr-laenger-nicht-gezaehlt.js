// «Uhr länger als dein Haken, Nicht gezählt, Erholung» (Noah «1a», «D2», «D5» 10.12.2026, Datenprüfung mit seinem Backup)
export default {
  title: 'The watch counts when it measured longer',
  lead: 'Your week shows what is counted, what is not and why.',
  points: [
    { text: 'When the watch measured clearly longer than your tick of the same sport that day, its time counts', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-wr-where-open]' }] } },
    { text: '«Where from?» lists «Not counted» with the reason (a walk, a recording too long, not clear) and your recovery', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-wr-where-open]' }] } },
  ],
  small: [{ box: 'new', text: 'Under the hours: «Plus recovery …, not in the hours»', go: null }],
  test: ['Tick 30 min of a sport on a day the watch recorded 90 min of it: Auswerten › Woche counts 1 h 30.', 'Tap «Where from?»: «Not counted» lists the walks of the watch, «Recovery» your sauna or meditation.'],
  since: [],
  de: {
    'The watch counts when it measured longer': 'Die Uhr zählt, wenn sie länger gemessen hat',
    'Your week shows what is counted, what is not and why.': 'Deine Woche zeigt, was zählt, was nicht und warum.',
    'When the watch measured clearly longer than your tick of the same sport that day, its time counts': 'Hat die Uhr klar länger gemessen als dein Haken derselben Sportart am Tag, zählt ihre Zeit',
    '«Where from?» lists «Not counted» with the reason (a walk, a recording too long, not clear) and your recovery': '«Woher?» zeigt «Nicht gezählt» mit Grund (Spaziergang, zu lange Aufzeichnung, unklar) und deine Erholung',
    'Under the hours: «Plus recovery …, not in the hours»': 'Unter den Stunden: «Dazu Erholung …, nicht in den Stunden»',
    'Tick 30 min of a sport on a day the watch recorded 90 min of it: Auswerten › Woche counts 1 h 30.': 'Hake 30 Min einer Sportart ab an einem Tag, an dem die Uhr 90 Min davon aufgezeichnet hat: Auswerten › Woche zählt 1 h 30.',
    'Tap «Where from?»: «Not counted» lists the walks of the watch, «Recovery» your sauna or meditation.': 'Tippe auf «Woher?»: «Nicht gezählt» zeigt die Spaziergänge der Uhr, «Erholung» deine Sauna oder Meditation.',
  },
};
