// «Wochenseite kürzer» (Notentest 06.12.2026: Anzeige-Funde C zur Wochenseite, Regel «Platz besser nutzen»)
export default {
  title: 'Week page: shorter and nothing cut off',
  lead: 'On Auswerten › Week the second line of a folded card wraps instead of being cut off on a narrow phone, and on a computer the day total sits beside the week volume.',
  points: [
    { text: 'The second line of a folded card («Day total, week volume, report») wraps on a narrow phone instead of being cut off at the edge', go: { href: '#/auswerten/woche', where: 'On a phone open Auswerten › Week: the line «More on it» shows its whole second line.' } },
    { text: 'On a wide computer window (from 1200 px) the day total and the week volume sit side by side, so the page is shorter', go: { href: '#/auswerten/woche', where: 'On a computer open Auswerten › Week › scroll to «Day total».' } },
  ],
  small: [],
  test: [
    'On a phone (or a window 390 px wide) open Auswerten › Week: the card line «More on it» shows both lines of text fully.',
    'On a computer (1440 px wide) open Auswerten › Week and scroll down: «Day total» stands beside «Week volume»; at a window under 1200 px they stand one under the other again.',
  ],
  since: [],
  de: {
    'Week page: shorter and nothing cut off': 'Wochenseite: kürzer und nichts abgeschnitten',
    'On Auswerten › Week the second line of a folded card wraps instead of being cut off on a narrow phone, and on a computer the day total sits beside the week volume.': 'Auf Auswerten › Woche bricht die zweite Zeile einer zugeklappten Karte um, statt am schmalen Handy abgeschnitten zu werden, und am Computer steht das Tagestotal neben dem Wochenpensum.',
    'The second line of a folded card («Day total, week volume, report») wraps on a narrow phone instead of being cut off at the edge': 'Die zweite Zeile einer zugeklappten Karte («Tagestotal, Wochenpensum, Bericht») bricht am schmalen Handy um, statt am Rand abgeschnitten zu werden',
    'On a phone open Auswerten › Week: the line «More on it» shows its whole second line.': 'Am Handy Auswerten › Woche öffnen: Die Zeile «Mehr dazu» zeigt ihre zweite Zeile ganz.',
    'On a wide computer window (from 1200 px) the day total and the week volume sit side by side, so the page is shorter': 'In einem breiten Computer-Fenster (ab 1200 px) stehen das Tagestotal und das Wochenpensum nebeneinander, die Seite wird kürzer',
    'On a computer open Auswerten › Week › scroll to «Day total».': 'Am Computer Auswerten › Woche öffnen und bis «Tagestotal» scrollen.',
    'On a phone (or a window 390 px wide) open Auswerten › Week: the card line «More on it» shows both lines of text fully.': 'Am Handy (oder in einem 390 px breiten Fenster) Auswerten › Woche öffnen: Die Kartenzeile «Mehr dazu» zeigt beide Textzeilen ganz.',
    'On a computer (1440 px wide) open Auswerten › Week and scroll down: «Day total» stands beside «Week volume»; at a window under 1200 px they stand one under the other again.': 'Am Computer (1440 px breit) Auswerten › Woche öffnen und nach unten scrollen: «Tagestotal» steht neben «Wochenpensum»; in einem Fenster unter 1200 px stehen sie wieder untereinander.',
  },
};
