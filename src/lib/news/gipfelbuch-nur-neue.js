// «Nur neue Orte» (Noah «3a» 01.01.2027, Gipfelbuch «Karte des Jahres»): the Gipfel-Karte time lapse shows only the places new in a year
export default {
  title: 'Summit book: the new places of a year and your faster times',
  lead: 'Pick a year under the map and one tap shows only the places you reached for the first time that year; «My year» says where you got faster.',
  points: [
    { text: 'Under the Gipfel-Karte pick a year and tap «Only the new ones»: the places you reached for the first time that year stay strong, the others turn quiet', go: { href: '#/flow/gipfelbuch/karte', where: 'Summit book › Map: under the map pick a year; «Only the new ones» stands in the line next to «Today».' } },
    { text: 'In «My year» the summit book block has a new row «Faster than before»: at how many places your best time up of the year beat an earlier one, with the two biggest gains', go: { href: '#/flow/jahr', where: 'Auswerten › Reached › My year: the row stands in the card «Summit book».' } },
  ],
  small: [
    { box: 'fixed', text: 'Long place names in the album no longer break in the middle of a word' },
  ],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch › Karte and tap a year under the map.',
    'Tap «Only the new ones»: only the places that were new that year stay strong; tap «All places» to bring the rest back.',
    'Open Auswerten › Erreicht › Mein Jahr: in the card «Summit book» the row «Faster than before» says at how many places you got faster.',
  ],
  ohneBild: 'The changes are one link in the line under the map, a little less hyphenation and one row in a card; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Summit book: the new places of a year and your faster times': 'Gipfelbuch: die neuen Orte eines Jahres und deine schnelleren Zeiten',
    'Pick a year under the map and one tap shows only the places you reached for the first time that year; «My year» says where you got faster.': 'Wähle unter der Karte ein Jahr, und ein Tipp zeigt nur die Orte, die du in diesem Jahr zum ersten Mal erreicht hast; «Mein Jahr» sagt, wo du schneller geworden bist.',
    'In «My year» the summit book block has a new row «Faster than before»: at how many places your best time up of the year beat an earlier one, with the two biggest gains': 'In «Mein Jahr» hat der Gipfelbuch-Block eine neue Zeile «Schneller als früher»: bei wie vielen Orten deine beste Zeit hoch des Jahres eine frühere geschlagen hat, mit den zwei grössten Gewinnen.',
    'Auswerten › Reached › My year: the row stands in the card «Summit book».': 'Auswerten › Erreicht › Mein Jahr: Die Zeile steht in der Karte «Gipfelbuch».',
    'Open Auswerten › Erreicht › Mein Jahr: in the card «Summit book» the row «Faster than before» says at how many places you got faster.': 'Öffne Auswerten › Erreicht › Mein Jahr: In der Karte «Gipfelbuch» sagt die Zeile «Schneller als früher», bei wie vielen Orten du schneller geworden bist.',
    'Under the Gipfel-Karte pick a year and tap «Only the new ones»: the places you reached for the first time that year stay strong, the others turn quiet': 'Wähle unter der Gipfel-Karte ein Jahr und tippe «Nur neue Orte»: Die Orte, die du in diesem Jahr zum ersten Mal erreicht hast, bleiben kräftig, die anderen werden leise.',
    'Summit book › Map: under the map pick a year; «Only the new ones» stands in the line next to «Today».': 'Gipfelbuch › Karte: unter der Karte ein Jahr wählen; «Nur neue Orte» steht in der Zeile neben «Heute».',
    'Long place names in the album no longer break in the middle of a word': 'Lange Ortsnamen im Album brechen nicht mehr mitten im Wort um',
    'Open Auswerten › Erreicht › Gipfelbuch › Karte and tap a year under the map.': 'Öffne Auswerten › Erreicht › Gipfelbuch › Karte und tippe unter der Karte auf ein Jahr.',
    'Tap «Only the new ones»: only the places that were new that year stay strong; tap «All places» to bring the rest back.': 'Tippe «Nur neue Orte»: Nur die Orte, die in diesem Jahr neu waren, bleiben kräftig; tippe «Alle Orte», um die übrigen zurückzuholen.',
    'The changes are one link in the line under the map, a little less hyphenation and one row in a card; the pictures before and after are in the pull request.': 'Die Änderungen sind ein Link in der Zeile unter der Karte, etwas weniger Silbentrennung und eine Zeile in einer Karte; die Bilder vorher und nachher stehen im Pull Request.',
  },
};
