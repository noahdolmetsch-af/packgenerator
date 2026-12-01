// «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): after an update one window opens by itself on any page, with the three newest news
export default {
  title: 'A window after every update',
  lead: 'After an update one window opens by itself and shows the three newest news, ready to test.',
  points: [
    { text: 'After an update a window opens by itself on any page, never over something you are doing, with the three newest news, their PR, the first test step, «Show me», «Works» and «Does not work»', go: { href: '#/', where: 'After the next update, a few seconds after you open the app.' } },
    { text: '«Done» closes it for this version, «Later» brings it back at the next opening after an hour; the card on Today is gone', go: { href: '#/me/news', where: 'Me › What is new, the switch «Show the message after updates».' } },
  ],
  small: [{ box: 'fixed', text: 'The window never reloads the app by itself' }],
  test: [
    'After the next update open the app on any page: after a few seconds the window «New since your last visit» opens with three news.',
    'Tap «Later», close and open the app after an hour: the window comes back. Tap «Done»: it stays away.',
    'Open Me › What is new and switch «Show the message after updates» off and on again: after the next start the window is back.',
  ],
  since: [],
  de: {
    'A window after every update': 'Ein Fenster nach jedem Update',
    'After an update one window opens by itself and shows the three newest news, ready to test.': 'Nach einem Update geht ein Fenster von selbst auf und zeigt die drei neuesten Neuheiten, bereit zum Testen.',
    'After an update a window opens by itself on any page, never over something you are doing, with the three newest news, their PR, the first test step, «Show me», «Works» and «Does not work»': 'Nach einem Update geht auf jeder Seite ein Fenster von selbst auf, nie über etwas, das du gerade tust, mit den drei neuesten Neuheiten, ihrer PR, dem ersten Testschritt, «Zeig mir», «Klappt» und «Klappt nicht»',
    'After the next update, a few seconds after you open the app.': 'Nach dem nächsten Update, ein paar Sekunden nach dem Öffnen der App.',
    '«Done» closes it for this version, «Later» brings it back at the next opening after an hour; the card on Today is gone': '«Fertig» schliesst es für diese Version, «Später» holt es beim nächsten Öffnen nach einer Stunde zurück; die Karte auf Heute fällt weg',
    'Me › What is new, the switch «Show the message after updates».': 'Ich › Was ist neu, der Schalter «Meldung nach Updates zeigen».',
    'The window never reloads the app by itself': 'Das Fenster lädt die App nie von selbst neu',
    'After the next update open the app on any page: after a few seconds the window «New since your last visit» opens with three news.': 'Öffne nach dem nächsten Update die App auf einer beliebigen Seite: nach ein paar Sekunden geht das Fenster «Neu seit deinem letzten Besuch» mit drei Neuheiten auf.',
    'Tap «Later», close and open the app after an hour: the window comes back. Tap «Done»: it stays away.': 'Tippe auf «Später», schliesse die App und öffne sie nach einer Stunde: Das Fenster kommt wieder. Tippe auf «Fertig»: Es bleibt weg.',
    'Open Me › What is new and switch «Show the message after updates» off and on again: after the next start the window is back.': 'Öffne Ich › Was ist neu und schalte «Meldung nach Updates zeigen» aus und wieder an: Nach dem nächsten Start ist das Fenster wieder da.',
  },
};
