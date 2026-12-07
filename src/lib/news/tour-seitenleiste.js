// «Tour in der Seitenleiste» (Noah «1-5a» 07.12.2026, Navigation Punkt 1)
export default {
  title: 'A tour in the sidebar, «Step 1 of 5»',
  lead: 'On a computer the sidebar shows the tour you are in: the way back to all trips, the tour and its five steps. The bar at the bottom counts Analysis as the fifth step.',
  points: [
    { text: 'Inside a tour the sidebar under «Trips» shows «All trips», the tour and its five steps (Planning, Preparing, On the way, Afterwards, Analysis); the step you are on is marked', go: { href: '#/trips', where: 'On a computer open a tour: the sidebar names it and its steps.' } },
    { text: 'The bar at the bottom says «Step 1 of 5» instead of «of 4», because Analysis is the fifth step', go: { href: '#/trips', where: 'Inside a tour the bar at the bottom says «Step 1 of 5».' } },
  ],
  small: [],
  test: [
    'On a computer (1440 px wide) open a planned tour: under «Trips» in the sidebar stand «All trips», the name of the tour and its steps, the first one is marked; the bar at the bottom says «Step 1 of 5».',
    'Tap «Preparing» in the sidebar: the packing page opens and «Preparing» is marked; tap «All trips»: the sidebar shows the pages of Trips again; on a phone nothing changes.',
  ],
  since: [],
  de: {
    'A tour in the sidebar, «Step 1 of 5»': 'Eine Tour in der Seitenleiste, «Schritt 1 von 5»',
    'On a computer the sidebar shows the tour you are in: the way back to all trips, the tour and its five steps. The bar at the bottom counts Analysis as the fifth step.': 'Am Computer zeigt die Seitenleiste die Tour, in der du bist: den Weg zurück zu allen Touren, die Tour und ihre fünf Schritte. Die Leiste unten zählt die Auswertung als fünften Schritt.',
    'Inside a tour the sidebar under «Trips» shows «All trips», the tour and its five steps (Planning, Preparing, On the way, Afterwards, Analysis); the step you are on is marked': 'In einer Tour zeigt die Seitenleiste unter «Touren» «Alle Touren», die Tour und ihre fünf Schritte (Planen, Vorbereiten, Unterwegs, Danach, Auswertung); der Schritt, auf dem du bist, ist markiert',
    'On a computer open a tour: the sidebar names it and its steps.': 'Am Computer eine Tour öffnen: Die Seitenleiste nennt sie und ihre Schritte.',
    'The bar at the bottom says «Step 1 of 5» instead of «of 4», because Analysis is the fifth step': 'Die Leiste unten sagt «Schritt 1 von 5» statt «von 4», weil die Auswertung der fünfte Schritt ist',
    'Inside a tour the bar at the bottom says «Step 1 of 5».': 'In einer Tour sagt die Leiste unten «Schritt 1 von 5».',
    'On a computer (1440 px wide) open a planned tour: under «Trips» in the sidebar stand «All trips», the name of the tour and its steps, the first one is marked; the bar at the bottom says «Step 1 of 5».': 'Am Computer (1440 px breit) eine geplante Tour öffnen: Unter «Touren» in der Seitenleiste stehen «Alle Touren», der Name der Tour und ihre Schritte, der erste ist markiert; die Leiste unten sagt «Schritt 1 von 5».',
    'Tap «Preparing» in the sidebar: the packing page opens and «Preparing» is marked; tap «All trips»: the sidebar shows the pages of Trips again; on a phone nothing changes.': '«Vorbereiten» in der Seitenleiste antippen: Die Packseite öffnet und «Vorbereiten» ist markiert; «Alle Touren» antippen: Die Seitenleiste zeigt wieder die Seiten von Touren; am Handy ändert sich nichts.',
  },
};
