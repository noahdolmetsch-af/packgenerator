// «Erster Einstieg» (Noah 07.12.2026 «1a 2a 3a 4a 5a»): the first start is shorter and leads to the next step
export default {
  title: 'A clearer first start',
  lead: 'The first start of the app now says what to do next, remembers «Later» and leads from step to step.',
  points: [
    { text: 'While the app is new, «Start here» stands right under the greeting; the idea row and the goal cards wait until you have a trip or gear', go: null },
    { text: 'The welcome window asks what brings you here; your picks decide which examples come in', go: null },
    { text: '«Later» in the welcome window rests for 3 days; «Look first? Fill with examples ›» stays in «Start here»', go: null },
    { text: 'After the examples come in, a button «See the example trip ›» opens it', go: null },
    { text: '«Continue to step 2» opens the gear page, «Continue to step 3» opens the new trip', go: null },
  ],
  small: [],
  test: [
    'Open the app in a new browser tab with no data: the welcome window asks «What brings you here?» with three picks.',
    'Tap «Later»: reload the page, the window stays away; «Start here» stands under the greeting.',
    'In «Start here» tap «Fill with examples ›»: a message offers «See the example trip ›».',
  ],
  since: [],
  de: {
    'A clearer first start': 'Ein klarerer erster Start',
    'The first start of the app now says what to do next, remembers «Later» and leads from step to step.': 'Der erste Start sagt jetzt, was als Nächstes zu tun ist, merkt sich «Später» und führt von Schritt zu Schritt.',
    'While the app is new, «Start here» stands right under the greeting; the idea row and the goal cards wait until you have a trip or gear': 'Solange die App neu ist, steht «Starte hier» direkt unter dem Gruss; Ideenzeile und Zielkarten warten, bis du eine Tour oder Material hast',
    'The welcome window asks what brings you here; your picks decide which examples come in': 'Das Willkommensfenster fragt, wofür du kommst; deine Wahl entscheidet, welche Beispiele hereinkommen',
    '«Later» in the welcome window rests for 3 days; «Look first? Fill with examples ›» stays in «Start here»': '«Später» im Willkommensfenster ruht 3 Tage; «Erst ansehen? Mit Beispielen füllen ›» bleibt in «Starte hier»',
    'After the examples come in, a button «See the example trip ›» opens it': 'Wenn die Beispiele da sind, öffnet ein Knopf «Beispiel-Tour ansehen ›» sie',
    '«Continue to step 2» opens the gear page, «Continue to step 3» opens the new trip': '«Weiter zu Schritt 2» öffnet die Material-Seite, «Weiter zu Schritt 3» die neue Tour',
    'Open the app in a new browser tab with no data: the welcome window asks «What brings you here?» with three picks.': 'Öffne die App in einem neuen Browser-Tab ohne Daten: Das Willkommensfenster fragt «Wofür kommst du?» mit drei Auswahlfeldern.',
    'Tap «Later»: reload the page, the window stays away; «Start here» stands under the greeting.': 'Tippe auf «Später»: Lade die Seite neu, das Fenster bleibt weg; «Starte hier» steht unter dem Gruss.',
    'In «Start here» tap «Fill with examples ›»: a message offers «See the example trip ›».': 'Tippe in «Starte hier» auf «Mit Beispielen füllen ›»: Eine Meldung bietet «Beispiel-Tour ansehen ›» an.',
  },
};
