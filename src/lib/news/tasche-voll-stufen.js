// «Tasche voll, Stufen, Verschleiss, Cut-offs» (Noah 06.12.2026 «1-4a», Thread «Ideen aus ChatGPT-Analyse prüfen»): four small gaps in places that already exist
export default {
  title: 'Full bags, levels, wear and cut-offs',
  lead: 'Four hints in places you know: how full a bag is, why a thing is on the list, which part wears out, how tight a cut-off is.',
  points: [
    { text: 'In the packing list a bag says «82 % full» in a line under its name, closed too, and the weight card shows the litres of each bag', go: { href: '#/pack', where: 'Shows in Pack when the bag and its things have litres in your gear; without litres nothing is guessed.', steps: [{ text: 'Weight' }] } },
    { text: 'Every row has a level: Must (first aid, your block «Standard»), Advised (a rule brought it) or Optional (you marked it «Leave at home»); «Why?» starts with it, «Your suggestion» counts them', go: { href: '#/pack/vorschlag', where: 'Open «Your suggestion» of a trip, or tap «Why?» next to a row in the packing list.', steps: [{ text: 'Your suggestion' }] } },
    { text: '«Ready to go?» and the point «Bike» of the race planning name a part that reaches the end of its life on the trip; the point «Hours per day and stops» shows the tightest cut-off', go: { href: '#/race', where: 'Shows when a bike part has little life left for the route, or when a checkpoint has a cut-off in the race plan.', steps: [{ sel: '[data-planung]' }] } },
  ],
  small: [{ box: 'new', text: 'Only hints: nothing is blocked and nothing is guessed; a cut-off under 2 hours is marked' }],
  test: [
    'In Pack open a trip with a bag whose litres are typed and put things in until it is over 80 %: a line under the name says «… % full».',
    'Tap «Why?» next to a row that a rule put there: the window starts with «Advised».',
    'Open «Your suggestion» of the same trip: a quiet line counts Must, Advised and Optional.',
    'In a race open the planning and look at «Bike» and «Hours per day and stops».',
  ],
  since: [],
  de: {
    'Full bags, levels, wear and cut-offs': 'Volle Taschen, Stufen, Verschleiss und Cut-offs',
    'Four hints in places you know: how full a bag is, why a thing is on the list, which part wears out, how tight a cut-off is.': 'Vier Hinweise an bekannten Stellen: wie voll eine Tasche ist, warum ein Teil auf der Liste steht, welches Teil verschleisst und wie knapp ein Cut-off ist.',
    'In the packing list a bag says «82 % full» in a line under its name, closed too, and the weight card shows the litres of each bag': 'In der Packliste sagt eine Tasche schon in einer Zeile unter dem Namen «82 % voll», auch zugeklappt, und die Gewichtskarte zeigt die Liter jeder Tasche',
    'Shows in Pack when the bag and its things have litres in your gear; without litres nothing is guessed.': 'Steht in Packen, wenn die Tasche und ihre Teile in deinem Material Liter haben; ohne Liter wird nichts geraten.',
    'Every row has a level: Must (first aid, your block «Standard»), Advised (a rule brought it) or Optional (you marked it «Leave at home»); «Why?» starts with it, «Your suggestion» counts them': 'Jede Zeile hat eine Stufe: Pflicht (Erste Hilfe, dein Block «Standard»), Empfohlen (eine Regel hat es gebracht) oder Optional (du hast es als «Zu Hause lassen» markiert); «Warum?» beginnt damit, «Dein Vorschlag» zählt sie',
    'Open «Your suggestion» of a trip, or tap «Why?» next to a row in the packing list.': 'Öffne «Dein Vorschlag» einer Tour oder tippe in der Packliste neben einer Zeile auf «Warum?».',
    '«Ready to go?» and the point «Bike» of the race planning name a part that reaches the end of its life on the trip; the point «Hours per day and stops» shows the tightest cut-off': '«Bereit zur Abfahrt?» und der Punkt «Velo» der Rennplanung nennen ein Teil, das auf der Tour am Ende seiner Lebensdauer ist; der Punkt «Stunden pro Tag und Stopps» zeigt den engsten Cut-off',
    'Shows when a bike part has little life left for the route, or when a checkpoint has a cut-off in the race plan.': 'Steht, wenn ein Velo-Teil für die Strecke zu wenig Lebensdauer hat oder wenn ein Checkpoint im Rennplan einen Cut-off hat.',
    'Only hints: nothing is blocked and nothing is guessed; a cut-off under 2 hours is marked': 'Nur Hinweise: nichts wird gesperrt und nichts geraten; ein Cut-off unter 2 Stunden wird markiert',
    'In Pack open a trip with a bag whose litres are typed and put things in until it is over 80 %: a line under the name says «… % full».': 'Öffne in Packen eine Tour mit einer Tasche, deren Liter eingetragen sind, und lege Teile hinein, bis sie über 80 % ist: eine Zeile unter dem Namen sagt «… % voll».',
    'Tap «Why?» next to a row that a rule put there: the window starts with «Advised».': 'Tippe neben einer Zeile, die eine Regel gebracht hat, auf «Warum?»: das Fenster beginnt mit «Empfohlen».',
    'Open «Your suggestion» of the same trip: a quiet line counts Must, Advised and Optional.': 'Öffne «Dein Vorschlag» derselben Tour: eine ruhige Zeile zählt Pflicht, Empfohlen und Optional.',
    'In a race open the planning and look at «Bike» and «Hours per day and stops».': 'Öffne bei einem Rennen die Planung und schau bei «Velo» und «Stunden pro Tag und Stopps» nach.',
  },
};
