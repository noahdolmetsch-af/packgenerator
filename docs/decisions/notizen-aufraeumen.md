# Notizen aufräumen

Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee B: alte Notizen ohne Thema aufräumen (bei Noah 13 von 15 ohne Thema).

- **Wo:** Zeile «Notizen aufräumen · n ohne Thema» unter Notizen › Mehr, nur ab drei Notizen ohne Thema (`MIN_CLEANUP`); Adresse `#/notes?cleanup=1`. Kein neuer Block über dem Inhalt (Content first).
- **Vorschlag** (`src/lib/notes/cleanup.js`): zuerst das verknüpfte Velo (Thema «Velo»), dann die verknüpfte Tour («Tourenideen»), dann ein #Stichwort, das so heisst wie ein Thema, dann die Wörter (`guessTopic`). Jede Zeile sagt den Grund in einem Satz. Hat eine Notiz gar keinen Namen, wird ihr erster Checklistenpunkt oder ihr Ort der Name.
- **Schreiben erst nach «Übernehmen»**, nur Notizen, deren Thema sich wirklich ändert; `editedAt` bleibt, die Liste springt nicht. Eine Meldung bietet «Rückgängig» (`offerDone`, 8 Sekunden) und stellt die alten Notizen wieder her.
- **Selbst entschieden:** keine Gruppe im Sinn der Gruppen-Regel (es sind Themen der Notizen, die schon Umbenennen/Löschen in «Listen und Typen» haben) und kein Löschen, darum kein Eintrag in `ITEM_PLACES`; Notizen mit einem Thema ausser «Allgemein» werden nie angefasst.
