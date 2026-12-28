# Kursblick: Kopf eines echten Depots wie bei der Bank

Auftrag: Noah (28.12.2026), Entscheid in `docs/decisions/kursblick-depotkopf.md`. Baut auf `docs/releases/kursblick-bank.md` auf.

## Was ist neu
- **Kopf wie die Bank** (`journal.js`: `bankKopf`, Feld `einbezahlt`; `tabelle.js`: `depotTagesaenderung`; `Portfolio.svelte`; `DepotSheet.svelte`): ein echtes Depot mit eingetragenem «Bisher einbezahlt» zeigt Totalwert, Verfügbarer Betrag, Positionen jetzt, Einbezahlt, Tagesveränderung und Absolute Performance.
- **Einbezahlt aus der Bank**: «Liste einlesen» übernimmt die «Zahlung»-Zeilen des Banktexts als einbezahlten Betrag, wenn das echte Depot noch keinen hat.
- **Hinweis im Übungs-Depot**: Bankzeilen in ein Übungs-Depot einzulesen sagt, dass sie nie fürs Gesamtbild zählen.

## Was fällt weg oder rutscht tiefer
- nichts. Echte Depots ohne «Bisher einbezahlt» und Übungs-Depots sehen aus wie bisher.

## Selbst entschieden
- **Selbsterklärend, nicht überladen:** der Kopf ersetzt nichts, er steht nur, wenn der Betrag eingetragen ist; ein Feld im bestehenden Fenster «Ändern».
- Neues Feld `einbezahlt` statt `start` für echte Depots, damit der Entscheid «ein echtes Depot hat kein Startkapital» (Test in `tests/kurse-journal.test.js`) gilt.
- Ein auf «Echt» geändertes Beispielkonto verliert die Beispiel-Markierung; sonst läge sein Inhalt in der Wunschliste.
- Fertig-Regel: Absprung ist «Ändern» beim Depot (besteht); leerer Zustand: ohne Betrag der alte Kopf; Zeile in `docs/app-stand.md` ergänzt.

## Entscheide
- 28.12.2026: Noah, Bilder Bank gegen Kursblick (`docs/decisions/kursblick-depotkopf.md`).

## Backup
- Ein neues freiwilliges Feld `einbezahlt` im Depot der Einstellung `kurse.journal`; ältere Backups ohne das Feld lesen wie bisher (fehlt = kein Kopf).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot › ⋯ beim Depot › «Ändern»: Art «Echt», «Bisher einbezahlt» eintragen, speichern.
2. Oben im Depot stehen Totalwert, Verfügbarer Betrag, Tagesveränderung und Absolute Performance.
