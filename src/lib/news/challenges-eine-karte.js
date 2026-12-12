// Challenges kürzer (Noah «jetzt» 11.12.2026, Fund F-17 des täglichen Tests)
export default {
  title: 'Challenges: one card for the ways to start',
  lead: 'The page is shorter: the window, the sentence and Outdoors start from one card.',
  points: [
    { text: 'One card «New challenge» holds all the ways to start: the window with all settings, one sentence like «5 × gym in December», and the quiet offer of the outdoor challenge', go: { href: '#/flow/challenges', where: 'Challenges, the card «New challenge».' } },
    { text: '«Running now» has no start button of its own while nothing runs; it shows only what runs', go: { href: '#/flow/challenges', where: 'Challenges, the part «Running now».' } },
  ],
  small: [],
  test: [
    'Open Challenges: below «Running now» stands one card «New challenge» with the button «New challenge», the field for one sentence and, while no outdoor challenge runs, the line with «Start».',
    'Tap «New challenge»: the window opens as before. Type «5 × gym in December»: the line shows what was understood, and only «Create» starts it.',
    'Tap «Start» in the line for outdoors: the card moves up to «Running now» and the offer is gone.',
  ],
  since: [],
  de: {
    'Challenges: one card for the ways to start': 'Challenges: eine Karte für die Wege zum Start',
    'The page is shorter: the window, the sentence and Outdoors start from one card.': 'Die Seite ist kürzer: Fenster, Satz und Draussen starten von einer Karte aus.',
    'One card «New challenge» holds all the ways to start: the window with all settings, one sentence like «5 × gym in December», and the quiet offer of the outdoor challenge': 'Eine Karte «Neue Challenge» hat alle Wege zum Start: das Fenster mit allen Einstellungen, einen Satz wie «5 × Gym im Dezember» und das ruhige Angebot der Draussen-Challenge',
    'Challenges, the card «New challenge».': 'Challenges, die Karte «Neue Challenge».',
    '«Running now» has no start button of its own while nothing runs; it shows only what runs': '«Läuft jetzt» hat keinen eigenen Start-Knopf, solange nichts läuft; es zeigt nur, was läuft',
    'Challenges, the part «Running now».': 'Challenges, der Teil «Läuft jetzt».',
    'Open Challenges: below «Running now» stands one card «New challenge» with the button «New challenge», the field for one sentence and, while no outdoor challenge runs, the line with «Start».': 'Öffne Challenges: Unter «Läuft jetzt» steht eine Karte «Neue Challenge» mit dem Knopf «Neue Challenge», dem Feld für einen Satz und, solange keine Draussen-Challenge läuft, der Zeile mit «Start».',
    'Tap «New challenge»: the window opens as before. Type «5 × gym in December»: the line shows what was understood, and only «Create» starts it.': 'Tippe «Neue Challenge»: Das Fenster öffnet sich wie bisher. Tippe «5 × Gym im Dezember»: Die Zeile zeigt, was verstanden wurde, und erst «Anlegen» startet sie.',
    'Tap «Start» in the line for outdoors: the card moves up to «Running now» and the offer is gone.': 'Tippe «Start» in der Zeile für Draussen: Die Karte wandert nach oben zu «Läuft jetzt», das Angebot ist weg.',
  },
};
