# Andere Zeitspannen für deine Form ausprobieren

PR folgt · 09.12.2026 · Auftrag: Noah «weiter mit modell» (Thread «Lernen: Fitness, Müdigkeit, Form selbst rechnen»)

## Was ist neu
- In «Selber nachrechnen» (Form und Erholung, in der geschlossenen Zeile «So rechnet die App») stehen zwei Felder: Tage für die Fitness (App: 42) und für die Müdigkeit (App: 7).
- Darunter die letzten 7 Tage bis zum gewählten Tag: Belastung, Form der App und Form mit deinen Tagen. Ein Satz nennt die Form des gewählten Tages mit deinen Zahlen und sagt, wie sich weniger oder mehr Tage auswirken.
- «Zurück auf 42 und 7» setzt beide Felder zurück.
- `formSeries` in `src/lib/form.js` hat einen optionalen Parameter `days`; die App ruft ihn nie damit auf.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfung «selbsterklärend»: wieder nur im geschlossenen Bereich, oben auf der Seite ändert sich nichts, keine Zahl der App ändert sich.
- Die eigenen Tage werden nicht gespeichert (keine Datenänderung, kein Backup-Thema); eine Einstellung für alle Seiten wäre ein eigener PR mit Noahs Ja.
- Fertig-Regel: Teil einer bestehenden Seite, kein neuer `features.js`-Eintrag; Leerzustand steht schon im Bereich (ohne Aktivitäten erscheint er nicht).

## Entscheide
- 09.12.2026: nur zum Ansehen, Grenzen 3 bis 120 Tage (`docs/decisions/form-zeitspannen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Lernprojekt Form: Teil a und b online, Teil c (Pulszonen, Einstellung) offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Körper › Form und Erholung, ganz unten «So rechnet die App» aufklappen.
2. Unter «Andere Zeitspannen ausprobieren» die Müdigkeit auf 3 Tage stellen: Die Spalte «Form, deine Tage» weicht von «Form, App» ab.
3. «Zurück auf 42 und 7» tippen: Beide Spalten sind wieder gleich.
