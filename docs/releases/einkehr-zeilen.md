# Die Einkehr als ruhige Zeilen

PR · 13.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Lange Seiten einklappen und vereinfachen»)

## Was ist neu
- Jeder Ort bei «Eine Einkehr unterwegs» ist eine kurze Zeile (Name, Art, km, Zeit bis dorthin, offen oder nicht). Antippen zeigt Telefon, Links, die Zeiten des Tages und den Daumen. Ein bewerteter Ort trägt den Daumen schon in der Zeile.
- Der Start (7 Tage-Knöpfe und Uhrzeit) ist eine Zeile «Start Mo., 14.12. um 09:00 · ändern».
- Bei Touren über mehrere Tage ist Tag 1 offen, die übrigen Tage sind zu («Tag 2 · km 32–91, 30 Orte · 6 offen»).
- «Zeiten unbekannt: Frag vorher nach» steht nicht mehr bei jedem Ort; die Zeile heisst «Zeiten unbekannt», der ganze Hinweis steht beim Antippen.
- «dort nach etwa 3 h 50» bricht nicht mehr mitten im Satz um. Der leere Kasten «Weiter weg von der Tour» ist nur noch eine Zeile.
- Am Handy sinkt die Tourseite (Schaffhausen → Thayngen, 94 Orte) von 9'073 auf 6'559 px; die Einkehr von 3'937 auf 1'423 px.

## Was fällt weg oder rutscht tiefer
- Links, Telefon und Daumen eines Ortes liegen einen Tipp tiefer (Zeile antippen).
- Die Tage und die Uhrzeit des Starts liegen einen Tipp tiefer.
- Der Tag 2 und die weiteren Tage einer Mehrtagestour sind zugeklappt.

## Selbst entschieden
- Selbsterklärend: Die Zeile trägt das Zeichen › wie alle Klappzeilen (`KlappZeile`); nichts ging verloren, nichts kam dazu. Nicht überladen: weniger Text pro Ort. Nichts schlechter: die vier Tests der Einkehr bekamen nur den Schritt «Zeile antippen», keine Prüfung wurde gelockert.
- Die Hinweiszeilen «mehrere Tage» und «November bis April» bleiben stehen (Sicherheit, eine Zeile je).

## Entscheide (eigene Datei `docs/decisions/einkehr-zeilen.md`)
- 13.12.2026 Noah «1a 2a 3a 4a 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge, eine Tour mit Orten öffnen: Jeder Ort ist eine kurze Zeile; antippen zeigt Links und Daumen.
2. «Start …» antippen, einen anderen Tag wählen: Die Orte sagen neu, ob sie offen sind.
3. Eine Tour über zwei Tage: Tag 2 ist zu, Antippen öffnet ihn.
