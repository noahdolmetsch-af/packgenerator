// «Einkehr als ruhige Zeilen» (Noah «1a» 13.12.2026, Thread «Lange Seiten einklappen und vereinfachen»): jeder Ort eine Zeile, Start und Tag 2 zugeklappt
export default {
  title: 'A stop on the way as quiet rows',
  lead: 'Every place for a stop is one short row now; links and your thumb come on a tap. The tour page is about a third shorter.',
  points: [
    { text: 'A place shows only its name, kind, km, the time you get there and whether it is open; tap the row for the links, the hours of the day and your thumb', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'The start is one line («Start Mon, 14.12. at 09:00»); tap it to change the day or the time', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'On a tour of several days day 1 is open and the other days are closed, with the number of places and how many are open', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour of two days › A stop on the way.' } },
  ],
  test: ['Open Tour suggestions and a tour with places for a stop: each place is two or three short lines; tap one and the links and the thumb appear.', 'Tap the line «Start …»: the days and the time come; change the day and the places say again if they are open.', 'On a tour of two days: «Day 2» is closed and says how many places it has; tap it to open it.'],
  since: [],
  de: {
    'A stop on the way as quiet rows': 'Die Einkehr als ruhige Zeilen',
    'Every place for a stop is one short row now; links and your thumb come on a tap. The tour page is about a third shorter.': 'Jeder Ort für einen Halt ist jetzt eine kurze Zeile; Links und dein Daumen kommen auf Tipp. Die Tourseite ist etwa ein Drittel kürzer.',
    'A place shows only its name, kind, km, the time you get there and whether it is open; tap the row for the links, the hours of the day and your thumb': 'Ein Ort zeigt nur Name, Art, km, die Zeit bis dorthin und ob er offen ist; tippe die Zeile an für die Links, die Zeiten des Tages und deinen Daumen.',
    'Tour suggestions › a tour › A stop on the way.': 'Tourenvorschläge › eine Tour › Eine Einkehr unterwegs.',
    'The start is one line («Start Mon, 14.12. at 09:00»); tap it to change the day or the time': 'Der Start ist eine Zeile («Start Mo., 14.12. um 09:00»); tippe sie an, um Tag oder Zeit zu ändern.',
    'On a tour of several days day 1 is open and the other days are closed, with the number of places and how many are open': 'Bei einer Tour über mehrere Tage ist Tag 1 offen und die anderen Tage sind zu, mit der Zahl der Orte und wie viele offen sind.',
    'Tour suggestions › a tour of two days › A stop on the way.': 'Tourenvorschläge › eine Tour über zwei Tage › Eine Einkehr unterwegs.',
    'Open Tour suggestions and a tour with places for a stop: each place is two or three short lines; tap one and the links and the thumb appear.': 'Öffne die Tourenvorschläge und eine Tour mit Orten für einen Halt: Jeder Ort sind zwei oder drei kurze Zeilen; tippe einen an, dann erscheinen die Links und der Daumen.',
    'Tap the line «Start …»: the days and the time come; change the day and the places say again if they are open.': 'Tippe auf die Zeile «Start …»: Die Tage und die Zeit erscheinen; ändere den Tag, und die Orte sagen neu, ob sie offen sind.',
    'On a tour of two days: «Day 2» is closed and says how many places it has; tap it to open it.': 'Bei einer Tour über zwei Tage: «Tag 2» ist zu und nennt die Zahl der Orte; tippe darauf, um ihn zu öffnen.',
  },
};
