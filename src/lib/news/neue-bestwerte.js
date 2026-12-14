// «Neue Bestwerte» (Noah «A-E alle» 13.12.2026): the app notices a new lowest resting pulse or highest HRV and tells you
export default {
  title: 'New bests of your body',
  lead: 'The app now notices when your resting pulse is the lowest, or your HRV the highest, in at least 60 days, and tells you on your phone.',
  points: [
    { text: 'A sentence like «Your resting pulse of 45 today is the lowest in 65 days» stands on Today and at the top of Form and Recovery, with what came before: the night\'s sleep and a rest day', go: { href: '#/flow/form', where: 'At the top of «What stands out» in Form and Recovery.' } },
    { text: 'The list «My bests» shows your lowest resting pulse, highest HRV, longest ride, most climbing and best 20-minute power with their dates', go: { href: '#/flow/form', where: 'Closed list at the end of «What stands out».' } },
    { text: 'Two new switches «New bests» and «Bests of the week» send a message to your phone, at most one a day and one on Sunday evening', go: { href: '#/me/push', where: 'In «Reminders to your phone», group «Day».' } },
  ],
  small: [],
  test: [
    'Open Form and Recovery: if your resting pulse or HRV is a best of at least 60 days, a sentence stands at the top of «What stands out».',
    'Open «My bests» at the end of the same card: five rows with a date each.',
    'Open Me › Reminders to your phone: «New bests» and «Bests of the week» are on once reminders are on.',
  ],
  since: [],
  ohneBild: 'The sentence and the list are small; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'New bests of your body': 'Neue Bestwerte deines Körpers',
    'The app now notices when your resting pulse is the lowest, or your HRV the highest, in at least 60 days, and tells you on your phone.': 'Die App merkt jetzt, wenn dein Ruhepuls so tief oder deine HFV so hoch ist wie seit mindestens 60 Tagen nicht, und sagt es dir aufs Handy.',
    'A sentence like «Your resting pulse of 45 today is the lowest in 65 days» stands on Today and at the top of Form and Recovery, with what came before: the night\'s sleep and a rest day': 'Ein Satz wie «Dein Ruhepuls von 45 heute ist der tiefste seit 65 Tagen» steht auf Heute und oben in Form und Erholung, dazu was davor war: der Schlaf der Nacht und ein Ruhetag',
    'At the top of «What stands out» in Form and Recovery.': 'Oben in «Was auffällt» in Form und Erholung.',
    'The list «My bests» shows your lowest resting pulse, highest HRV, longest ride, most climbing and best 20-minute power with their dates': 'Die Liste «Meine Bestwerte» zeigt deinen tiefsten Ruhepuls, die höchste HFV, die längste Fahrt, die meisten Höhenmeter und die beste 20-Minuten-Leistung mit Datum',
    'Closed list at the end of «What stands out».': 'Eingeklappte Liste am Ende von «Was auffällt».',
    'Two new switches «New bests» and «Bests of the week» send a message to your phone, at most one a day and one on Sunday evening': 'Zwei neue Schalter «Neue Bestwerte» und «Bestwerte der Woche» schicken eine Mitteilung aufs Handy, höchstens eine pro Tag und eine am Sonntagabend',
    'In «Reminders to your phone», group «Day».': 'In «Erinnerungen aufs Handy», Gruppe «Alltag».',
    'Open Form and Recovery: if your resting pulse or HRV is a best of at least 60 days, a sentence stands at the top of «What stands out».': 'Öffne Form und Erholung: Ist dein Ruhepuls oder deine HFV ein Bestwert von mindestens 60 Tagen, steht oben in «Was auffällt» ein Satz.',
    'Open «My bests» at the end of the same card: five rows with a date each.': 'Öffne «Meine Bestwerte» am Ende derselben Karte: fünf Zeilen mit je einem Datum.',
    'Open Me › Reminders to your phone: «New bests» and «Bests of the week» are on once reminders are on.': 'Öffne Ich › Erinnerungen aufs Handy: «Neue Bestwerte» und «Bestwerte der Woche» sind an, sobald die Erinnerungen an sind.',
  },
};
