// Reparatur «Karten auf der Touren-Übersicht» (Noah 20.12.2026 «karten nicht mehr sichtbar»): die Strecke bleibt am Tourtag sichtbar
export default {
  title: 'Your route stays on the card on the day of the trip',
  lead: 'In Trips › Planned a trip that starts today shows its route again, and a ski route without a profile says its numbers.',
  points: [
    { text: 'A trip on its day («Under way») keeps the shape of its route on its card', go: { href: '#/trips', steps: [{ sel: '#trips-plan' }] } },
    { text: 'A route without a profile shows km, metres climbed and the highest point next to its shape', go: { href: '#/trips', steps: [{ sel: '#trips-plan' }] } },
  ],
  small: [],
  test: ['Open Trips › Overview.', 'A trip with a route that starts today shows its shape under «Planned».', 'A ski tour with a route shows «… km · ↑ … Hm · highest point … m» next to the shape.'],
  since: [],
  ohneBild: 'The fictional data of the picture tool has no trip that starts today and no ski route without a profile, so its picture would show nothing new; the PR has its own pictures from a fixture with such trips.',
  de: {
    'Your route stays on the card on the day of the trip': 'Die Strecke bleibt am Tourtag auf der Karte',
    'In Trips › Planned a trip that starts today shows its route again, and a ski route without a profile says its numbers.': 'In Touren › Geplant zeigt eine Tour, die heute beginnt, wieder ihre Strecke, und eine Skiroute ohne Profil nennt ihre Zahlen.',
    'A trip on its day («Under way») keeps the shape of its route on its card': 'Eine Tour an ihrem Tag («Unterwegs») behält die Form ihrer Strecke auf der Karte',
    'A route without a profile shows km, metres climbed and the highest point next to its shape': 'Eine Strecke ohne Höhenprofil zeigt neben der Form km, Höhenmeter und den höchsten Punkt',
    'Open Trips › Overview.': 'Touren › Übersicht öffnen.',
    'A trip with a route that starts today shows its shape under «Planned».': 'Eine Tour mit Strecke, die heute beginnt, zeigt unter «Geplant» ihre Form.',
    'A ski tour with a route shows «… km · ↑ … Hm · highest point … m» next to the shape.': 'Eine Skitour mit Strecke zeigt neben der Form «… km · ↑ … Hm · höchster Punkt … m».',
  },
};
