// «Alle Fitbit-Daten» (Noah 07.12.2026 «2a» «3a», dazu 08.12.2026 «Zonenminuten statt Schritte» im Körper-Band): the parts of a workout that the watch counted itself, and the band
export default {
  title: 'More from your Fitbit watch',
  lead: 'A workout of your watch now shows the minutes in its zones, the times per kilometre and the rounds. The body band on Today shows your active zone minutes instead of the steps.',
  points: [
    { text: 'The page of a workout of the watch shows the minutes in the four zones of the watch (with the beats of that day), the time per kilometre and the rounds', go: { href: '#/flow/training?view=list', where: 'Active › Training › Activities: open a workout from your watch.' } },
    { text: 'The band «Your body today» shows your active zone minutes with yesterday under them, instead of the steps; the steps stay in «Details»', go: { href: '#/', where: 'Today, «Your body today»: «Zone minutes» with «yesterday …» under the number; the steps are in «Details».' } },
    { text: 'The line «Only to look at …» under the band is gone', go: { href: '#/', where: 'Today, «Your body today»: the band ends after the values and hints.' } },
  ],
  small: [],
  test: [
    'Open a workout of your watch in Active › Training › Activities (a run, a gym session): below the time in your zones stand the minutes in the four zones of the watch, and, when the watch sent them, the times per kilometre and the rounds.',
    'Open Today and look at «Your body today»: next to the resting pulse stand the zone minutes with «yesterday …» under them. Tap «Details»: the steps are still there with all other values.',
  ],
  since: [],
  de: {
    'More from your Fitbit watch': 'Mehr von deiner Fitbit-Uhr',
    'A workout of your watch now shows the minutes in its zones, the times per kilometre and the rounds. The body band on Today shows your active zone minutes instead of the steps.': 'Ein Training deiner Uhr zeigt jetzt die Minuten in ihren Zonen, die Zwischenzeiten und die Runden. Das Körper-Band auf Heute zeigt die Aktivzonenminuten statt der Schritte.',
    'The page of a workout of the watch shows the minutes in the four zones of the watch (with the beats of that day), the time per kilometre and the rounds': 'Die Seite eines Trainings der Uhr zeigt die Minuten in den vier Zonen der Uhr (mit den Schlägen dieses Tages), die Zeit pro Kilometer und die Runden',
    'Active › Training › Activities: open a workout from your watch.': 'Aktiv › Training › Aktivitäten: ein Training deiner Uhr öffnen.',
    'The band «Your body today» shows your active zone minutes with yesterday under them, instead of the steps; the steps stay in «Details»': 'Das Band «Dein Körper heute» zeigt deine Aktivzonenminuten mit dem Wert von gestern darunter, statt der Schritte; die Schritte bleiben in «Details»',
    'Today, «Your body today»: «Zone minutes» with «yesterday …» under the number; the steps are in «Details».': 'Heute, «Dein Körper heute»: «Zonenminuten» mit «gestern …» unter der Zahl; die Schritte stehen in «Details».',
    'The line «Only to look at …» under the band is gone': 'Der Satz «Nur zum Anschauen …» unter dem Band ist weg',
    'Today, «Your body today»: the band ends after the values and hints.': 'Heute, «Dein Körper heute»: das Band endet nach den Werten und Hinweisen.',
    'Open a workout of your watch in Active › Training › Activities (a run, a gym session): below the time in your zones stand the minutes in the four zones of the watch, and, when the watch sent them, the times per kilometre and the rounds.': 'Öffne ein Training deiner Uhr in Aktiv › Training › Aktivitäten (ein Lauf, ein Gym-Training): Unter der Zeit in deinen Zonen stehen die Minuten in den vier Zonen der Uhr und, wenn die Uhr sie gesendet hat, die Zwischenzeiten pro Kilometer und die Runden.',
    'Open Today and look at «Your body today»: next to the resting pulse stand the zone minutes with «yesterday …» under them. Tap «Details»: the steps are still there with all other values.': 'Öffne Heute und schau «Dein Körper heute» an: Neben dem Ruhepuls stehen die Zonenminuten mit «gestern …» darunter. Tippe auf «Details»: Die Schritte stehen dort weiter mit allen anderen Werten.',
  },
};
