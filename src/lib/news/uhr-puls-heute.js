// Puls der Uhr auf «Letzte Aktivität» (Noah 07.12.2026 «1a» «4a», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'The pulse of your watch on the last activity',
  lead: 'A workout that only your watch recorded, like an indoor run, now shows its pulse on Heute: time in each zone, a readable curve you can tap for exact values, and the distance.',
  points: [
    { text: 'The card «Last activity» on Heute shows the time in the pulse zones and a pulse curve with a scale that you can tap for the exact value, for workouts of your watch, and the distance when the watch knows it', go: { href: '#/', where: 'Heute: the card «Last activity» at the top.' } },
    { text: 'When a Strava activity has no pulse but your watch recorded the same session, the card takes the pulse of the watch and says so in a small word «Pulse from your watch»', go: { href: '#/', where: 'Heute: the card «Last activity» at the top.' } },
  ],
  small: [],
  test: [
    'Open Heute after a workout that only the watch recorded (for example an indoor run): the card «Last activity» shows a bar with the time in each pulse zone, a short line with the zone that took longest and a pulse curve. Tap the curve: a line above it says the exact pulse, minute and zone.',
    'Look at the numbers of that card: the distance of the watch stands next to the time and the average pulse.',
    'Open Heute after a Zwift ride that Strava has without a pulse: the same bar and curve stand there with the small word «Pulse from your watch».',
  ],
  since: [],
  de: {
    'The pulse of your watch on the last activity': 'Der Puls deiner Uhr auf «Letzte Aktivität»',
    'A workout that only your watch recorded, like an indoor run, now shows its pulse on Heute: time in each zone, a readable curve you can tap for exact values, and the distance.': 'Ein Training, das nur deine Uhr aufgezeichnet hat, zum Beispiel ein Lauf in der Halle, zeigt seinen Puls jetzt auf Heute: Zeit in jeder Zone, eine lesbare Kurve zum Antippen und die Strecke.',
    'The card «Last activity» on Heute shows the time in the pulse zones and a pulse curve with a scale that you can tap for the exact value, for workouts of your watch, and the distance when the watch knows it': 'Die Karte «Letzte Aktivität» auf Heute zeigt bei Trainings der Uhr die Zeit in den Pulszonen und eine Pulskurve mit Skala, die du antippen kannst, dazu die Strecke, wenn die Uhr sie kennt',
    'When a Strava activity has no pulse but your watch recorded the same session, the card takes the pulse of the watch and says so in a small word «Pulse from your watch»': 'Hat eine Strava-Aktivität keinen Puls, die Uhr aber dieselbe Einheit mitgeschrieben, nimmt die Karte den Puls der Uhr und sagt es mit dem kleinen Wort «Puls von der Uhr»',
    'Heute: the card «Last activity» at the top.': 'Heute: ganz oben die Karte «Letzte Aktivität».',
    'Open Heute after a workout that only the watch recorded (for example an indoor run): the card «Last activity» shows a bar with the time in each pulse zone, a short line with the zone that took longest and a pulse curve. Tap the curve: a line above it says the exact pulse, minute and zone.': 'Öffne Heute nach einem Training, das nur die Uhr aufgezeichnet hat (zum Beispiel ein Lauf in der Halle): Die Karte «Letzte Aktivität» zeigt einen Balken mit der Zeit in jeder Pulszone, eine kurze Zeile mit der Zone, die am längsten dauerte, und eine Pulskurve. Tippe auf die Kurve: Eine Zeile darüber nennt den genauen Puls, die Minute und die Zone.',
    'Look at the numbers of that card: the distance of the watch stands next to the time and the average pulse.': 'Schau auf die Zahlen dieser Karte: Die Strecke der Uhr steht neben der Zeit und dem Ø Puls.',
    'Open Heute after a Zwift ride that Strava has without a pulse: the same bar and curve stand there with the small word «Pulse from your watch».': 'Öffne Heute nach einer Zwift-Fahrt, die Strava ohne Puls hat: Derselbe Balken und dieselbe Kurve stehen da, mit dem kleinen Wort «Puls von der Uhr».',
  },
};
