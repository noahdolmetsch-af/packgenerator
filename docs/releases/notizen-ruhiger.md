# Notizen ruhiger

Auftrag: Noah «Allgemein a, Kleinigkeiten a, Alle bauen» (01.01.2027), Thread «Notizen-Seite mit impeccable testen». Entscheid: `docs/decisions/notizen-ruhiger.md`.

## Was ist neu
- Unter einer Notiz steht «Thema Allgemein» nicht mehr; ein richtiges Thema (Velo, Material …) steht weiter dort. Ebenso in der Meldung nach dem Speichern («Gespeichert.» statt «Gesichert unter Allgemein.»), im Fenster der Notiz und in der Hinweiszeile des Schreibfelds.
- Strg+Enter (am Mac Cmd+Enter) speichert im Schreibfeld.
- «Auf einen Blick» sagt nicht mehr «0 Notizen diesen Monat»; «Eingang» unter «Mehr» steht nur, wenn dort Notizen warten; «Mehrere ändern» zeigt bei null Treffern kein «Alle auswählen»; «Öffnen» bleibt in der Tabelle sichtbar, auch wenn die Tabelle seitlich scrollt (`ListTable.svelte`, gilt für alle Tabellen).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Thema Allgemein» unter Notizen ohne richtiges Thema.
- Die Zeile «Eingang» unter «Mehr», solange der Eingang leer ist (der Chip «Eingang» oben bleibt).

## Selbst entschieden
- Selbstprüfung (Regel 1): weniger Text unter jeder Notiz, nichts Neues über dem Inhalt, nichts schlechter.
- Die Meldung nach dem Speichern sagt bei «Allgemein» nur «Gespeichert.».
- «Öffnen» klebt in allen Tabellen rechts (nicht nur bei Notizen), weil dieselbe Tabelle überall gleich sein soll.
- Die rechte Spalte neben der offenen Notiz bleibt unter der Liste (so war es gewollt); nur die abgeschnittene Spalte «Öffnen» ist behoben.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-ruhiger.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen: unter einer Notiz ohne Thema steht kein «Thema Allgemein».
2. Am Computer eine Notiz schreiben, Strg+Enter: gespeichert.
3. «Als Tabelle bearbeiten» mit offener Notiz: «Öffnen» ist zu sehen.
