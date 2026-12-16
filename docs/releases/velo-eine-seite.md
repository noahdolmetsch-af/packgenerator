# Eine Velo-Seite pro Velo

13.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a» (kompletter Navigationstest, Vorschlag 4) und «4-6 in einem thread» (17:52)

## Was ist neu
- Auf den fünf Ansichten eines Velos (Pflege, Verschleiss, Mein Setup, Werkstatt, Mappe) steht unter dem Titel ein Reiter: **Pflege · Verschleiss · Setup · Werkstatt · Mappe**. Ein Tipp öffnet die nächste Ansicht **desselben** Velos; die Wahl des Velos bleibt.
- Pflege und Werkstatt als Übersicht über alle Velos bleiben; dort steht der Reiter nicht, weil noch kein Velo gewählt ist.

## Was fällt weg oder rutscht tiefer
- nichts. Alle Adressen bleiben (`#/bikes?tab=care`, `…&view=wear`, `?tab=rig`, `?tab=shop`, `?sheet=all`), die Garmin-Seiten und die Ausstattung auch.

## Selbst entschieden
- Der Reiter ist die vorhandene Umschaltzeile der App (`Seg`, klein), keine neue Form; er verbindet bestehende Adressen, es zieht nichts um (Auftrag «alte Adressen bleiben»).
- Er steht gleich unter dem Titel, über dem Inhalt (Inhalt zuerst: kein neuer Kasten, nur eine Zeile). «Mappe» zeigt die ganze Mappe; ihre einzelnen Blätter (Pass, Plan …) behalten ihre Zeile in der Mappe.
- Keine neue Funktion in `src/lib/features.js` und kein neuer Absprung: die fünf Seiten gibt es schon; der Reiter ist ihre gemeinsame Zeile.
- Prüfregel «selbsterklärend, nie überladen, nie schlechter»: ein Velo hat jetzt einen Ort mit fünf klar benannten Ansichten statt sechs Seiten, die man einzeln finden musste; die Seiten gewinnen eine Zeile (am Handy eine, bei 320 px zwei), nichts anderes bewegt sich.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 13.12.2026: Noah «2b» (`docs/decisions/velo-eine-seite.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Navigationstest 13.12.2026, Vorschlag 4: umgesetzt. «Weiter zu» für Velos gehört zu Vorschlag 1 (anderer Thread).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos öffnen, bei einem Velo «Pflege öffnen»: unter dem Titel steht der Reiter «Pflege · Verschleiss · Setup · Werkstatt · Mappe», «Pflege» ist gewählt.
2. «Verschleiss», «Setup», «Werkstatt», «Mappe» nacheinander antippen: jedes Mal öffnet sich die Ansicht desselben Velos, der Reiter bleibt und zeigt die gewählte.
3. Alte Adresse prüfen: `#/bikes?tab=shop` (ohne Velo) zeigt die Werkstatt aller Velos ohne Reiter.
