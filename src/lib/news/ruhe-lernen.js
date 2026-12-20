// «Meditation merkt, wann Ruhe guttut» (Noah «1a 2a 3a 4b 5b» 19.12.2026), Schritt 2: die Frage am Morgen danach, «Was dir hilft» pro Anlass, der Satz um 6:45
export default {
  title: 'Calm days: the app asks and learns',
  lead: 'The morning after a calm day with a meditation, the card «For today» asks once whether it helped. The look back shows what helps you per reason.',
  points: [
    { text: 'The morning after: «Yesterday: …, 3 min of calm. Did it help?» with Yes and Rather not; what did not help comes last', go: { href: '#/', where: 'Today, the card «For today» the morning after a calm day with a meditation.' } },
    { text: '«What helps you» names per reason the exercise that did you most good on such days, with depth and your answers', go: { href: '#/flow/act/meditation/rueckblick', where: 'Meditation, Look back, «What helps you».' } },
    { text: 'The reminder at 6:45 says «Today 10 minutes of calm fit.» on a calm day it knows already, never with a value', go: { href: '#/me/push', where: 'Me, Reminders on the phone, «Daily», Meditation.' } },
  ],
  test: [
    'The morning after a calm day with a meditation open Today: the card asks «Did it help?»; tap Yes, the line is gone.',
    'Open Meditation, Look back: «What helps you» has a row per reason, for example «After a short night».',
  ],
  de: {
    'Calm days: the app asks and learns': 'Ruhe-Tage: die App fragt nach und lernt',
    'The morning after a calm day with a meditation, the card «For today» asks once whether it helped. The look back shows what helps you per reason.':
      'Am Morgen nach einem Ruhe-Tag mit Meditation fragt die Karte «Für heute» einmal, ob es geholfen hat. Der Rückblick zeigt pro Anlass, was dir hilft.',
    'The morning after: «Yesterday: …, 3 min of calm. Did it help?» with Yes and Rather not; what did not help comes last':
      'Am Morgen danach: «Gestern: …, 3 Min. Ruhe. Hat es geholfen?» mit Ja und Eher nicht; was nicht geholfen hat, kommt zuletzt',
    'Today, the card «For today» the morning after a calm day with a meditation.': 'Heute, die Karte «Für heute» am Morgen nach einem Ruhe-Tag mit Meditation.',
    '«What helps you» names per reason the exercise that did you most good on such days, with depth and your answers':
      '«Was dir hilft» nennt pro Anlass die Übung, die dir an solchen Tagen am besten getan hat, mit Tiefe und deinen Antworten',
    'Meditation, Look back, «What helps you».': 'Meditation, Rückblick, «Was dir hilft».',
    'The reminder at 6:45 says «Today 10 minutes of calm fit.» on a calm day it knows already, never with a value':
      'Die Erinnerung um 6:45 sagt an einem schon bekannten Ruhe-Tag «Heute passen 10 Minuten Ruhe.», nie mit einem Wert',
    'Me, Reminders on the phone, «Daily», Meditation.': 'Ich, Erinnerungen aufs Handy, «Täglich», Meditation.',
    'The morning after a calm day with a meditation open Today: the card asks «Did it help?»; tap Yes, the line is gone.':
      'Öffne Heute am Morgen nach einem Ruhe-Tag mit Meditation: die Karte fragt «Hat es geholfen?»; tippe Ja, die Zeile ist weg.',
    'Open Meditation, Look back: «What helps you» has a row per reason, for example «After a short night».':
      'Öffne Meditation, Rückblick: «Was dir hilft» hat eine Zeile pro Anlass, zum Beispiel «Nach einer kurzen Nacht».',
  },
};
