// «Pulszonen nur in Bewegung» (Noah 29.12.2026 «alle befunde lösen», Fund 7 des Impeccable-Tests der Strava-Fahrten)
export default {
  title: 'Heart rate zones, moving time only',
  lead: 'The zone times of a ride no longer count the breaks your device kept recording through, so they add up to the ride time.',
  points: [{ text: 'A ski tour with a long break shows zones that add up to its ride time, not more', go: { href: '#/trips/rides' } }],
  small: [{ box: 'new', text: 'Older rides with too long zones are fetched from Strava once more, slowly in the background', go: { href: '#/trips/rides' } }],
  test: [
    'Open Analysis › Strava rides and look at a ski tour with a long break: «Duration» and the five zones add up to about the same time.',
    'A ride without a break looks as before.',
  ],
  since: [],
  de: {
    'Heart rate zones, moving time only': 'Pulszonen nur in Bewegung',
    'The zone times of a ride no longer count the breaks your device kept recording through, so they add up to the ride time.': 'Die Zonenzeiten einer Fahrt zählen die Pausen nicht mehr mit, durch die dein Gerät weiter aufgezeichnet hat; sie ergeben zusammen die Fahrzeit.',
    'A ski tour with a long break shows zones that add up to its ride time, not more': 'Eine Skitour mit langer Pause zeigt Zonen, die zusammen ihre Fahrzeit ergeben, nicht mehr',
    'Older rides with too long zones are fetched from Strava once more, slowly in the background': 'Ältere Fahrten mit zu langen Zonen werden langsam im Hintergrund nochmals bei Strava geholt',
    'Open Analysis › Strava rides and look at a ski tour with a long break: «Duration» and the five zones add up to about the same time.': 'Öffne Auswerten › Strava-Fahrten und schau eine Skitour mit langer Pause an: «Dauer» und die fünf Zonen ergeben etwa dieselbe Zeit.',
    'A ride without a break looks as before.': 'Eine Fahrt ohne Pause sieht aus wie vorher.',
  },
};
