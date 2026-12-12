// «Meine Einkehr-Orte» (Noah 07.12.2026, Idee 2.2): ein Daumen und eine Zeile je Ort für einen Halt.
export default {
  title: 'Your own places for a stop',
  lead: 'Give a place for a stop a thumb and one line. The app shows it again when a tour passes the place.',
  points: [
    { text: 'On the tour page every place for a stop has «Good stop» and «Not again» and a line for your note; the chip «Your places» shows only the ones you rated', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Stop on the way.' } },
    { text: 'In the debrief of a trip the stops you planned are listed with the same thumb and line: «Where did you stop?»', go: { href: '#/review', where: 'Debrief › Where did you stop?' } },
    { text: 'Where you choose your stops («Where do you want to stop?») your thumb and note stand under the place', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Plan as a trip.' } },
  ],
  test: ['Open a tour in Tour suggestions that has places for a stop and tap «Good stop» under one: it turns green and a line for your note appears.', 'Type a note, tap elsewhere, reload the page: thumb and note are still there.', 'The chip «Your places» in the list of stops now shows only that place.'],
  since: [],
  de: {
    'Your own places for a stop': 'Deine eigenen Orte für einen Halt',
    'Give a place for a stop a thumb and one line. The app shows it again when a tour passes the place.': 'Gib einem Ort für einen Halt einen Daumen und eine Zeile. Die App zeigt sie wieder, wenn eine Tour an dem Ort vorbeiführt.',
    'On the tour page every place for a stop has «Good stop» and «Not again» and a line for your note; the chip «Your places» shows only the ones you rated': 'Auf der Tourseite hat jeder Ort für einen Halt «Gut» und «Nicht nochmal» und eine Zeile für deine Notiz; der Knopf «Meine Orte» zeigt nur die, die du bewertet hast.',
    'Tour suggestions › a tour › Stop on the way.': 'Tourenvorschläge › eine Tour › Einkehr unterwegs.',
    'In the debrief of a trip the stops you planned are listed with the same thumb and line: «Where did you stop?»': 'Im Rückblick einer Tour stehen die geplanten Halte mit demselben Daumen und derselben Zeile: «Wo hast du eingekehrt?»',
    'Debrief › Where did you stop?': 'Rückblick › Wo hast du eingekehrt?',
    'Where you choose your stops («Where do you want to stop?») your thumb and note stand under the place': 'Dort, wo du deine Halte auswählst («Wo willst du einkehren?»), stehen dein Daumen und deine Notiz unter dem Ort.',
    'Tour suggestions › Plan as a trip.': 'Tourenvorschläge › Als Tour planen.',
    'Open a tour in Tour suggestions that has places for a stop and tap «Good stop» under one: it turns green and a line for your note appears.': 'Öffne in den Tourenvorschlägen eine Tour mit Orten für einen Halt und tippe bei einem auf «Gut»: Der Knopf wird grün und eine Zeile für deine Notiz erscheint.',
    'Type a note, tap elsewhere, reload the page: thumb and note are still there.': 'Schreibe eine Notiz, tippe daneben und lade die Seite neu: Daumen und Notiz sind noch da.',
    'The chip «Your places» in the list of stops now shows only that place.': 'Der Knopf «Meine Orte» in der Liste der Halte zeigt jetzt nur diesen Ort.',
  },
};
