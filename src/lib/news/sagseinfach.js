// «Sag's einfach» (Noah «1-5a» 19.12.2026, Thread «User Experience mutiger und unkonventioneller machen», docs/decisions/sagseinfach.md)
export default {
  title: 'Just say it: one sentence becomes a trip',
  lead: 'A trial: write or say a sentence about a trip in the search, and the app shows what it understood and opens New trip with it filled in. Rules on this device, nothing leaves it.',
  since: ['f.sagseinfach'],
  points: [
    { text: 'A sentence like «tomorrow 80 km gravel Albis with the grey one» in the search shows «Understood like this»: day, kind, place, km, bike and nights', go: { href: '#/', where: 'In the search on every page: write a sentence about a trip.' } },
    { text: '«Create trip» opens New trip with it filled in; «Check everything» opens «Help me plan» with the same answers', go: { href: '#/assistent/plan' } },
    { text: 'A trial: after two weeks you decide whether it stays; the switch is under Me › Appearance › To try out', go: { href: '#/me/look' } },
  ],
  test: [
    'Open the search and write «samstag skitour Piz Beverin»: at the top «Understood like this» shows Sat., Ski touring, Piz Beverin and Day ride.',
    'Tap «Create trip»: New trip opens with next Saturday, ski touring and the name Piz Beverin; nothing is saved before you create it.',
    'Under Me › Appearance › To try out switch off «Just say it»: the same sentence shows the search results as before.',
  ],
  de: {
    'Just say it: one sentence becomes a trip': 'Sag’s einfach: ein Satz wird zur Tour',
    'A trial: write or say a sentence about a trip in the search, and the app shows what it understood and opens New trip with it filled in. Rules on this device, nothing leaves it.':
      'Zum Ausprobieren: Schreib oder sag in der Suche einen Satz zu einer Tour. Die App zeigt, was sie verstanden hat, und öffnet «Neue Tour» damit ausgefüllt. Feste Regeln auf diesem Gerät, nichts geht nach draussen.',
    'A sentence like «tomorrow 80 km gravel Albis with the grey one» in the search shows «Understood like this»: day, kind, place, km, bike and nights':
      'Ein Satz wie «morgen 80 km gravel albis mit dem grauen» in der Suche zeigt «So verstanden»: Tag, Art, Ort, km, Velo und Nächte',
    'In the search on every page: write a sentence about a trip.': 'In der Suche auf jeder Seite: schreib einen Satz zu einer Tour.',
    '«Create trip» opens New trip with it filled in; «Check everything» opens «Help me plan» with the same answers':
      '«Tour erstellen» öffnet «Neue Tour» damit ausgefüllt; «Alles prüfen» öffnet «Hilf mir planen» mit denselben Antworten',
    'A trial: after two weeks you decide whether it stays; the switch is under Me › Appearance › To try out':
      'Zum Ausprobieren: Nach zwei Wochen entscheidest du, ob es bleibt; der Schalter steht unter Ich › Darstellung › Zum Ausprobieren',
    'Open the search and write «samstag skitour Piz Beverin»: at the top «Understood like this» shows Sat., Ski touring, Piz Beverin and Day ride.':
      'Öffne die Suche und schreib «samstag skitour Piz Beverin»: Oben zeigt «So verstanden» Sa., Skitour, Piz Beverin und Tagestour.',
    'Tap «Create trip»: New trip opens with next Saturday, ski touring and the name Piz Beverin; nothing is saved before you create it.':
      'Tippe «Tour erstellen»: «Neue Tour» öffnet sich mit dem nächsten Samstag, Skitour und dem Namen Piz Beverin; gespeichert wird erst, wenn du sie erstellst.',
    'Under Me › Appearance › To try out switch off «Just say it»: the same sentence shows the search results as before.':
      'Schalte unter Ich › Darstellung › Zum Ausprobieren «Sag’s einfach» aus: Derselbe Satz zeigt die Suchergebnisse wie bisher.',
  },
};
