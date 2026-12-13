// «Puls und Meditation» (Noah 13.12.2026): the pulse of the watch around a session and in the patterns
export default {
  title: 'Your pulse and your meditation',
  lead: 'See how your pulse changes before, during and after a session, and how your resting pulse fits your meditation days.',
  points: [
    { text: 'Every session shows your pulse from 10 minutes before to 3 minutes after, with the lowest value marked and the whole course to point at', go: { href: '#/flow/act/meditation/log', where: 'Meditation › Sessions › open a session made with the timer › «Pulse».' } },
    { text: 'The patterns list every session with its lowest pulse, when the pulse falls most, and your resting pulse on days with and without meditation', go: { href: '#/flow/act/meditation/muster', where: 'Meditation › Sessions › Patterns › «Pulse and meditation».' } },
  ],
  small: [
    { box: 'new', text: 'The pulse comes from your Fitbit watch after its next sync; it is only shown, never rated' },
    { box: 'new', text: 'Delete a session from the log (⋯) or from the end screen, or choose «Do not save» when you end early' },
  ],
  test: [
    'Open a session made with the timer: the card «Pulse» shows before the start, lowest, at the end and after; point at the chart for the pulse of a minute.',
    'Patterns › «Pulse and meditation»: tap «Load the pulse of the watch» when sessions miss it; tap a point in the chart to open its session.',
  ],
  since: [],
  de: {
    'Your pulse and your meditation': 'Dein Puls und deine Meditation',
    'See how your pulse changes before, during and after a session, and how your resting pulse fits your meditation days.': 'Sieh, wie sich dein Puls vor, während und nach einer Sitzung verändert und wie dein Ruhepuls zu deinen Meditationstagen passt.',
    'Every session shows your pulse from 10 minutes before to 3 minutes after, with the lowest value marked and the whole course to point at': 'Jede Sitzung zeigt deinen Puls von 10 Minuten davor bis 3 Minuten danach, mit markiertem tiefstem Wert und dem ganzen Verlauf zum Zeigen',
    'Meditation › Sessions › open a session made with the timer › «Pulse».': 'Meditation › Sitzungen › eine Sitzung mit dem Timer öffnen › «Puls».',
    'The patterns list every session with its lowest pulse, when the pulse falls most, and your resting pulse on days with and without meditation': 'Die Muster listen jede Sitzung mit ihrem tiefsten Puls, zeigen, wann der Puls am meisten sinkt, und deinen Ruhepuls an Tagen mit und ohne Meditation',
    'Meditation › Sessions › Patterns › «Pulse and meditation».': 'Meditation › Sitzungen › Muster › «Puls und Meditation».',
    'The pulse comes from your Fitbit watch after its next sync; it is only shown, never rated': 'Der Puls kommt nach dem nächsten Abgleich von deiner Fitbit-Uhr; er wird nur gezeigt, nie bewertet',
    'Delete a session from the log (⋯) or from the end screen, or choose «Do not save» when you end early': 'Lösche eine Sitzung im Protokoll (⋯) oder auf dem Abschluss-Bildschirm, oder wähle «Nicht speichern», wenn du früher beendest',
    'Open a session made with the timer: the card «Pulse» shows before the start, lowest, at the end and after; point at the chart for the pulse of a minute.': 'Öffne eine Sitzung, die mit dem Timer gemacht wurde: Die Karte «Puls» zeigt vor dem Start, tiefster, am Ende und danach; zeige auf das Diagramm für den Puls einer Minute.',
    'Patterns › «Pulse and meditation»: tap «Load the pulse of the watch» when sessions miss it; tap a point in the chart to open its session.': 'Muster › «Puls und Meditation»: tippe «Puls der Uhr laden», wenn Sitzungen ihn nicht haben; tippe einen Punkt im Diagramm, um die Sitzung zu öffnen.',
  },
};
