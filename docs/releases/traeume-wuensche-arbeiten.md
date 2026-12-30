# Träume und Wünsche: gleich auf der Seite arbeiten

Auftrag: Noah «alle Funde» 29.12.2026 (Thread «Ideen-Seite mit impeccable testen», Funde F1 bis F8 des Impeccable-Tests von `#/me/ideen`). Bericht: `/mnt/project-files/notes/impeccable-ideen-2026-12-29/bericht.md`.

## Was ist neu
- **Eine Zeile führt zur Sache (F1).** Ein Wunsch öffnet sein Teil im Material (`#/gear?item=<id>`), eine Idee aus «Meine Ideen» öffnet diese Liste (`#/calendar/list/ideas`) statt der Notizen-Startseite. Träume, Kompass-Einträge und Reisewünsche öffnen wie vorher ihren Ort.
- **Die Seite kann etwas tun (F2).** Jede Zeile hat das ⋯ der App (Ändern, Löschen mit Rückgängig); ein Wunsch wird im Material geändert (das ⋯ öffnet sein Teil). Jedes Wort hat oben «Neuer Traum», «Neuer Wunsch», «Neue Idee»; ein neuer Traum ist ein Traum der Abenteuer, ein neuer Wunsch ein Teil der Wunschliste im Material, eine neue Idee ein Punkt von «Meine Ideen». Geschrieben wird dort, wo die Sache wohnt (`src/lib/ideen/aendern.js`).
- **Ruhiger (F4).** Die Herkunft unter einer Zeile steht nur, wenn ein Wort aus mehreren Orten kommt (Träume). «Zu finden in» steht nur bei Wörtern mit mehreren Orten, als Linkreihe.
- **Handy (F6).** Die Filter sind eine Zeile zum Wischen. Ein leeres Wort ist eine ruhige Zeile mit einem Knopf, nicht dreimal eine grosse Karte.
- **Laptop (F7).** Die drei Wörter stehen nebeneinander (Spalten nach Breite).
- **Kleinigkeiten (F8).** «Alle … zeigen» steht auf derselben linken Kante, «Alle zeigen» bleibt beim Filterwechsel nicht offen, der Untertitel heisst «an einem Ort», der Untertitel von Ideen sagt «Gedanken und Fragen, die du dir zum Ausprobieren gemerkt hast» (F5).

## Was fällt weg oder rutscht tiefer
- Die grosse Leerkarte je Wort entfällt (jetzt eine Zeile).
- Die Herkunftszeile unter jeder Zeile entfällt, wo sie nichts sagt.

## Selbst entschieden
- F3 (Träume an drei Orten: Reiter «Träume» und «Träume und Wünsche») ist **nicht umgebaut**: ein Zusammenlegen ist ein grösserer Umbau und geht erst nach Noahs Frage.
- F5: ob die fünf «Ideen» in Noahs Daten (Fragesätze aus «Meine Ideen») eigene Ideen sind, ist offen; nur der Untertitel ist neutraler gesagt.
- Ein Wunsch wird beim Löschen erst gefragt (er verschwindet auch von Touren und Vorlagen), alles andere ist sofort weg mit Rückgängig (Regel «Löschen», 24.11.2026).
- Ein neuer Wunsch hat nur den Namen; Preis und Gewicht kommen im Material.
- Selbsterklärend: ja, das ⋯ und «Neu» stehen dort, wo man sie erwartet; nichts steht über dem Inhalt; die Seite ist kürzer geworden.

## Entscheide (für decisions)
- 29.12.2026: «Träume und Wünsche» ist eine Arbeitsseite (Noah «alle Funde»); Entscheid in `docs/decisions/traeume-wuensche-arbeiten.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Abenteuer › Träume und Wünsche: «Neue Idee», ein paar Worte, bestätigen: die Zeile steht da.
2. ⋯ › Ändern, dann ⋯ › Löschen, in der Meldung «Rückgängig».
3. Ein Wunsch öffnet sein Teil im Material.
4. Am Laptop stehen die drei Wörter nebeneinander, am Handy ist der Filter eine Zeile.
