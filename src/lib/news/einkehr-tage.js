// «Einkehr je Tag» (Noah 12.12.2026, Ausbau der Tourenvorschläge «3a»): bei Touren über mehrere Tage stehen die Orte unter ihrem Tag.
export default {
  title: 'Stops for every day of a tour of several days',
  lead: 'On a tour of several days the places for a stop stand under their day, and the hours and the open check count from the start of that day.',
  points: [
    { text: 'The stops of a tour of several days stand under «Day 1», «Day 2» … with the km of the day', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour of two days › A stop on the way.' } },
    { text: 'A stop on day 2 says how long after the start of that day you get there, and whether it is open then', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour of two days › A stop on the way.' } },
    { text: 'The longest stretch without a stop is counted per day, not over the night', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour of two days › A stop on the way.' } },
  ],
  test: ['Open Tour suggestions and a tour of two or three days (the title says «2 days» in the list), scroll to «A stop on the way»: the places stand under «Day 1 · km …» and «Day 2 · km …».', 'A place on day 2 says «there after about 20 min» counted from the start of that day.'],
  since: [],
  de: {
    'Stops for every day of a tour of several days': 'Einkehr für jeden Tag einer Tour über mehrere Tage',
    'On a tour of several days the places for a stop stand under their day, and the hours and the open check count from the start of that day.': 'Bei einer Tour über mehrere Tage stehen die Orte für einen Halt unter ihrem Tag, und die Stunden und die Öffnungszeit zählen ab dem Start dieses Tages.',
    'The stops of a tour of several days stand under «Day 1», «Day 2» … with the km of the day': 'Die Orte einer Tour über mehrere Tage stehen unter «Tag 1», «Tag 2» … mit den Kilometern des Tages.',
    'Tour suggestions › a tour of two days › A stop on the way.': 'Tourenvorschläge › eine Tour über zwei Tage › Eine Einkehr unterwegs.',
    'A stop on day 2 says how long after the start of that day you get there, and whether it is open then': 'Ein Ort am zweiten Tag sagt, wie lange nach dem Start dieses Tages du ankommst und ob er dann offen ist.',
    'The longest stretch without a stop is counted per day, not over the night': 'Das längste Stück ohne Halt zählt je Tag, nicht über die Nacht.',
    'Open Tour suggestions and a tour of two or three days (the title says «2 days» in the list), scroll to «A stop on the way»: the places stand under «Day 1 · km …» and «Day 2 · km …».': 'Öffne die Tourenvorschläge und eine Tour über zwei oder drei Tage, scrolle zu «Eine Einkehr unterwegs»: Die Orte stehen unter «Tag 1 · km …» und «Tag 2 · km …».',
    'A place on day 2 says «there after about 20 min» counted from the start of that day.': 'Ein Ort am zweiten Tag sagt «dort nach etwa 20 Min.», gezählt ab dem Start dieses Tages.',
  },
};
