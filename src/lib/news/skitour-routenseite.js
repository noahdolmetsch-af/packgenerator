// «Routenseite» (Klicktest 18.12.2026 B8, B11, C15; Noah «Alle vier Pakete nacheinander»): the page of a ski route and «Plan the tour» say less twice and help more.
export default {
  title: 'The ski route page, clearer',
  lead: 'The button to plan comes before the long explanations, the steepness bar shows where it is steep, and the morning has its numbers.',
  points: [
    { text: 'On a ski route the four numbers and the button «Plan as a ski tour» come right after the picture; the climb, the profile and the steepness follow. The model climb only shows when it differs from the SAC figure by more than a tenth', go: { href: '#/trips/vorschlaege/ski', where: 'Tour suggestions › Ski touring › a route.' } },
    { text: 'The steepness bar now runs from the start to the peak, so you see where the steep stretches are; a route that starts at a hut has «Book a hut» in its links', go: { href: '#/trips/vorschlaege/ski', where: 'A route › The climb; a hut route › the links at the bottom.' } },
    { text: 'On «Plan the tour» «Your morning» names the ascent time and the sunset (the times stay your own entry), and the bulletin fields say what to type and what the aspects mean', go: { href: '#/ski', where: 'Ski tours › Plan the tour › Your morning and Bulletin and your route.' } },
  ],
  small: [],
  test: [
    'Open a ski route in Tour suggestions: under the picture the four numbers and «Plan as a ski tour»; further down «The climb» with the steepness bar from start to peak.',
    'Plan the tour: «Your morning» shows a line with the ascent time and the sunset; under «Bulletin and your route» a short text explains the field and the aspects.',
  ],
  since: [],
  de: {
    'The ski route page, clearer': 'Die Seite einer Skiroute, klarer',
    'The button to plan comes before the long explanations, the steepness bar shows where it is steep, and the morning has its numbers.': 'Der Knopf zum Planen kommt vor den langen Erklärungen, der Steilheits-Balken zeigt, wo es steil ist, und der Morgen hat seine Zahlen.',
    'On a ski route the four numbers and the button «Plan as a ski tour» come right after the picture; the climb, the profile and the steepness follow. The model climb only shows when it differs from the SAC figure by more than a tenth': 'Auf einer Skiroute stehen die vier Zahlen und der Knopf «Als Skitour planen» gleich nach dem Bild; Anstieg, Profil und Steilheit folgen. Der Anstieg des Höhenmodells erscheint nur, wenn er um mehr als ein Zehntel von der SAC-Zahl abweicht',
    'Tour suggestions › Ski touring › a route.': 'Tourenvorschläge › Skitouren › eine Route.',
    'The steepness bar now runs from the start to the peak, so you see where the steep stretches are; a route that starts at a hut has «Book a hut» in its links': 'Der Steilheits-Balken läuft jetzt vom Start zum Gipfel, so siehst du, wo die steilen Stücke sind; eine Route, die bei einer Hütte beginnt, hat «Hütte reservieren» bei den Links',
    'A route › The climb; a hut route › the links at the bottom.': 'Eine Route › Der Anstieg; eine Hüttenroute › die Links unten.',
    'On «Plan the tour» «Your morning» names the ascent time and the sunset (the times stay your own entry), and the bulletin fields say what to type and what the aspects mean': 'Auf «Tour planen» nennt «Dein Morgen» die Aufstiegszeit und den Sonnenuntergang (die Zeiten bleiben deine Eingabe), und die Bulletin-Felder sagen, was du eintippst und was die Expositionen bedeuten',
    'Ski tours › Plan the tour › Your morning and Bulletin and your route.': 'Skitouren › Tour planen › Dein Morgen und Bulletin und deine Route.',
    'Open a ski route in Tour suggestions: under the picture the four numbers and «Plan as a ski tour»; further down «The climb» with the steepness bar from start to peak.': 'Öffne in den Tourenvorschlägen eine Skiroute: unter dem Bild die vier Zahlen und «Als Skitour planen»; weiter unten «Der Anstieg» mit dem Steilheits-Balken von Start bis Gipfel.',
    'Plan the tour: «Your morning» shows a line with the ascent time and the sunset; under «Bulletin and your route» a short text explains the field and the aspects.': 'Tour planen: «Dein Morgen» zeigt eine Zeile mit Aufstiegszeit und Sonnenuntergang; unter «Bulletin und deine Route» erklärt ein kurzer Text das Feld und die Expositionen.',
  },
};
