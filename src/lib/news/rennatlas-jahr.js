// «Rennatlas: Jahr und kurze Liste» (Noah 29.11.2026 «1a 2a 3a 4a»): Reiter «Jahr» mit allen Rennen, kurze Liste, einheitliche Favoriten-Zahlen
export default {
  title: 'Race atlas: the whole year and a shorter list',
  lead: 'The new tab «Year» shows every race of your file on one year. The list starts short: yours and the next 20.',
  points: [
    { text: 'Race atlas › Year: January to December with all races as thin bars; yours are strong, overlaps red. A tap opens the race, a tap on a month shows it in the list. On a phone: twelve month rows with the number of races and the names of yours', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }, { text: 'Tap «Year»' }] } },
    { text: 'Race atlas › List: first yours and the next 20 races; «Show … more races by month» opens the rest as closed months', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
    { text: 'Favourites are counted the same on the list and on the map: «6 favourites (2 also registered)»; races without a day stand in one line at the end of the year', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }, { text: 'Tap «Map»' }] } },
  ],
  test: [
    'Go to Trips › Races › «Race atlas» (with your file loaded): the list is short, «Show … more races by month» is at its end.',
    'Tap «Show … more races by month» and open one month; «Show fewer races» closes them again.',
    'Tap «Year»: all races stand on the year; tap a month name and the list shows only that month.',
    'Tap «Map»: the line under the title counts favourites as the list does.',
  ],
  since: [],
  de: {
    'Tap «Year»': 'Tippe auf «Jahr»',
    'Tap «Map»': 'Tippe auf «Karte»',
    'Race atlas: the whole year and a shorter list': 'Rennatlas: das ganze Jahr und eine kürzere Liste',
    'The new tab «Year» shows every race of your file on one year. The list starts short: yours and the next 20.': 'Der neue Reiter «Jahr» zeigt alle Rennen deiner Datei auf einem Jahr. Die Liste beginnt kurz: deine Rennen und die nächsten 20.',
    'Race atlas › Year: January to December with all races as thin bars; yours are strong, overlaps red. A tap opens the race, a tap on a month shows it in the list. On a phone: twelve month rows with the number of races and the names of yours': 'Rennatlas › Jahr: Januar bis Dezember mit allen Rennen als dünne Balken; deine sind kräftig, Überschneidungen rot. Tippen öffnet das Rennen, Tippen auf einen Monat zeigt ihn in der Liste. Am Handy: zwölf Monatszeilen mit der Zahl der Rennen und den Namen deiner Rennen',
    'Race atlas › List: first yours and the next 20 races; «Show … more races by month» opens the rest as closed months': 'Rennatlas › Liste: zuerst deine Rennen und die nächsten 20; «Noch … Rennen nach Monaten zeigen» öffnet den Rest als eingeklappte Monate',
    'Favourites are counted the same on the list and on the map: «6 favourites (2 also registered)»; races without a day stand in one line at the end of the year': 'Favoriten werden in Liste und Karte gleich gezählt: «6 Favoriten (2 davon auch angemeldet)»; Rennen ohne Tag stehen in einer Zeile am Ende des Jahres',
    'Go to Trips › Races › «Race atlas» (with your file loaded): the list is short, «Show … more races by month» is at its end.': 'Geh zu Touren › Rennen › «Rennatlas» (mit geladener Datei): Die Liste ist kurz, am Ende steht «Noch … Rennen nach Monaten zeigen».',
    'Tap «Show … more races by month» and open one month; «Show fewer races» closes them again.': 'Tippe auf «Noch … Rennen nach Monaten zeigen» und öffne einen Monat; «Weniger Rennen zeigen» schliesst sie wieder.',
    'Tap «Year»: all races stand on the year; tap a month name and the list shows only that month.': 'Tippe auf «Jahr»: Alle Rennen stehen auf dem Jahr; tippe auf einen Monatsnamen, die Liste zeigt nur diesen Monat.',
    'Tap «Map»: the line under the title counts favourites as the list does.': 'Tippe auf «Karte»: Die Zeile unter dem Titel zählt Favoriten wie die Liste.',
  },
};
