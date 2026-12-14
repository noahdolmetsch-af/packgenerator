// «Eine Velo-Seite pro Velo» (Navigationstest 13.12.2026, Vorschlag 4; Noah «2b» 13.12.2026 14:41): one strip joins the five views of a bike
export default {
  title: 'One page for each bike',
  lead: 'Care, wear, setup, workshop and folder of a bike are one tap apart.',
  points: [
    { text: 'On every view of a bike a strip under the title joins them: Care · Wear · Setup · Workshop · Folder. The bike stays the same when you switch', go: { href: '#/bikes?tab=care', where: 'Open the care of a bike: the strip stands under its title.' } },
    { text: 'The old addresses stay as they were; the overview of all bikes («Care», «Workshop») stays too', go: null },
  ],
  small: [],
  test: ['Open Bikes, then «Open care» on a bike: under the title stands «Care · Wear · Setup · Workshop · Folder».', 'Tap «Wear»: the wear of the same bike opens, with the strip. Tap «Folder»: its folder opens.'],
  since: [],
  de: {
    'One page for each bike': 'Eine Seite pro Velo',
    'Care, wear, setup, workshop and folder of a bike are one tap apart.': 'Pflege, Verschleiss, Setup, Werkstatt und Mappe eines Velos sind einen Tipp voneinander entfernt.',
    'On every view of a bike a strip under the title joins them: Care · Wear · Setup · Workshop · Folder. The bike stays the same when you switch': 'Auf jeder Ansicht eines Velos verbindet sie ein Reiter unter dem Titel: Pflege · Verschleiss · Setup · Werkstatt · Mappe. Beim Wechseln bleibt es dasselbe Velo',
    'Open the care of a bike: the strip stands under its title.': 'Öffne die Pflege eines Velos: der Reiter steht unter dem Titel.',
    'The old addresses stay as they were; the overview of all bikes («Care», «Workshop») stays too': 'Die alten Adressen bleiben, wie sie waren; die Übersicht über alle Velos («Pflege», «Werkstatt») bleibt auch',
    'Open Bikes, then «Open care» on a bike: under the title stands «Care · Wear · Setup · Workshop · Folder».': 'Öffne Velos, dann «Pflege öffnen» bei einem Velo: unter dem Titel steht «Pflege · Verschleiss · Setup · Werkstatt · Mappe».',
    'Tap «Wear»: the wear of the same bike opens, with the strip. Tap «Folder»: its folder opens.': 'Tippe auf «Verschleiss»: der Verschleiss desselben Velos öffnet sich, mit dem Reiter. Tippe auf «Mappe»: seine Mappe öffnet sich.',
  },
};
