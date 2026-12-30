# «Nicht gefahren» in der Auswertung

PR (offen) · 29.12.2026 · Auftrag: Noah «1a 2a 3a 4a» (Thread «Nicht gefahren in der Auswertung zeigen»)

## Was ist neu
- Auswerten › Verlauf hat am Ende eine zugeklappte Zeile «4 Touren nicht gefahren · Zeitraum: 3 Monate», dazu «Am häufigsten: Wetter (2 von 3 Antworten)», sobald es drei Antworten gibt. Sie folgt dem Schalter «Verlauf» oben und fehlt ganz, solange keine Tour abgesagt wurde (auch ohne Uhrwerte).
- Ein Tipp öffnet die Liste: Tag, Tour (öffnet die ruhige Seite «Fällt aus») und Grund. Eine Tour ohne Grund hat «Warum nicht?» mit den Gründen der Liste; ein zweiter Tipp auf den gewählten Grund nimmt ihn weg; beides mit «Rückgängig».
- Gezählt werden nur Touren, die du geplant und dann auf «Fällt aus» gestellt hast, mit Starttag im Zeitraum und nicht in der Zukunft. Alte Test-Touren aus «Aufräumen» zählen nicht mit.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend: die Zeile sagt, was sie zählt («Zeitraum: …», ein Satz in der Liste), und steht am Ende der Seite, damit der Inhalt zuerst kommt.
- Solange keine Tour abgesagt wurde, zeigt die Seite nichts davon (keine leere Karte, die nur «null» sagt).
- Eine ausgeblendete (archivierte) abgesagte Tour zählt weiter, denn die Absage war echt; nur aufgeräumte Test-Touren zählen nicht.
- Zwei gleich häufige Gründe werden beide genannt, bei drei oder mehr gleich häufigen steht keine «am häufigsten»-Zeile.
- Kein neuer Eintrag in `features.js`: es ist ein Stück der Seite Verlauf, wie die Karte «Deine höchsten HFV-Tage».

## Entscheide (eigene Datei)
- 29.12.2026: `docs/decisions/nicht-gefahren-auswertung.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Verlauf öffnen, ans Ende scrollen: die Zeile «… Touren nicht gefahren» mit «Zeitraum: …». Den Zeitraum oben von 3 Monaten auf 1 Jahr stellen: die Zahl wächst.
2. Die Zeile antippen: die Liste. Bei einer Tour ohne Grund «Warum nicht?» tippen und einen Grund wählen, dann «Rückgängig».
3. Auf eine Tour in der Liste tippen: die ruhige Seite «Fällt aus» mit «Wieder planen».
