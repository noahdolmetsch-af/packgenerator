// «Hast du alles gebraucht?» (Noah «1a 2a» 19.12.2026, Thread «Unbenutztes Material nach Touren erkennen»)
export default {
  title: 'Did you use everything? One question after the tour',
  lead: 'The debrief asks once whether you used everything, and shows every item as a tile with its photo. Only an answer teaches the app; a trip without one no longer counts as «everything used».',
  points: [
    { text: 'In the debrief «What did you not need?»: «Yes, everything» or «No, I tap them», then one tap per tile on what stayed in the bag', go: { href: '#/trips', where: 'Open a finished trip and its debrief: the question stands on top of «What did you not need?».' } },
  ],
  small: [
    { box: 'nicer', text: '«Never used» in Material and the «3× not used» on the packing list now count only trips with an answer', go: { href: '#/gear' } },
  ],
  test: [
    'Open the debrief of a finished trip: on top of «What did you not need?» stands «Did you use everything?», below it a tile per item (photo or symbol).',
    'Tap «Yes, everything»: the line below says «Everything used». Tap a tile: it is struck through, «No, I tap them» is on.',
    'Tap «Yes, everything» again: the mark goes, «Undo» brings it back.',
  ],
  since: [],
  de: {
    'Did you use everything? One question after the tour': 'Hast du alles gebraucht? Eine Frage nach der Tour',
    'The debrief asks once whether you used everything, and shows every item as a tile with its photo. Only an answer teaches the app; a trip without one no longer counts as «everything used».':
      'Der Rückblick fragt einmal, ob du alles gebraucht hast, und zeigt jedes Teil als Kachel mit Foto. Nur eine Antwort bringt der App etwas bei; eine Tour ohne Antwort zählt nicht mehr als «alles gebraucht».',
    'In the debrief «What did you not need?»: «Yes, everything» or «No, I tap them», then one tap per tile on what stayed in the bag':
      'Im Rückblick bei «Was hast du nicht gebraucht?»: «Ja, alles» oder «Nein, ich tippe an», dann ein Tipp auf jede Kachel, die in der Tasche blieb',
    'Open a finished trip and its debrief: the question stands on top of «What did you not need?».': 'Öffne eine vergangene Tour und ihren Rückblick: Die Frage steht zuoberst bei «Was hast du nicht gebraucht?».',
    '«Never used» in Material and the «3× not used» on the packing list now count only trips with an answer':
      '«Nie gebraucht» in Material und «3× nicht gebraucht» auf der Packliste zählen jetzt nur Touren mit Antwort',
    'Open the debrief of a finished trip: on top of «What did you not need?» stands «Did you use everything?», below it a tile per item (photo or symbol).':
      'Öffne den Rückblick einer vergangenen Tour: Zuoberst bei «Was hast du nicht gebraucht?» steht «Hast du alles gebraucht?», darunter eine Kachel pro Teil (Foto oder Zeichen).',
    'Tap «Yes, everything»: the line below says «Everything used». Tap a tile: it is struck through, «No, I tap them» is on.':
      'Tippe «Ja, alles»: Die Zeile darunter sagt «Alles gebraucht». Tippe auf eine Kachel: Sie ist durchgestrichen, «Nein, ich tippe an» ist gewählt.',
    'Tap «Yes, everything» again: the mark goes, «Undo» brings it back.': 'Tippe nochmals «Ja, alles»: Die Markierung verschwindet, «Rückgängig» holt sie zurück.',
  },
};
