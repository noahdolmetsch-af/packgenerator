// «Heute sagt jede Sache nur einmal» (Noah «a» 07.12.2026, Gesamtklicktest mit echtem Backup): Draussen, Velo-Pflege und der Kilometer-Meilenstein standen mehrfach
export default {
  title: 'Today says each thing once',
  lead: 'With your real data Today said «Outdoors» six times, the bike care four times and the km milestone three times. Each now stands in one place.',
  points: [
    { text: 'Outdoors: the minutes of today stand in the line of «For today» (with +30 min); the chip under the greeting, the field in the body strip and the minutes in the challenge card below are gone', go: { href: '#/' } },
    { text: 'Bike care: the care points stand in «Up now»; «Due today» and the hint of «My tour» no longer repeat them', go: { href: '#/' } },
    { text: 'The next km milestone stands in its own tile, not again in the balance', go: { href: '#/' } },
  ],
  small: [{ box: 'nicer', text: 'Where the place is not on Today (or on the Challenges page) everything says it as before', go: { href: '#/' } }],
  test: [
    'Open Today with a running challenge «Outdoors»: the minutes of today stand once, in the line «x of y min today» under «For today».',
    'With a bike whose chain is due: the care point stands in «Up now» only.',
    'Open Challenges: the card of «Outdoors» is whole there (minutes, sentence, bar).',
  ],
  since: [],
  de: {
    'Today says each thing once': 'Heute sagt jede Sache nur einmal',
    'With your real data Today said «Outdoors» six times, the bike care four times and the km milestone three times. Each now stands in one place.': 'Mit deinen echten Daten sagte Heute «Draussen» sechsmal, die Velo-Pflege viermal und den Kilometer-Meilenstein dreimal. Jedes steht jetzt an einer Stelle.',
    'Outdoors: the minutes of today stand in the line of «For today» (with +30 min); the chip under the greeting, the field in the body strip and the minutes in the challenge card below are gone': 'Draussen: die Minuten von heute stehen in der Zeile von «Für heute» (mit +30 Min); der Chip unter dem Gruss, das Feld im Körperband und die Minuten in der Challenge-Karte unten sind weg',
    'Bike care: the care points stand in «Up now»; «Due today» and the hint of «My tour» no longer repeat them': 'Velo-Pflege: die Pflegepunkte stehen in «Jetzt dran»; «Heute fällig» und der Hinweis in «Meine Tour» wiederholen sie nicht mehr',
    'The next km milestone stands in its own tile, not again in the balance': 'Der nächste Kilometer-Meilenstein steht in seiner Kachel, nicht nochmals in der Balance',
    'Where the place is not on Today (or on the Challenges page) everything says it as before': 'Steht der Platz nicht auf Heute (oder auf der Seite Challenges), sagt jeder Ort es wie vorher',
    'Open Today with a running challenge «Outdoors»: the minutes of today stand once, in the line «x of y min today» under «For today».': 'Öffne Heute mit einer laufenden Challenge «Draussen»: Die Minuten von heute stehen einmal, in der Zeile «x von y Min heute» unter «Für heute».',
    'With a bike whose chain is due: the care point stands in «Up now» only.': 'Bei einem Velo mit fälliger Kette steht der Pflegepunkt nur in «Jetzt dran».',
    'Open Challenges: the card of «Outdoors» is whole there (minutes, sentence, bar).': 'Öffne Challenges: Die Karte «Draussen» ist dort vollständig (Minuten, Satz, Balken).',
  },
};
