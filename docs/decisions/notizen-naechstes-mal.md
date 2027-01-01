# Notizen fürs nächste Mal

Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee A: eine Notiz nach Tour oder Pflege fürs nächste Mal merken; sie kommt beim Packen der nächsten ähnlichen Tour und bei der Pflege des Velos als ruhige Zeile zurück.

- **Merken:** Im Notizfenster unter den Themen der Schalter «Fürs nächste Mal merken» (`note.next`) und ein Feld «Gilt für» mit einem Velo oder einer Tour (`bikeId` / `tripId`). Ohne Bezug erklärt ein Satz, dass die Notiz erst mit einem Bezug zurückkommt. In den Chips von Notizen gibt es «Fürs nächste Mal» als «Enthält»-Chip.
- **Wo sie zurückkommt** (`src/lib/notes/nexttime.js`): (1) in der Packliste einer Tour, wenn die Notiz für das Velo dieser Tour gilt oder zu einer anderen Tour der **gleichen Art** gehört (`domainOf`, dieselbe Regel wie bei «Meist vergessen»); die eigene Tour der Notiz bringt sie nicht zurück; (2) in der Pflege des Velos, für das sie gilt oder auf dem ihre Tour gefahren wurde. Eine Karte «Fürs nächste Mal», höchstens fünf Notizen, neueste zuerst; ohne passende Notiz nichts.
- **Vorerst erledigt:** ein Tipp nimmt die Notiz von den Karten (`nextDone`), mit Rückgängig; die Notiz selbst bleibt unberührt in Notizen.
- **Selbst entschieden:** «ähnlich» heisst gleiche Art Tour, nicht Länge oder Ort (einfach zu erklären, wie «Meist vergessen»). Das Wort «Fürs nächste Mal» ist dasselbe wie im Block der Sportseiten und in Frei: überall «was ich beim nächsten Mal anders machen will».
