// «Bist du gefahren?» (Noah 21.12.2026 «1b 2d 3a 4b»): a planned trip whose date passed does not count as ridden until you say «Yes»
export default {
  title: 'A planned trip counts only when you rode it',
  lead: 'When the date of a planned trip has passed, the app asks «Did you ride?» and counts it only after your «Yes».',
  points: [
    { text: 'On Today the question «Did you ride?» stands in «Up now» for every planned trip whose date has passed, with «Yes», «Not ridden» and «Different …» (moved, only a part); a ride the app saw becomes one tap «Yes, that was it»', go: { href: '#/', where: 'Today › Up now, the day after a planned trip.' } },
    { text: 'Until you answer, the trip counts nowhere as ridden (look-back, year, sports, Gipfelbuch); after 14 days the app stops asking and the trip says «not confirmed»', go: { href: '#/trips', where: 'On the trip page the band says «Not confirmed».' } },
    { text: 'The morning after the last day a quiet message asks «Did you ride?» (switch it off in Reminders on the phone)', go: { href: '#/me/push', where: 'Me › Reminders on the phone › Daily › «Trip question».' } },
  ],
  small: [{ box: 'new', text: '«Different …» offers «Moved» (new start day) and «Only a part» (days ridden); every answer has Undo' }],
  test: [
    'Open a planned trip whose last day was yesterday: Today asks «Did you ride?» in «Up now».',
    'Tap «Different …», choose «Moved», pick a new day: the trip is planned again on that day (Undo is offered).',
    'Tap «Yes» on another trip: it counts as ridden and the debrief card follows.',
    'Look at Look-back › Trips: a trip you did not answer is not counted.',
  ],
  since: [],
  de: {
    'A planned trip counts only when you rode it': 'Eine geplante Tour zählt erst, wenn du sie gefahren bist',
    'When the date of a planned trip has passed, the app asks «Did you ride?» and counts it only after your «Yes».': 'Ist das Datum einer geplanten Tour vorbei, fragt die App «Bist du gefahren?» und zählt sie erst nach deinem «Ja».',
    'On Today the question «Did you ride?» stands in «Up now» for every planned trip whose date has passed, with «Yes», «Not ridden» and «Different …» (moved, only a part); a ride the app saw becomes one tap «Yes, that was it»': 'Auf Heute steht die Frage «Bist du gefahren?» in «Jetzt dran» für jede geplante Tour mit vorbeigegangenem Datum, mit «Ja», «Nicht gefahren» und «Anders …» (verschoben, nur ein Teil); eine Fahrt, die die App gesehen hat, wird zu einem Tipp «Ja, das war sie»',
    'Today › Up now, the day after a planned trip.': 'Heute › Jetzt dran, am Tag nach einer geplanten Tour.',
    'Until you answer, the trip counts nowhere as ridden (look-back, year, sports, Gipfelbuch); after 14 days the app stops asking and the trip says «not confirmed»': 'Bis du antwortest, zählt die Tour nirgends als gefahren (Rückblick, Jahr, Sportarten, Gipfelbuch); nach 14 Tagen fragt die App nicht mehr und die Tour sagt «nicht bestätigt»',
    'On the trip page the band says «Not confirmed».': 'Auf der Tour-Seite steht im Band «Nicht bestätigt».',
    'The morning after the last day a quiet message asks «Did you ride?» (switch it off in Reminders on the phone)': 'Am Morgen nach dem letzten Tag fragt eine leise Mitteilung «Bist du gefahren?» (ausschalten unter Erinnerungen aufs Handy)',
    'Me › Reminders on the phone › Daily › «Trip question».': 'Ich › Erinnerungen aufs Handy › Täglich › «Tourfrage».',
    '«Different …» offers «Moved» (new start day) and «Only a part» (days ridden); every answer has Undo': '«Anders …» bietet «Verschoben» (neuer Starttag) und «Nur ein Teil» (gefahrene Tage); jede Antwort hat Rückgängig',
    'Open a planned trip whose last day was yesterday: Today asks «Did you ride?» in «Up now».': 'Öffne eine geplante Tour, deren letzter Tag gestern war: Heute fragt in «Jetzt dran» «Bist du gefahren?».',
    'Tap «Different …», choose «Moved», pick a new day: the trip is planned again on that day (Undo is offered).': 'Tippe auf «Anders …», wähle «Verschoben» und einen neuen Tag: Die Tour ist an diesem Tag wieder geplant (Rückgängig wird angeboten).',
    'Tap «Yes» on another trip: it counts as ridden and the debrief card follows.': 'Tippe bei einer anderen Tour auf «Ja»: Sie zählt als gefahren und die Rückblick-Karte folgt.',
    'Look at Look-back › Trips: a trip you did not answer is not counted.': 'Sieh dir Rückblick › Touren an: Eine Tour, die du nicht beantwortet hast, wird nicht gezählt.',
  },
};
