# Deine Form selber nachrechnen

PR folgt · 07.12.2026 · Auftrag: Noah «a) Selber nachrechnen» (Thread «Lernen: Fitness, Müdigkeit, Form selbst rechnen»)

## Was ist neu
- Auf «Form und Erholung» zeigt «Selber nachrechnen» (ganz unten in der geschlossenen Zeile «So rechnet die App») einen Tag der letzten 14 Tage in sechs Schritten: Belastung jeder Aktivität, Tageslast, Fitness und Müdigkeit vom Vorabend, der Schritt zu heute, Form.
- Zu jedem Schritt steht ein kurzer Satz, warum die Fitness sich langsam und die Müdigkeit schnell bewegt.
- `form.js` führt `K_FIT` und `K_FAT` aus (derselbe Wert wie bisher, nur benannt).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfung «selbsterklärend»: Die Seite bleibt oben unverändert; der neue Teil steht nur in der geschlossenen Zeile «So rechnet die App», ist nichts Überladendes und macht nichts schlechter.
- Fertig-Regel: Es ist ein Teil einer bestehenden Seite, keine neue Funktion. Darum kein neuer Eintrag in `features.js`, keine neue «Passt hier»-Zeile und kein «Gut zu wissen»; Leerzustand (noch keine Aktivität) und Erklärsätze sind eingebaut.
- Nur ein Tag zur Wahl aus den letzten 14 Tagen; älter ist für das Lernen nicht nötig.

## Entscheide
- 07.12.2026: Richtung «Selber nachrechnen», Handrechnung nein (`docs/decisions/form-nachrechnen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Lernprojekt: Teil a online, Teil b (Modell verbessern) offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Körper › Form und Erholung öffnen, ganz nach unten scrollen, «So rechnet die App» aufklappen.
2. Unter «Selber nachrechnen» einen Tag mit einer Fahrt wählen: Die Rechnung zeigt (Watt ÷ FTP)² × Stunden × 100.
3. Einen Tag ohne Aktivität wählen: Belastung 0, die Müdigkeit sinkt schneller als die Fitness.
