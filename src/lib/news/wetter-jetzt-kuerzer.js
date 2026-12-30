// «Wetter › Jetzt kürzer» (thread «Wetter-Bereich mit impeccable testen», Noah «1-5a» 29.12.2026, Frage 1a)
export default {
  title: 'Weather › Now is shorter',
  lead: 'The rain of the next hours and the weather models are one card, and «Today» no longer says what the short answer already says.',
  points: [
    { text: 'The rain of the next 3 hours and the weather models side by side now stand in ONE card «The next hours» (two parts) instead of two cards', go: { href: '#/wetter', where: 'Weather › Now: the card «The next hours», under «What follows from this».' } },
    { text: 'The card «Today» no longer repeats the temperature and the rain of the short answer at the top; it keeps wind, warnings and the links', go: { href: '#/wetter', where: 'Weather › Now: the card «Today».' } },
  ],
  small: [],
  test: [
    'Open Weather › Now: under the card «Today» (and «What follows from this») there is one card «The next hours» with «Rain in the next 3 hours» above and «Weather models side by side» below.',
    'Read the card «Today»: it has no temperature range and no «dry» line, only wind, hints and the links.',
  ],
  since: [],
  de: {
    'Weather › Now is shorter': 'Wetter › Jetzt ist kürzer',
    'The rain of the next hours and the weather models are one card, and «Today» no longer says what the short answer already says.': 'Der Regen der nächsten Stunden und die Wettermodelle sind eine Karte, und «Heute» sagt nicht mehr, was die Kurzantwort schon sagt.',
    'The rain of the next 3 hours and the weather models side by side now stand in ONE card «The next hours» (two parts) instead of two cards': 'Der Regen der nächsten 3 Stunden und die Wettermodelle nebeneinander stehen jetzt in EINER Karte «Die nächsten Stunden» (zwei Teile) statt in zwei Karten',
    'Weather › Now: the card «The next hours», under «What follows from this».': 'Wetter › Jetzt: die Karte «Die nächsten Stunden», unter «Daraus folgt».',
    'The card «Today» no longer repeats the temperature and the rain of the short answer at the top; it keeps wind, warnings and the links': 'Die Karte «Heute» wiederholt Temperatur und Regen der Kurzantwort oben nicht mehr; sie behält Wind, Warnungen und die Links',
    'Weather › Now: the card «Today».': 'Wetter › Jetzt: die Karte «Heute».',
    'Open Weather › Now: under the card «Today» (and «What follows from this») there is one card «The next hours» with «Rain in the next 3 hours» above and «Weather models side by side» below.': 'Öffne Wetter › Jetzt: unter der Karte «Heute» (und «Daraus folgt») steht eine Karte «Die nächsten Stunden» mit «Regen in den nächsten 3 Stunden» oben und «Wettermodelle nebeneinander» darunter.',
    'Read the card «Today»: it has no temperature range and no «dry» line, only wind, hints and the links.': 'Lies die Karte «Heute»: Sie hat keine Temperatur-Spanne und keine Zeile «trocken», nur Wind, Hinweise und die Links.',
  },
};
