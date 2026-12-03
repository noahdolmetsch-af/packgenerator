// Mini-Fix (Probe «besseres Interface», Noah «1a 2a 3a 4a 5a»): Stimmungs-Knöpfe nicht abgeschnitten, «Gut zu wissen» mit Pfeil
export default {
  title: 'Mood buttons fit, folded hints show an arrow',
  lead: 'Two small repairs on a very small phone and on Today.',
  points: [
    { text: 'The five answers of a quick question («Bad» to «Good») are no longer cut off on a very small phone', go: { href: '#/', where: 'The question under the greeting on Today.' } },
    { text: '«Good to know» on Today shows an arrow like every other folded row', go: { href: '#/', where: 'Under «Up now» on Today.' } },
  ],
  small: [],
  test: [
    'Open Today on a small phone: the five answers of the question under the greeting show their whole words.',
    'Under «Up now» tap «Good to know»: the arrow turns and the hints open.',
  ],
  since: [],
  de: {
    'Mood buttons fit, folded hints show an arrow': 'Stimmungs-Knöpfe passen, zugeklappte Hinweise zeigen einen Pfeil',
    'Two small repairs on a very small phone and on Today.': 'Zwei kleine Reparaturen auf einem sehr kleinen Handy und auf Heute.',
    'The five answers of a quick question («Bad» to «Good») are no longer cut off on a very small phone': 'Die fünf Antworten einer schnellen Frage («Schlecht» bis «Gut») sind auf einem sehr kleinen Handy nicht mehr abgeschnitten',
    'The question under the greeting on Today.': 'Die Frage unter der Begrüssung auf Heute.',
    '«Good to know» on Today shows an arrow like every other folded row': '«Gut zu wissen» auf Heute zeigt einen Pfeil wie jede andere zugeklappte Zeile',
    'Under «Up now» on Today.': 'Unter «Jetzt dran» auf Heute.',
    'Open Today on a small phone: the five answers of the question under the greeting show their whole words.': 'Öffne Heute auf einem kleinen Handy: Die fünf Antworten der Frage unter der Begrüssung zeigen ihre ganzen Wörter.',
    'Under «Up now» tap «Good to know»: the arrow turns and the hints open.': 'Tippe unter «Jetzt dran» auf «Gut zu wissen»: Der Pfeil dreht sich und die Hinweise öffnen sich.',
  },
};
