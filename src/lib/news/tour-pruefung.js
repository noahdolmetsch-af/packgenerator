// Tour-Prüfung «Neuland-Runde»: Strecke mit nummerierten Anstiegen, Taschen, Licht und Verpflegung für eine lange Nachtfahrt (Noah 29.11.2026 «A», «1a 2a 3a 4a 5b»; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Long night ride: route, bags, light and food',
  lead: 'The tour page of a long ride into the night checks the route, the bags, your lights and the food.',
  points: [
    { text: 'The map names start and finish and shows every real climb (4 % or more on average) as a numbered dot; a tap opens it with bottom height, riding time and fountains', go: { href: '#/pack' } },
    { text: 'A bottle cage with more than 6 things asks for a bag, and the light hint counts the dark hours against your lights', go: { href: '#/pack' } },
    { text: 'A line under the packing list gives the carbohydrates and water of your food plan for the riding hours', go: { href: '#/pack' } },
  ],
  test: ['Open a planned tour with a GPX route: the map names start and finish and shows a numbered dot for every climb; tap a dot and the climb opens below.', 'On a long ride into the night read the hint «You ride after sunset»: it names the dark hours and each of your lights with «lasts» or «does not last»; many things in one bottle cage ask for a bag.', 'Under the packing list read the food line: carbohydrates with your products and the litres of water for the riding hours.'],
  de: {
    'Long night ride: route, bags, light and food': 'Lange Nachtfahrt: Strecke, Taschen, Licht und Verpflegung',
    'The tour page of a long ride into the night checks the route, the bags, your lights and the food.': 'Die Tour-Seite einer langen Fahrt in die Nacht prüft die Strecke, die Taschen, deine Lichter und das Essen.',
    'The map names start and finish and shows every real climb (4 % or more on average) as a numbered dot; a tap opens it with bottom height, riding time and fountains': 'Die Karte nennt Start und Ziel und zeigt jeden echten Anstieg (im Schnitt ab 4 %) als nummerierten Punkt; ein Tipp öffnet ihn mit Höhe unten, Fahrzeit und Brunnen',
    'A bottle cage with more than 6 things asks for a bag, and the light hint counts the dark hours against your lights': 'Ein Flaschenhalter mit mehr als 6 Sachen fragt nach einer Tasche, und der Licht-Hinweis rechnet die Dunkelstunden gegen deine Lichter',
    'A line under the packing list gives the carbohydrates and water of your food plan for the riding hours': 'Eine Zeile unter der Packliste nennt die Kohlenhydrate und das Wasser deines Verpflegungsplans für die Fahrstunden',
    'Open a planned tour with a GPX route: the map names start and finish and shows a numbered dot for every climb; tap a dot and the climb opens below.': 'Öffne eine geplante Tour mit GPX-Strecke: die Karte nennt Start und Ziel und zeigt für jeden Anstieg einen nummerierten Punkt; tippe auf einen Punkt, dann öffnet sich der Anstieg darunter.',
    'On a long ride into the night read the hint «You ride after sunset»: it names the dark hours and each of your lights with «lasts» or «does not last»; many things in one bottle cage ask for a bag.': 'Lies bei einer langen Fahrt in die Nacht den Hinweis «Du fährst nach Sonnenuntergang»: er nennt die Dunkelstunden und jedes deiner Lichter mit «reicht» oder «reicht nicht»; viele Sachen in einem Flaschenhalter fragen nach einer Tasche.',
    'Under the packing list read the food line: carbohydrates with your products and the litres of water for the riding hours.': 'Lies unter der Packliste die Verpflegungszeile: Kohlenhydrate mit deinen Produkten und die Liter Wasser für die Fahrstunden.',
  },
};
