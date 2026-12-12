// «Matsch genau sagen» (Noah 12.12.2026, Ausbau der Tourenvorschläge «2a»): nach Regen nennt die Tour die rutschigen Kilometer.
export default {
  title: 'Wet trails: how many kilometres are slippery',
  lead: 'After rain a tour suggestion now says how many kilometres of single trail are slippery and that the rest rides well.',
  points: [
    { text: 'After at least 5 mm of rain in two days the weather lines of a tour name the slippery kilometres of single trail', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Weather for this tour.' } },
    { text: 'A tour without single trail still says that it stays easy to ride', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › list of tours.' } },
  ],
  test: ['Open Tour suggestions and look at a tour with a lot of single trail on a day after rain: the line says «about … km of single trail are slippery».', 'Open the tour: the same line stands under «Weather for this tour».', 'A gravel tour says «easy to ride».'],
  since: [],
  de: {
    'Wet trails: how many kilometres are slippery': 'Nasse Wege: wie viele Kilometer sind rutschig',
    'After rain a tour suggestion now says how many kilometres of single trail are slippery and that the rest rides well.': 'Nach Regen sagt ein Tourenvorschlag jetzt, wie viele Kilometer Singletrail rutschig sind und dass sich der Rest gut fährt.',
    'After at least 5 mm of rain in two days the weather lines of a tour name the slippery kilometres of single trail': 'Nach mindestens 5 mm Regen in zwei Tagen nennt die Wetterzeile einer Tour die rutschigen Kilometer Singletrail.',
    'Tour suggestions › a tour › Weather for this tour.': 'Tourenvorschläge › eine Tour › Wetter für diese Tour.',
    'A tour without single trail still says that it stays easy to ride': 'Eine Tour ohne Singletrail sagt weiterhin, dass sie gut fahrbar bleibt.',
    'Tour suggestions › list of tours.': 'Tourenvorschläge › Liste der Touren.',
    'Open Tour suggestions and look at a tour with a lot of single trail on a day after rain: the line says «about … km of single trail are slippery».': 'Öffne die Tourenvorschläge und sieh dir an einem Tag nach Regen eine Tour mit viel Singletrail an: Die Zeile sagt «Etwa … km Singletrail sind rutschig».',
    'Open the tour: the same line stands under «Weather for this tour».': 'Öffne die Tour: Dieselbe Zeile steht unter «Wetter für diese Tour».',
    'A gravel tour says «easy to ride».': 'Eine Kiestour sagt «gut fahrbar».',
  },
};
