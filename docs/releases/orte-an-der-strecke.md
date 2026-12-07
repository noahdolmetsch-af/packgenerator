# Orte an der Strecke: Läden, Brunnen und eine gemeinsame Stelle

PR · 06.12.2026 · Auftrag: Noah «1b 2a 3b 4a» (Thread «Mehr schwere MTB-Touren», alle vier Stufen)

## Was ist neu
- **Läden, Bäckereien und Brunnen** unter «Eine Einkehr unterwegs»; Chips für die Art («Zum Essen», «Restaurants», «Cafés», «Hütten», «Läden und Bäckereien», «Brunnen», nur die, die es auf der Tour gibt) und «Nur offen, wenn ich komme».
- **Eine gemeinsame Stelle für Orte an der Strecke** (`src/lib/orte/strecke.js`): «Als Tour planen» gibt die Orte der Tourseite an die neue Tour; Live-Karte, «Rast suchen», Verpflegungsplan und Rennseite lesen dieselbe Stelle, auch ohne Netz. Eine neue Anfrage der Live-Karte entfernt geplante Orte nie.
- **Verpflegungsplan, Rennseite, «Rast suchen»:** der Verpflegungsplan zählt die Orte der gemeinsamen Stelle als Versorgung; die Rennseite überschreibt sie bei «Orte laden» nicht mehr; «Rast suchen» zeigt geplante Orte vor den übrigen offenen und markiert sie mit «geplant».
- **Zeile «Essen für unterwegs»** in der Packliste (unter der Verpflegungszeile): nennt die geplanten Einkehr-Orte und, wenn nötig, die längste Strecke ohne Halt; «Ausblenden» mit Rückgängig.
- **Ein Leser für Öffnungszeiten:** Tageslisten («Sa,Su 10:00-16:00») und Zeiten über Mitternacht werden überall gleich und richtig gelesen; «schliesst um» und «öffnet um» kommen aus demselben Leser.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zusammenfassung («n Orte für eine Einkehr») zählt Brunnen nicht mit.

## Selbst entschieden
- Brunnen zählen nicht als Stopp zum Essen (Lücken, kurze Variante, Notiz).
- Die Standardansicht zeigt nur «Zum Essen»; Brunnen erscheinen unter ihrem Chip.
- Ein älterer gemerkter Stand (ohne Läden und Brunnen) wird angezeigt und im Hintergrund neu gefragt.

## Entscheide (eigene Datei `docs/decisions/orte-an-der-strecke.md`)
- 06.12.2026: Noahs «1b 2a 3b 4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine Tour › «Eine Einkehr unterwegs»: Chips «Läden und Bäckereien» und «Brunnen» tippen.
2. Eine frühe Startzeit wählen, «Nur offen, wenn ich komme» tippen: Geschlossenes verschwindet.
3. Bei «Kurz, mit Einkehr» «Als Tour planen», Tour anlegen: die Packliste zeigt «Essen für unterwegs»; «Ausblenden» und «Rückgängig» probieren.
4. Die Live-Karte der Tour öffnen, «Rast suchen»: geplante Orte stehen zuerst mit «geplant».
