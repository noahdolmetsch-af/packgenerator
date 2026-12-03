// «Versorgungs-Check» (Noah 02.12.2026 «1a 2a 3a 4c»): fifth tick «Versorgung» on the next race in «Kommende»
export default {
  title: 'Supply check for your next race',
  lead: 'The next race now shows the longest stretch without a shop or water, once its route is loaded.',
  points: [
    { text: 'Trips › Races › Coming: the next race has a fifth tick «Supply» with the longest stretch of the route without a shop, restaurant, petrol station or water', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
    { text: 'You set the limit yourself («Limit: 80 km» under the tick); a longer stretch turns the tick orange and leads to the route', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
  ],
  test: [
    'Go to Trips › Races and open the sample race; load its route and its stops (Prepare › Route and stops).',
    'Go back to «Coming»: the next race shows the tick «Supply» with the longest stretch without a shop or water.',
    'Tap «Limit: 80 km», enter 40: a stretch longer than 40 km turns the tick orange, «Show on the route» leads to the route.',
  ],
  since: [],
  de: {
    'Supply check for your next race': 'Versorgungs-Check für dein nächstes Rennen',
    'The next race now shows the longest stretch without a shop or water, once its route is loaded.': 'Das nächste Rennen zeigt jetzt die längste Strecke ohne Laden oder Wasser, sobald seine Route geladen ist.',
    'Trips › Races › Coming: the next race has a fifth tick «Supply» with the longest stretch of the route without a shop, restaurant, petrol station or water': 'Touren › Rennen › Kommende: Das nächste Rennen hat einen fünften Haken «Versorgung» mit der längsten Strecke der Route ohne Laden, Restaurant, Tankstelle oder Wasser',
    'You set the limit yourself («Limit: 80 km» under the tick); a longer stretch turns the tick orange and leads to the route': 'Die Grenze stellst du selbst ein («Grenze: 80 km» unter dem Haken); eine längere Strecke färbt den Haken orange und führt zur Route',
    'Go to Trips › Races and open the sample race; load its route and its stops (Prepare › Route and stops).': 'Geh zu Touren › Rennen und öffne das Muster-Rennen; lade seine Route und seine Stopps (Vorbereiten › Route und Stopps).',
    'Go back to «Coming»: the next race shows the tick «Supply» with the longest stretch without a shop or water.': 'Geh zurück zu «Kommende»: Das nächste Rennen zeigt den Haken «Versorgung» mit der längsten Strecke ohne Laden oder Wasser.',
    'Tap «Limit: 80 km», enter 40: a stretch longer than 40 km turns the tick orange, «Show on the route» leads to the route.': 'Tippe auf «Grenze: 80 km», gib 40 ein: Eine Strecke über 40 km färbt den Haken orange, «Auf der Strecke zeigen» führt zur Route.',
  },
};
