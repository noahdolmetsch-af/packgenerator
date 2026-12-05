// «Challenge Draussen aus einem Guss» (Noah 03.12.2026 «1-5a»): chip under the greeting, day x of y, a quiet milestone, «Today only 30 min», the reminder offered at the start
export default {
  title: 'The Outdoors challenge is easier to see',
  lead: 'A chip under the greeting, the day of the challenge, and the phone reminder offered right at the start.',
  points: [
    { text: 'Under the greeting on Today the chip «Outdoors» shows today’s minutes against the goal; a tap opens the challenge', go: { href: '#/', steps: [{ sel: '[data-goal-outdoor]' }], where: 'Today, under the greeting, while the Outdoors challenge runs.' } },
    { text: 'In «For today» the line says «Day 13 of 40 · 12 days in a row», and a quiet line marks half time and 7, 14 and 21 days in a row', go: { href: '#/', steps: [{ sel: '[data-cl-day]' }], where: 'Today › For today, while the Outdoors challenge runs.' } },
    { text: 'On a day of weak recovery the app offers «Today only 30 min»; one tap, Undo, the days in a row stay', go: { href: '#/', steps: [{ sel: '[data-challenge-line]' }], where: 'Today › For today, on a day of weak recovery.' } },
  ],
  small: [
    { box: 'new', text: 'Starting the challenge offers the daily phone reminder (switch it off any time); it now says how many minutes are missing and until when it stays dry' },
    { box: 'new', text: 'The minutes of the challenge count in «What does me good» and the balance; the question «Outside» in «Your questions» rests while the challenge runs' },
  ],
  test: [
    'On Today look under the greeting: the chip «Outdoors» shows the minutes of today; tap it.',
    'In «For today» the line Outdoors says which day of the challenge it is and how many days in a row.',
    'Tap «+30 min»: the chip shows the same minutes.',
    'Me › Reminders or the card Outdoors: start a new challenge, the reminder is ticked and can be switched off.',
  ],
  since: [],
  de: {
    'The Outdoors challenge is easier to see': 'Die Challenge Draussen ist besser zu sehen',
    'A chip under the greeting, the day of the challenge, and the phone reminder offered right at the start.': 'Ein Chip unter dem Gruss, der Tag der Challenge und die Handy-Erinnerung gleich beim Start.',
    'Under the greeting on Today the chip «Outdoors» shows today’s minutes against the goal; a tap opens the challenge': 'Unter dem Gruss auf Heute zeigt der Chip «Draussen» die Minuten von heute gegen das Ziel; ein Tipp öffnet die Challenge',
    'Today, under the greeting, while the Outdoors challenge runs.': 'Heute, unter dem Gruss, solange die Challenge Draussen läuft.',
    'In «For today» the line says «Day 13 of 40 · 12 days in a row», and a quiet line marks half time and 7, 14 and 21 days in a row': 'In «Für heute» sagt die Zeile «Tag 13 von 40 · 12 Tage in Folge»; eine ruhige Zeile markiert Halbzeit sowie 7, 14 und 21 Tage in Folge',
    'Today › For today, while the Outdoors challenge runs.': 'Heute › Für heute, solange die Challenge Draussen läuft.',
    'On a day of weak recovery the app offers «Today only 30 min»; one tap, Undo, the days in a row stay': 'An einem Tag mit schwacher Erholung bietet die App «Heute nur 30 Min» an; ein Tipp, Rückgängig, die Tage in Folge bleiben',
    'Today › For today, on a day of weak recovery.': 'Heute › Für heute, an einem Tag mit schwacher Erholung.',
    'Starting the challenge offers the daily phone reminder (switch it off any time); it now says how many minutes are missing and until when it stays dry': 'Beim Start der Challenge wird die tägliche Handy-Erinnerung angeboten (jederzeit abschaltbar); sie sagt jetzt, wie viele Minuten fehlen und bis wann es trocken bleibt',
    'The minutes of the challenge count in «What does me good» and the balance; the question «Outside» in «Your questions» rests while the challenge runs': 'Die Minuten der Challenge zählen in «Was mir gut tut» und in der Balance; die Frage «Draussen» in «Wi gaht\'s?» ruht, solange die Challenge läuft',
    'On Today look under the greeting: the chip «Outdoors» shows the minutes of today; tap it.': 'Schau auf Heute unter den Gruss: Der Chip «Draussen» zeigt die Minuten von heute; tippe darauf.',
    'In «For today» the line Outdoors says which day of the challenge it is and how many days in a row.': 'In «Für heute» sagt die Zeile Draussen, der wievielte Tag der Challenge es ist und wie viele Tage in Folge.',
    'Tap «+30 min»: the chip shows the same minutes.': 'Tippe auf «+30 Min»: Der Chip zeigt dieselben Minuten.',
    'Me › Reminders or the card Outdoors: start a new challenge, the reminder is ticked and can be switched off.': 'Starte eine neue Challenge (Karte Draussen): Die Erinnerung ist angehakt und lässt sich abwählen.',
  },
};
