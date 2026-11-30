# Auswerten › Woche: Sprungleiste und klarere Diagramme

PR (Nummer nach dem Öffnen eintragen) · 30.11.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» und «diagramme besser» vom 30.11.2026 (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- Unter dem Titel von **Auswerten › Woche** steht eine Reihe Chips «Auf dieser Seite»: Dein Tag und deine Woche, Haken-Verlauf, Tagestotal, Wochenpensum, Was auffällt, Bericht. Ein Tipp springt zur Karte. Alle Karten bleiben auf der Seite.
- **Tagestotal** und **Wochenpensum**: die gestrichelte Linie steht nicht mehr als Schildchen über den Balken, sondern in der Legende unter dem Diagramm («Mittel der 12 Wochen: 10 Std.», «typischer Tag: 100 Min.»).
- **Wochenpensum** am Montag: «Diese Woche bisher (Mo)» statt «(Mo–Mo)».

## Was fällt weg oder rutscht tiefer
- Das Schildchen «Mittel der 12 Wochen» und «typischer Tag» im Diagramm entfällt (die Legende nennt es). Sonst nichts.

## Selbst entschieden
- Die Sprungleiste benutzt die vorhandene Chip-Reihe `QuickLinks` (wie «Auf dieser Seite» in Training › Woche); keine neue Komponente.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js`; `docs/app-stand.md` und `docs/namen.md` (Zeile 79) sind nachgeführt.

## Entscheide (eigene Datei `docs/decisions/woche-sprung.md`)
- 30.11.2026: 5b, nur Sprungleiste und klarere Diagramme.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche: unter dem Titel stehen die Chips; «Wochenpensum» springt zur Karte.
2. Unter dem Wochenpensum und dem Tagestotal nennt die Legende die gestrichelte Linie; keine Zahl über den Balken ist verdeckt.
