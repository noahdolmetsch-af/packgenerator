// «Weiterhören, wo ich war» (Noah 20.12.2026 «nach einem Update möchte ich genau dort weiterhören, wo ich zuletzt war»): Reparatur am Player.
export default {
  title: 'Listen: go on where you stopped',
  lead: 'After an update or a new start the player comes back with what you heard last, paused at its place.',
  points: [
    { text: 'What you heard last (an episode, an audiobook chapter, a station) stands in the player again, paused at the place you stopped; «Play» goes on exactly there, an audiobook then goes on with the next chapter', go: { href: '#/hoeren', where: 'Me › Listen: the player card on top after a new start.' } },
    { text: 'While something plays, a new version of the app no longer loads the page anew in the middle (also with the screen off); it comes at the next quiet moment', go: { href: '#/hoeren', where: 'Me › Listen: play something and switch the screen off.' } },
  ],
  test: [
    'Me › Listen › Audiobooks: play a chapter, jump on a bit and tap «Pause».',
    'Close the app completely and open it again (or reload the page): the player card says «Where you stopped last time»; «Play» goes on at the same time.',
    'On another page the small bar at the bottom shows the same item for one day.',
  ],
  since: [],
  de: {
    'Listen: go on where you stopped': 'Hören: weiter, wo du aufgehört hast',
    'After an update or a new start the player comes back with what you heard last, paused at its place.': 'Nach einem Update oder einem neuen Start steht das zuletzt Gehörte wieder im Player, angehalten an seiner Stelle.',
    'What you heard last (an episode, an audiobook chapter, a station) stands in the player again, paused at the place you stopped; «Play» goes on exactly there, an audiobook then goes on with the next chapter':
      'Das zuletzt Gehörte (eine Folge, ein Hörbuch-Kapitel, ein Sender) steht wieder im Player, angehalten an der Stelle, wo du aufgehört hast; «Abspielen» macht genau dort weiter, ein Hörbuch danach mit dem nächsten Kapitel',
    'Me › Listen: the player card on top after a new start.': 'Ich › Hören: die Player-Karte oben nach einem neuen Start.',
    'While something plays, a new version of the app no longer loads the page anew in the middle (also with the screen off); it comes at the next quiet moment':
      'Solange etwas läuft, lädt eine neue Version der App die Seite nicht mehr mittendrin neu (auch bei ausgeschaltetem Bildschirm); sie kommt im nächsten ruhigen Moment',
    'Me › Listen: play something and switch the screen off.': 'Ich › Hören: etwas abspielen und den Bildschirm ausschalten.',
    'Me › Listen › Audiobooks: play a chapter, jump on a bit and tap «Pause».': 'Ich › Hören › Hörbücher: ein Kapitel abspielen, etwas vorspringen und «Pause» tippen.',
    'Close the app completely and open it again (or reload the page): the player card says «Where you stopped last time»; «Play» goes on at the same time.':
      'Die App ganz schliessen und wieder öffnen (oder die Seite neu laden): Die Player-Karte sagt «Hier hast du zuletzt aufgehört»; «Abspielen» macht bei derselben Zeit weiter.',
    'On another page the small bar at the bottom shows the same item for one day.': 'Auf einer anderen Seite zeigt die kleine Leiste unten dasselbe noch einen Tag lang.',
  },
};
