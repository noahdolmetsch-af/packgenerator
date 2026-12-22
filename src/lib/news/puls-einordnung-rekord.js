// «Tiefster Puls intelligenter», Schritt 2 (Noah «1b 2c 3a 4a 5a» 21.12.2026, Thread «Meditations-Puls speichern und auswerten»)
export default {
  title: 'Your quiet low point now has a place among your sessions',
  lead: 'The card «Pulse» says in words whether the quiet low point was in your lowest fifth, in the middle or in your highest fifth, and marks a record. The morning after a record you get a message.',
  points: [
    { text: 'The card «Pulse» names the place of the quiet low point among your sessions, from 10 sessions on', go: { href: '#/flow/act/meditation/log?view=list', where: 'Open a session from the log: the card «Pulse».' } },
    { text: 'A session with your quietest low point so far, or in weeks, gets a mark «Your quietest low point …»', go: { href: '#/flow/act/meditation/log?view=list', where: 'Open the newest session if its low point was the quietest.' } },
    { text: 'The morning after a record the reminder says so, never with a value; it can be switched off with the pulse reminder', go: { href: '#/me/push', where: 'Reminders › card «Daily» › «Meditation pulse».' } },
  ],
  test: [
    'Open Meditation › Log › List and a session with a pulse: under the numbers one line says «in the lowest fifth of your … sessions», «in the middle …» or «in the highest fifth …».',
    'When the quiet low point was the quietest so far, a line with a medal says «Your quietest low point so far»; with 3 or more weeks since the last as low one, «… in … weeks».',
  ],
  since: [],
  de: {
    'Your quiet low point now has a place among your sessions': 'Dein ruhiger Tiefpunkt hat jetzt einen Platz unter deinen Sitzungen',
    'The card «Pulse» says in words whether the quiet low point was in your lowest fifth, in the middle or in your highest fifth, and marks a record. The morning after a record you get a message.': 'Die Karte «Puls» sagt in Worten, ob der ruhige Tiefpunkt im tiefsten Fünftel, in der Mitte oder im höchsten Fünftel deiner Sitzungen lag, und zeichnet einen Rekord aus. Am Morgen nach einem Rekord kommt eine Mitteilung.',
    'The card «Pulse» names the place of the quiet low point among your sessions, from 10 sessions on': 'Die Karte «Puls» nennt den Platz des ruhigen Tiefpunkts unter deinen Sitzungen, ab 10 Sitzungen',
    'Open a session from the log: the card «Pulse».': 'Öffne eine Sitzung aus dem Protokoll: die Karte «Puls».',
    'A session with your quietest low point so far, or in weeks, gets a mark «Your quietest low point …»': 'Eine Sitzung mit deinem ruhigsten Tiefpunkt bisher oder seit Wochen bekommt eine Marke «Dein ruhigster Tiefpunkt …»',
    'Open the newest session if its low point was the quietest.': 'Öffne die neuste Sitzung, wenn ihr Tiefpunkt der ruhigste war.',
    'The morning after a record the reminder says so, never with a value; it can be switched off with the pulse reminder': 'Am Morgen nach einem Rekord sagt es die Erinnerung, nie mit einem Wert; sie lässt sich mit der Puls-Erinnerung ausschalten',
    'Reminders › card «Daily» › «Meditation pulse».': 'Erinnerungen › Karte «Täglich» › «Meditations-Puls».',
    'Open Meditation › Log › List and a session with a pulse: under the numbers one line says «in the lowest fifth of your … sessions», «in the middle …» or «in the highest fifth …».': 'Öffne Meditation › Protokoll › Liste und eine Sitzung mit Puls: Unter den Zahlen steht eine Zeile «im tiefsten Fünftel deiner … Sitzungen», «mitten in …» oder «im höchsten Fünftel …».',
    'When the quiet low point was the quietest so far, a line with a medal says «Your quietest low point so far»; with 3 or more weeks since the last as low one, «… in … weeks».': 'War der ruhige Tiefpunkt der ruhigste bisher, steht eine Zeile mit Medaille «Dein ruhigster Tiefpunkt bisher»; war der letzte so tiefe 3 oder mehr Wochen her, «… seit … Wochen».',
  },
};
