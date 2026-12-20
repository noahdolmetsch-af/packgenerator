// «Für die Fahrt» und «Offline hören» (Noah 20.12.2026 «1a danach b 2a …»): eine Hörliste, die die Fahrzeit füllt, und Folgen aufs Handy laden.
export default {
  title: 'Listen: for the ride and without the internet',
  lead: 'The app fills the riding time of your tour with things to listen to, and keeps them on your phone for the ride.',
  points: [
    { text: 'For the ride: on the card «Ready for today?» a list as long as your ride, from your saved episodes, your audiobook and the topic of the tour; «Play all» plays them one after the other', go: { href: '#/ride', where: 'Ride › card «Ready for today?» › «For the ride».' } },
    { text: 'Save to phone: in the … of an episode, or for the whole list; it then plays without the internet, also when you jump. Heard ones go after 7 days by themselves (you can change it)', go: { href: '#/hoeren', where: 'Me › Listen › Podcasts › … of an episode › «Save to phone».' } },
  ],
  test: [
    'Me › Listen, at an episode … › «Save for later», then … › «Save to phone»: the line says «on this phone», the block «On this phone» stands on top.',
    'Switch on flight mode and tap «Play» in «On this phone»: the episode plays.',
    'Open a planned tour, card «Ready for today?»: «For the ride · 2 h» shows the list; «Play all» starts the first.',
  ],
  since: [],
  de: {
    'Listen: for the ride and without the internet': 'Hören: für die Fahrt und ohne Internet',
    'The app fills the riding time of your tour with things to listen to, and keeps them on your phone for the ride.': 'Die App füllt die Fahrzeit deiner Tour mit Hörbarem und legt es dir für unterwegs aufs Handy.',
    'For the ride: on the card «Ready for today?» a list as long as your ride, from your saved episodes, your audiobook and the topic of the tour; «Play all» plays them one after the other':
      'Für die Fahrt: in der Karte «Bereit für heute?» eine Liste so lang wie deine Fahrt, aus gemerkten Folgen, deinem Hörbuch und dem Thema der Tour; «Alle abspielen» spielt sie nacheinander',
    'Ride › card «Ready for today?» › «For the ride».': 'Unterwegs › Karte «Bereit für heute?» › «Für die Fahrt».',
    'Save to phone: in the … of an episode, or for the whole list; it then plays without the internet, also when you jump. Heard ones go after 7 days by themselves (you can change it)':
      'Aufs Handy laden: im … einer Folge oder für die ganze Liste; sie spielt dann ohne Internet, auch beim Springen. Gehörtes verschwindet nach 7 Tagen von selbst (änderbar)',
    'Me › Listen › Podcasts › … of an episode › «Save to phone».': 'Ich › Hören › Podcasts › … einer Folge › «Aufs Handy laden».',
    'Me › Listen, at an episode … › «Save for later», then … › «Save to phone»: the line says «on this phone», the block «On this phone» stands on top.':
      'Ich › Hören, bei einer Folge … › «Für später merken», dann … › «Aufs Handy laden»: Die Zeile sagt «auf dem Handy», oben steht der Block «Auf dem Handy».',
    'Switch on flight mode and tap «Play» in «On this phone»: the episode plays.': 'Flugmodus einschalten und in «Auf dem Handy» auf «Abspielen» tippen: Die Folge spielt.',
    'Open a planned tour, card «Ready for today?»: «For the ride · 2 h» shows the list; «Play all» starts the first.': 'Eine geplante Tour öffnen, Karte «Bereit für heute?»: «Für die Fahrt · 2 h» zeigt die Liste; «Alle abspielen» startet die erste.',
  },
};
