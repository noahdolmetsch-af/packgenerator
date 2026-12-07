// «Zonenminuten statt Schritte im Körper-Band» (Noah 08.12.2026): das Band zeigt die Aktivzonenminuten von Fitbit mit gestern darunter
export default {
  title: 'Zone minutes in your body band',
  lead: 'The band «Your body today» shows your active zone minutes from Fitbit, today and yesterday, instead of the steps.',
  points: [
    { text: 'Active zone minutes stand in «Your body today» with yesterday\'s value under them; the steps stay in «Details»', go: { href: '#/', where: 'Today, «Your body today»: «Zone minutes» with «yesterday …» under the number; the steps are in «Details».' } },
    { text: 'The line «Only to look at …» under the band is gone', go: { href: '#/', where: 'Today, «Your body today»: the band ends after the values and hints.' } },
  ],
  test: ['Open Today and look at «Your body today»: next to the resting pulse stand the zone minutes with «yesterday …».', 'Tap «Details»: the steps are still there with all other values.'],
  since: [],
  de: {
    'Zone minutes in your body band': 'Zonenminuten im Körper-Band',
    'The band «Your body today» shows your active zone minutes from Fitbit, today and yesterday, instead of the steps.': 'Das Band «Dein Körper heute» zeigt deine Aktivzonenminuten von Fitbit, heute und gestern, statt der Schritte.',
    'Active zone minutes stand in «Your body today» with yesterday\'s value under them; the steps stay in «Details»': 'Die Aktivzonenminuten stehen in «Dein Körper heute» mit dem Wert von gestern darunter; die Schritte bleiben in «Details»',
    'Today, «Your body today»: «Zone minutes» with «yesterday …» under the number; the steps are in «Details».': 'Heute, «Dein Körper heute»: «Zonenminuten» mit «gestern …» unter der Zahl; die Schritte stehen in «Details».',
    'The line «Only to look at …» under the band is gone': 'Der Satz «Nur zum Anschauen …» unter dem Band ist weg',
    'Today, «Your body today»: the band ends after the values and hints.': 'Heute, «Dein Körper heute»: das Band endet nach den Werten und Hinweisen.',
    'Open Today and look at «Your body today»: next to the resting pulse stand the zone minutes with «yesterday …».': 'Öffne Heute und schau «Dein Körper heute» an: neben dem Ruhepuls stehen die Zonenminuten mit «gestern …».',
    'Tap «Details»: the steps are still there with all other values.': 'Tippe auf «Details»: die Schritte stehen dort weiter mit allen anderen Werten.',
  },
};
