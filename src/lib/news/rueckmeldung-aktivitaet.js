// «Eine ruhige Rückmeldung für jeden Haken» Schritt 1 (Noah «1a 2a 3a 4a 5a» 07.12.2026): one sentence for activities that counted by themselves
export default {
  title: 'A sentence for every activity',
  lead: 'When Strava or your watch counts an activity by itself, «Last activity» on Today now says one sentence about it, like after a tick by hand.',
  points: [{ text: 'On Today, «Last activity» shows one line, for example the day in a row', go: { href: '#/', where: 'Today, in the card «Last activity», once an activity has counted.' } }],
  test: ['Open Today: in the card «Last activity» a line stands under the numbers, if the activity counted as a tick.', 'Tick a sport by hand: the message below still shows a sentence, as before.'],
  de: {
    'A sentence for every activity': 'Ein Satz zu jeder Aktivität',
    'When Strava or your watch counts an activity by itself, «Last activity» on Today now says one sentence about it, like after a tick by hand.': 'Zählt Strava oder deine Uhr eine Aktivität von selbst, sagt «Letzte Aktivität» auf Heute jetzt einen Satz dazu, wie nach einem Haken von Hand.',
    'On Today, «Last activity» shows one line, for example the day in a row': 'Auf Heute zeigt «Letzte Aktivität» eine Zeile, zum Beispiel den wievielten Tag in Folge',
    'Today, in the card «Last activity», once an activity has counted.': 'Heute, in der Karte «Letzte Aktivität», sobald eine Aktivität gezählt hat.',
    'Open Today: in the card «Last activity» a line stands under the numbers, if the activity counted as a tick.': 'Öffne Heute: In der Karte «Letzte Aktivität» steht unter den Zahlen eine Zeile, wenn die Aktivität als Haken gezählt hat.',
    'Tick a sport by hand: the message below still shows a sentence, as before.': 'Hake einen Sport von Hand ab: Die Meldung unten zeigt wie bisher einen Satz.',
  },
};
