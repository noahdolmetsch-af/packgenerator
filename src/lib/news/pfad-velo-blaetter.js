// Reparatur nach «Ein ruhigerer Seitenanfang» (PR 2078): Velo-Blätter behalten den Weg zurück
export default {
  title: 'The way back on bike sheets',
  lead: 'Bike sheets such as the Workshop order or the Pick-up check show the way back above the title again.',
  points: [
    { text: 'Bike sheets (folder, Workshop order, Pick-up check) show «Place › Page» above the title again, so you always find the way back', go: { href: '#/bikes', where: 'Open a bike, then a sheet from its folder: the way back stands above the title.' } },
  ],
  small: [],
  test: [
    'Open a bike, then its folder and the Workshop order: above the title the way back to «Werkstatt & Belege» stands again.',
    'Open Woche on the phone: there is still no line «Woche › Diese Woche» above the title.',
  ],
  since: [],
  ohneBild: 'A single line above the title of a sheet returns; it is a repair of the last release and has no place of its own that lights up.',
  de: {
    'The way back on bike sheets': 'Der Weg zurück auf Velo-Blättern',
    'Bike sheets such as the Workshop order or the Pick-up check show the way back above the title again.': 'Velo-Blätter wie der Werkstatt-Auftrag oder der Abhol-Check zeigen den Weg zurück wieder über dem Titel.',
    'Bike sheets (folder, Workshop order, Pick-up check) show «Place › Page» above the title again, so you always find the way back': 'Velo-Blätter (Mappe, Werkstatt-Auftrag, Abhol-Check) zeigen über dem Titel wieder «Ort › Seite», so findest du immer zurück',
    'Open a bike, then a sheet from its folder: the way back stands above the title.': 'Öffne ein Velo und dann ein Blatt aus seiner Mappe: Der Weg zurück steht über dem Titel.',
    'Open a bike, then its folder and the Workshop order: above the title the way back to «Werkstatt & Belege» stands again.': 'Öffne ein Velo, dann seine Mappe und den Werkstatt-Auftrag: Über dem Titel steht wieder der Weg zurück zu «Werkstatt & Belege».',
    'Open Woche on the phone: there is still no line «Woche › Diese Woche» above the title.': 'Öffne Woche am Handy: Über dem Titel steht weiterhin keine Zeile «Woche › Diese Woche».',
  },
};
