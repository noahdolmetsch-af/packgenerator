# «Bei dir» und gespeicherte Suchen bei den Tourenvorschlägen

PR (Nummer folgt) · 18.12.2026 · Auftrag: Noah «fortfahren» (Thread «Beste Tourenplanung aller Welten skizzieren», Paket 4)

## Was ist neu
- **«Bei dir»:** unter dem Namen jeder Tour steht klein, wo sie bei dir steht: **Idee** (auf der Merkliste oder eine Tour ohne Datum), **Geplant** (eine Tour mit Datum) oder **Gefahren** (eine Tour, die nach der einen Regel von `tripstate.js` abgeschlossen oder bewertet ist). Die höchste Stufe gewinnt. Bei den Filtern steht dazu die Gruppe «Bei dir»: Egal, Noch offen, Idee, Geplant, Gefahren, je mit der Zahl der Touren; eine Stufe ohne Touren zeigt sich nicht. Auf der Tour steht dasselbe im Untertitel.
- **«Gespeicherte Suchen»:** oben bei den Filtern eine Zeile mit Chips. «Diese Suche merken» fragt nach einem Namen und merkt die jetzigen Filter und die Sortierung. Ein Tipp auf den Chip holt sie zurück (der Chip ist gewählt, solange die Seite genau so eingestellt ist). Rechtsklick oder langer Druck: «Ändern» (Name), «Ersetzen durch …» (die jetzigen Filter), «Löschen» (gleich weg, mit Rückgängig).
- **Neue Daten:** eine neue Einstellung `toursuchen` = `{ searches: [{ id, name, flt, sort }] }`. «Bei dir» speichert nichts, es liest Touren, Rückblicke und die Merkliste. Die Zeile reist mit dem Backup. Eine gespeicherte Suche wird beim Holen wie die eigenen Filter geprüft: ein Feld, das es nicht mehr gibt, fällt weg, ein neues bekommt seinen Startwert; eine alte Suche bricht also nie.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile «Gespeicherte Suchen» steht oben in den Filtern (eine Zeile, am Handy im Filterfenster); «Bei dir» steht vor «Neuland».

## Selbst entschieden
- Der Name der Gruppe ist «Bei dir», weil «Stand» schon der erste Reiter von Auswerten heisst (`docs/namen.md`, ein Wort je Ding). In meinen Nachrichten hiess es «Stand».
- Eine Idee, die nur der Stern auf der Merkliste ist, sagt es nicht ein zweites Mal im Untertitel (die Karte hat schon «Gemerkt»); der Filter «Idee» findet sie trotzdem.
- Ein Datum, das vorbei ist, ohne dass die Tour beendet wurde, zählt wie überall in der App als «Gefahren» (Regel in `tripstate.js`, Frage «Bist du gefahren?»).
- Ein Name nur einmal (Gross und Klein egal), höchstens 30 Suchen, Name höchstens 30 Zeichen. Gleicher Name: die App sagt es im Fenster, statt still zu überschreiben; «Ersetzen durch …» ersetzt die Filter.
- Prüfung (Block 1): erklärt sich selbst, ja (die Zeile sagt in einem Satz, wie es geht; das «?» an der Gruppe erklärt die drei Stufen); nichts überladen, ja (eine Zeile und eine Gruppe, die Stufen ohne Touren fehlen); nichts schlechter, ja (alte Filter und Merkliste unverändert, getestet mit einer Kopie deines Backups).

## Entscheide (eigene Datei `docs/decisions/vorschlag-anstiege.md`, gilt für alle Pakete der Skizze)
- 18.12.2026: Noah «fortfahren» (nach «Als Nächstes: Stand (Idee, Geplant, Gefahren) mit gespeicherten Suchen, danach Quellen und Import»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Beste Tourenplanung»: Paket 4 gebaut; danach Quellen und Import.
