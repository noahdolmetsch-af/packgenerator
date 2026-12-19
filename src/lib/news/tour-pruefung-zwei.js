// Tour-Prüfung 2: eine Fahrzeit, zwei Temperaturen mit Namen, Nachtbrille im Dunkelheits-Hinweis (Noah 30.11.2026 «1a 2a 3a»; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'One riding time, clear temperatures, night glasses',
  lead: 'The tour page counts one riding time, names its two temperatures and lists your night glasses under the dark.',
  points: [
    { text: 'The riding time on the card of the route now counts with your own pace, like the line «Riding hours» under it', go: { href: '#/pack' } },
    { text: 'The weather names its temperatures: «At the start, 6 to 21 h» and «On the way, coldest point» with the km and the time', go: { href: '#/pack' } },
    { text: 'The hint «You ride after sunset» lists your night glasses with the other lights', go: { href: '#/pack' } },
  ],
  test: ['Open a planned tour with a GPX route and look at the four numbers above the profile: the riding time is the same ride as «Riding hours: about … h» under the route.', 'Under «Weather for this tour» read the temperature line «At the start, 6 to 21 h» and, with a route, «On the way, coldest point … about …».', 'On a ride into the night read «You ride after sunset»: your night glasses stand there with «Add» if they are not on the list.'],
  de: {
    'One riding time, clear temperatures, night glasses': 'Eine Fahrzeit, klare Temperaturen, Nachtbrille',
    'The tour page counts one riding time, names its two temperatures and lists your night glasses under the dark.': 'Die Tour-Seite rechnet mit einer Fahrzeit, nennt ihre beiden Temperaturen und führt deine Nachtbrille unter der Dunkelheit.',
    'The riding time on the card of the route now counts with your own pace, like the line «Riding hours» under it': 'Die Fahrzeit auf der Karte der Strecke rechnet jetzt mit deinem eigenen Tempo, wie die Zeile «Fahrstunden» darunter',
    'The weather names its temperatures: «At the start, 6 to 21 h» and «On the way, coldest point» with the km and the time': 'Das Wetter nennt seine Temperaturen: «Am Start, 6 bis 21 Uhr» und «Unterwegs, kältester Punkt» mit km und Uhrzeit',
    'The hint «You ride after sunset» lists your night glasses with the other lights': 'Der Hinweis «Du fährst nach Sonnenuntergang» führt deine Nachtbrille bei den anderen Lichtern',
    'Open a planned tour with a GPX route and look at the four numbers above the profile: the riding time is the same ride as «Riding hours: about … h» under the route.': 'Öffne eine geplante Tour mit GPX-Strecke und sieh dir die vier Zahlen über dem Profil an: die Fahrzeit ist dieselbe Fahrt wie «Fahrstunden: etwa … h» unter der Strecke.',
    'Under «Weather for this tour» read the temperature line «At the start, 6 to 21 h» and, with a route, «On the way, coldest point … about …».': 'Lies unter «Wetter für diese Tour» die Temperaturzeile «Am Start, 6 bis 21 Uhr» und bei einer Strecke «Unterwegs, kältester Punkt … etwa …».',
    'On a ride into the night read «You ride after sunset»: your night glasses stand there with «Add» if they are not on the list.': 'Lies bei einer Fahrt in die Nacht «Du fährst nach Sonnenuntergang»: deine Nachtbrille steht dort mit «Hinzufügen», falls sie nicht auf der Liste ist.',
  },
};
