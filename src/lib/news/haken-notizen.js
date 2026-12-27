// «Notiz zu jedem Haken» (Noah 23.12.2026 «1d 2d 3a», Thread «Notizen bei abgehakten Aktivitäten»): a free text on every tick
export default {
  title: 'A note on every tick',
  lead: 'Write who was there or how it was, on «Freunde» and on every other thing you tick off.',
  points: [
    { text: 'After a tick the message has «Note»; it opens a small window for your text', go: { href: '#/', where: 'Shows after you tick something on Today: tap «Note» in the message.' } },
    { text: 'The page «Geschafft» has a field «Note (optional)» under «How was it?»', go: { href: '#/flow/geschafft', where: 'Shows after you tick something: tap «What you did» in the message.' } },
    { text: 'The tick history shows the note under its line, and the «…» of the line has «Change»', go: { href: '#/auswerten/woche?teil=verlauf', where: 'On Auswerten › Woche open «Haken-Verlauf» and switch to «Liste».' } },
  ],
  small: [
    { box: 'new', text: 'The window of a long press has the field too, so the note is written with the tick', go: { href: '#/flow', where: 'On Today or Active press a tile for a long time or tap its «…».' } },
    { box: 'new', text: 'The card «Last activity» on Today, the search and the page of a workout of your watch show the note as well', go: { href: '#/', where: 'Shows on Today when your last activity has a note.' } },
    { box: 'new', text: 'For a Strava ride the note is the one of the ride (the same as on its page)', go: null },
  ],
  test: ['On Today tick «Freunde» and tap «Note» in the message, write a line and tap «Done».', 'Open Auswerten › Woche, «Haken-Verlauf», switch to «Liste» and read the note under the line.'],
  since: [],
  de: {
    'Shows after you tick something on Today: tap «Note» in the message.': 'Erscheint, nachdem du auf Heute etwas abgehakt hast: tippe in der Meldung auf «Notiz».',
    'Shows after you tick something: tap «What you did» in the message.': 'Erscheint, nachdem du etwas abgehakt hast: tippe in der Meldung auf «Was du geschafft hast».',
    'On Today or Active press a tile for a long time or tap its «…».': 'Drücke auf Heute oder Aktiv lange auf eine Kachel oder tippe auf ihr «…».',
    'On Auswerten › Woche open «Haken-Verlauf» and switch to «Liste».': 'Öffne in Auswerten › Woche den «Haken-Verlauf» und wechsle auf «Liste».',
    'Shows on Today when your last activity has a note.': 'Erscheint auf Heute, wenn deine letzte Aktivität eine Notiz hat.',
    'A note on every tick': 'Eine Notiz zu jedem Haken',
    'Write who was there or how it was, on «Freunde» and on every other thing you tick off.': 'Schreibe auf, wer dabei war oder wie es war, bei «Freunde» und bei allem anderen, was du abhakst.',
    'After a tick the message has «Note»; it opens a small window for your text': 'Nach dem Abhaken hat die Meldung «Notiz» und öffnet ein kleines Fenster für deinen Text',
    'The page «Geschafft» has a field «Note (optional)» under «How was it?»': 'Die Seite «Geschafft» hat unter «Wie war es?» ein Feld «Notiz (freiwillig)»',
    'The window of a long press has the field too, so the note is written with the tick': 'Das Fenster beim langen Druck hat das Feld auch, so wird die Notiz gleich mit dem Haken geschrieben',
    'The tick history shows the note under its line, and the «…» of the line has «Change»': 'Der Haken-Verlauf zeigt die Notiz unter ihrer Zeile, und das «…» der Zeile hat «Ändern»',
    'The card «Last activity» on Today, the search and the page of a workout of your watch show the note as well': 'Die Karte «Letzte Aktivität» auf Heute, die Suche und die Seite eines Trainings deiner Uhr zeigen die Notiz auch',
    'For a Strava ride the note is the one of the ride (the same as on its page)': 'Bei einer Strava-Fahrt ist die Notiz die der Fahrt (dieselbe wie auf ihrer Seite)',
    'On Today tick «Freunde» and tap «Note» in the message, write a line and tap «Done».': 'Hak auf Heute «Freunde» ab, tippe in der Meldung auf «Notiz», schreibe eine Zeile und tippe auf «Fertig».',
    'Open Auswerten › Woche, «Haken-Verlauf», switch to «Liste» and read the note under the line.': 'Öffne Auswerten › Woche, «Haken-Verlauf», wechsle auf «Liste» und lies die Notiz unter der Zeile.',
  },
};
