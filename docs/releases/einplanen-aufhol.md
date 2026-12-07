# Vorschläge in den Wochenplan übernehmen, vierter Teil: Aufholplan (Ort Training)

Auftrag: Noah 06.12.2026 «1a 2b 3b 4a 5», Thread «Wochenplan-Vorschläge verlässlich machen». Entscheide: `docs/decisions/einplanen-aufhol.md`. Teile davor: Seite «Woche» (online), Heute abhaken und Träume «Planen» (je eigener PR).

## Was ist neu
- **Jede Zeile des Aufholplans hat «Ändern».** Der Aufholplan unter «Etwas dahinter» war schon ein Angebot, das erst mit einem Tipp schreibt. Neu kannst du eine Zeile (eine verschobene oder eine neue lockere Einheit) vorher im bekannten Fenster (`src/lib/ui/PlanSheet.svelte`) ändern: Tag, Uhrzeit und Minuten. Die Zeile zeigt deine Wahl; «In den Wochenplan eintragen» schreibt deine Version, «Rückgängig» nimmt alles zurück.
- Die Änderungen gelten nur für diese Karte; schliesst du sie, rechnet der Aufholplan beim nächsten Öffnen neu.

## Was fällt weg oder rutscht tiefer
- Nichts. Der Aufholplan schreibt weiter nichts vor dem Tipp.

## Selbst entschieden
- Kein Hinweis «Woche voll» im Fenster: der Aufholplan füllt ja gerade eine Lücke zum Stundenziel.
- Eine geänderte Zeile bleibt stehen, auch wenn ihr Tag nicht mehr dem ersten Vorschlag entspricht; die Zahl «noch fehlt» rechnet mit den geänderten Minuten.
- Selbsterklärend, ruhiger, nicht schlechter: ein kleiner Knopf «Ändern» je Zeile, dasselbe Fenster wie überall.

## Stand im Plan
- Noahs Wunsch vom 06.12.: vierter und letzter Ort. Hinweise der Woche (Lastwarnungen) bleiben Hinweise ohne Vorschlag.
