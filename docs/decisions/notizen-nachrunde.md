# Notizen: aufräumen, wiederfinden, fürs nächste Mal (Pakete 2 bis 4)

Bündeln: Noah «a» am 01.01.2027 (17:16 Zürich) auf die Frage, kleine PRs desselben Threads zu einem zu bündeln; darum ein PR und eine News-Datei (`notizen-nachrunde`). Die drei Teile stehen unten wie beschlossen.

## Notizen aufräumen
Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee B: alte Notizen ohne Thema aufräumen (bei Noah 13 von 15 ohne Thema).

- **Wo:** Zeile «Notizen aufräumen · n ohne Thema» unter Notizen › Mehr, nur ab drei Notizen ohne Thema (`MIN_CLEANUP`); Adresse `#/notes?cleanup=1`. Kein neuer Block über dem Inhalt (Content first).
- **Vorschlag** (`src/lib/notes/cleanup.js`): zuerst das verknüpfte Velo (Thema «Velo»), dann die verknüpfte Tour («Tourenideen»), dann ein #Stichwort, das so heisst wie ein Thema, dann die Wörter (`guessTopic`). Jede Zeile sagt den Grund in einem Satz. Hat eine Notiz gar keinen Namen, wird ihr erster Checklistenpunkt oder ihr Ort der Name.
- **Schreiben erst nach «Übernehmen»**, nur Notizen, deren Thema sich wirklich ändert; `editedAt` bleibt, die Liste springt nicht. Eine Meldung bietet «Rückgängig» (`offerDone`, 8 Sekunden) und stellt die alten Notizen wieder her.
- **Selbst entschieden:** keine Gruppe im Sinn der Gruppen-Regel (es sind Themen der Notizen, die schon Umbenennen/Löschen in «Listen und Typen» haben) und kein Löschen, darum kein Eintrag in `ITEM_PLACES`; Notizen mit einem Thema ausser «Allgemein» werden nie angefasst.

## Notizen schneller wiederfinden
Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee C.

- **Filter wirken zusammen:** Ein Thema (eines), was eine Notiz enthält (Checkliste, Link, Foto, Datei, Ort, «Mit Tour oder Velo»; mehrere, alle zugleich, `holds` in `noteList`) und ein Zeit-Chip («Diese Woche» ab Montag, «Dieser Monat» ab dem 1.; nach dem Tag der letzten Änderung, `SINCE`). Vorher ersetzte jedes Chip das vorige.
- **Zahl = was übrig bleibt:** Die Zahl auf einem Chip ist die Zahl der Notizen, wenn dieses Chip zur jetzigen Wahl dazukäme (`contextCounts`); ein Chip ohne Treffer verschwindet, ausser es ist gewählt.
- **Gemerkte Suchen:** Dasselbe Teil wie bei den Tourenvorschlägen (`src/lib/vorschlaege/Suchen.svelte`, Einstellung `notesuchen`, im Backup): Name, Umbenennen, «Ersetzen durch die jetzige Wahl», Löschen mit Rückgängig über das eine ⋯ (`ITEM_PLACES` hat die Zeile schon). Gemerkt wird Thema, Enthält, Zeit und Suchtext. Die Zeile erscheint erst, wenn ein Filter oder eine Suche gesetzt ist oder schon eine Suche gemerkt wurde (Content first).
- **Selbst entschieden:** Das Teil bekommt einen Hinweistext pro Seite (`hint`); das Wort «Gespeicherte Suchen» bleibt wie in `docs/namen.md`.

## Notizen fürs nächste Mal
Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee A: eine Notiz nach Tour oder Pflege fürs nächste Mal merken; sie kommt beim Packen der nächsten ähnlichen Tour und bei der Pflege des Velos als ruhige Zeile zurück.

- **Merken:** Im Notizfenster unter den Themen der Schalter «Für nächstes Mal merken» (`note.next`) und ein Feld «Gilt für» mit einem Velo oder einer Tour (`bikeId` / `tripId`). Ohne Bezug erklärt ein Satz, dass die Notiz erst mit einem Bezug zurückkommt. In den Chips von Notizen gibt es «Fürs nächste Mal» als «Enthält»-Chip.
- **Wo sie zurückkommt** (`src/lib/notes/nexttime.js`): (1) in der Packliste einer Tour, wenn die Notiz für das Velo dieser Tour gilt oder zu einer anderen Tour der **gleichen Art** gehört (`domainOf`, dieselbe Regel wie bei «Meist vergessen»); die eigene Tour der Notiz bringt sie nicht zurück; (2) in der Pflege des Velos, für das sie gilt oder auf dem ihre Tour gefahren wurde. Eine Karte «Fürs nächste Mal», höchstens fünf Notizen, neueste zuerst; ohne passende Notiz nichts.
- **Vorerst erledigt:** ein Tipp nimmt die Notiz von den Karten (`nextDone`), mit Rückgängig; die Notiz selbst bleibt unberührt in Notizen.
- **Selbst entschieden:** «ähnlich» heisst gleiche Art Tour, nicht Länge oder Ort (einfach zu erklären, wie «Meist vergessen»). Das Wort «Fürs nächste Mal» ist dasselbe wie im Block der Sportseiten und in Frei: überall «was ich beim nächsten Mal anders machen will».
