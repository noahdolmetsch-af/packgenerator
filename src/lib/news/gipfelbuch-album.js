// «Gipfelbuch als Sammelalbum» (Noah «1b 2a 3a 4a 5a» 19.12.2026, thread «Gipfelbuch zum Sammelalbum ausbauen»)
export default {
  title: 'The summit book is an album',
  lead: 'Every place you reached is now a card: your photo, the height, the day and small stamps.',
  points: [
    { text: 'The summit book starts with the album: one card per place, by the year you first got there', go: { href: '#/flow/gipfelbuch?view=album', where: 'The first view of the summit book; «List» next to it shows the old list.' } },
    { text: 'Collections are pages of the album: what you have in colour, the others grey with «I was there»', go: { href: '#/flow/gipfelbuch?view=colls', where: 'The view «Collections» of the summit book.' } },
    { text: 'Small stamps on a card: above the fog, at sunrise, in winter and the stars of the book, at most two', go: null },
  ],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch: the album shows a card for each place, the newest year on top.',
    'Tap «Collections»: pick a list; open places are grey and «I was there» enters one.',
    'Tap «List»: the old list is there; next time the book opens with the view you chose last.',
  ],
  since: [],
  de: {
    'The summit book is an album': 'Das Gipfelbuch ist ein Album',
    'Every place you reached is now a card: your photo, the height, the day and small stamps.': 'Jeder Ort, den du erreicht hast, ist jetzt eine Karte: dein Foto, die Höhe, der Tag und kleine Stempel.',
    'The summit book starts with the album: one card per place, by the year you first got there': 'Das Gipfelbuch beginnt mit dem Album: eine Karte pro Ort, nach dem Jahr, in dem du zum ersten Mal dort warst',
    'The first view of the summit book; «List» next to it shows the old list.': 'Die erste Ansicht des Gipfelbuchs; «Liste» daneben zeigt die bisherige Liste.',
    'Collections are pages of the album: what you have in colour, the others grey with «I was there»': 'Sammlungen sind Seiten des Albums: was du hast, farbig, die übrigen grau mit «Ich war da»',
    'The view «Collections» of the summit book.': 'Die Ansicht «Sammlungen» des Gipfelbuchs.',
    'Small stamps on a card: above the fog, at sunrise, in winter and the stars of the book, at most two': 'Kleine Stempel auf einer Karte: über dem Nebel, bei Sonnenaufgang, im Winter und die Sterne des Buchs, höchstens zwei',
    'Open Auswerten › Erreicht › Gipfelbuch: the album shows a card for each place, the newest year on top.': 'Öffne Auswerten › Erreicht › Gipfelbuch: das Album zeigt eine Karte pro Ort, das neuste Jahr oben.',
    'Tap «Collections»: pick a list; open places are grey and «I was there» enters one.': 'Tippe auf «Sammlungen» und wähle eine Liste: offene Orte sind grau, «Ich war da» trägt einen ein.',
    'Tap «List»: the old list is there; next time the book opens with the view you chose last.': 'Tippe auf «Liste»: die bisherige Liste ist da; beim nächsten Mal öffnet das Buch mit der zuletzt gewählten Ansicht.',
  },
};
