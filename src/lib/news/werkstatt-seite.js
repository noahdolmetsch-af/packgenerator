// «Werkstatt ruhiger» (Noah «1a 2a 3a 4a 5a» 01.01.2027, Impeccable-Test der Werkstatt-Seite)
export default {
  title: 'The workshop page is calmer',
  lead: 'A retired bike no longer makes orders, doubled visits are found, the page starts with the order and the visits, and the visit window is shorter.',
  points: [
    { text: 'A bike you retired makes no order any more and is no choice for a new visit; in the filter it stays only while it has old visits', go: { href: '#/bikes?tab=shop', where: 'Workshop, the order at the top and the row of bikes.' } },
    { text: 'A visit that looks like a double (same bike, same amount, a few days apart) says so, and the window offers «Merge» or «It is right»; a visit without amount says «amount missing», one without photo «no receipt»', go: { href: '#/bikes?tab=shop', where: 'Workshop › Visits and receipts.' } },
    { text: 'The page starts with the order and the visits, «Work on gear» is one closed line below them, the section «Receipts» is gone, and in the visit window the long parts are closed lines and «Remove visit» is the ⋯ menu', go: { href: '#/bikes?tab=shop', where: 'Workshop, the end of the page, and any open visit.' } },
  ],
  test: [
    'Open Workshop: the order for the bike shop and the visits come first, «Work on gear» is a closed line under the visits, there is no section «Receipts».',
    'Log a workshop visit: the bike list holds no retired bike, and on a phone the date field is whole.',
    'Open a visit: «Split the receipt» and «Receipt as text» are closed lines; the ⋯ at the bottom left holds «Remove visit».',
  ],
  since: [],
  de: {
    'The workshop page is calmer': 'Die Werkstatt-Seite ist ruhiger',
    'A retired bike no longer makes orders, doubled visits are found, the page starts with the order and the visits, and the visit window is shorter.': 'Ein ausgemustertes Velo macht keine Aufträge mehr, doppelte Besuche werden erkannt, die Seite beginnt mit dem Auftrag und den Besuchen, und das Besuchsfenster ist kürzer.',
    'A bike you retired makes no order any more and is no choice for a new visit; in the filter it stays only while it has old visits': 'Ein ausgemustertes Velo macht keinen Auftrag mehr und steht nicht mehr zur Wahl für einen neuen Besuch; im Filter bleibt es nur, solange es alte Besuche hat',
    'Workshop, the order at the top and the row of bikes.': 'Werkstatt, der Auftrag oben und die Reihe der Velos.',
    'A visit that looks like a double (same bike, same amount, a few days apart) says so, and the window offers «Merge» or «It is right»; a visit without amount says «amount missing», one without photo «no receipt»': 'Ein Besuch, der wie ein doppelter aussieht (gleiches Velo, gleicher Betrag, wenige Tage auseinander), sagt es, und das Fenster bietet «Zusammenführen» oder «Ist richtig»; ein Besuch ohne Betrag sagt «Betrag fehlt», einer ohne Foto «ohne Beleg»',
    'Workshop › Visits and receipts.': 'Werkstatt › Besuche und Belege.',
    'The page starts with the order and the visits, «Work on gear» is one closed line below them, the section «Receipts» is gone, and in the visit window the long parts are closed lines and «Remove visit» is the ⋯ menu': 'Die Seite beginnt mit dem Auftrag und den Besuchen, «Arbeit am Material» ist eine geschlossene Zeile darunter, der Abschnitt «Belege» ist weg, und im Besuchsfenster sind die langen Teile geschlossene Zeilen und «Besuch entfernen» ist das ⋯-Menü',
    'Workshop, the end of the page, and any open visit.': 'Werkstatt, das Ende der Seite, und jeder geöffnete Besuch.',
    'Open Workshop: the order for the bike shop and the visits come first, «Work on gear» is a closed line under the visits, there is no section «Receipts».': 'Öffne Werkstatt: Der Auftrag für den Velomech und die Besuche kommen zuerst, «Arbeit am Material» ist eine geschlossene Zeile unter den Besuchen, einen Abschnitt «Belege» gibt es nicht.',
    'Log a workshop visit: the bike list holds no retired bike, and on a phone the date field is whole.': 'Erfasse einen Werkstattbesuch: Die Velo-Liste enthält kein ausgemustertes Velo, und am Handy ist das Datumsfeld ganz.',
    'Open a visit: «Split the receipt» and «Receipt as text» are closed lines; the ⋯ at the bottom left holds «Remove visit».': 'Öffne einen Besuch: «Quittung aufteilen» und «Quittung als Text» sind geschlossene Zeilen; das ⋯ unten links enthält «Besuch entfernen».',
  },
};
