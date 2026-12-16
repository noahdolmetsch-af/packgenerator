# Jede Erkenntnis sagt, wie sicher sie ist und was dahinter steht

PR #(folgt) · 16.12.2026 · Auftrag: Noah «3b» auf den Entwurf «Auswerten Soll-Ist» (P1 «Erkenntniskarten»), gebaut im Thread «Bereich Auswerten verbessern». **Entwurf: online erst auf Noahs Wort.**

## Was ist neu
- **Stand › Deine Fragen:** Unter jeder Antwort steht, wie sicher sie ist (Sicher · Tendenz · Zu wenig Daten) und worauf sie beruht («aus 329 Tagen in 12 Monaten», «18 Tage mit Fahrt gegen 21 in den 90 Tagen davor»).
- **Wochenblick:** Unter dem Satz über den fünf Zahlen steht «gegen 48 frühere Wochen, gleiche Tage» mit der Sicherheit.
- **Verlauf › Was deine Daten zeigen:** Jedes Muster sagt zuerst das Ergebnis («Höchste HFV: vor 22:30 (66 ms), tiefste: nach 01:30 (58 ms).») und darunter Sicherheit und Nächte.
- **Gut tut › Zusammenhänge:** Jede Zeile nennt neben der Sicherheit ihre zwei Gruppen («12 Tage mit «mehr als 7 h Schlaf», 18 ohne»).
- Eine Regel für «wie sicher» (`src/lib/erkenntnisse/beleg.js`) und eine Zeile dafür (`ErkenntnisBeleg.svelte`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die vorhandene Skala «Sicher · Tendenz · Zu wenig Daten» statt einer neuen.
- Die Aktion ist der vorhandene Weg zur Auswertung; «Als Vermutung merken» und «Verwerfen» warten auf Noahs Antwort (★ mit P2).
- Prüfung: Die Seiten erklären sich (jede Aussage sagt, wie belastbar sie ist), nichts überladen (eine kleine Zeile unter der Aussage), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/auswerten-erkenntniskarten.md`)
- 16.12.2026: Noah «3b» (P1 jetzt bauen, online erst auf sein Wort).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert (P2 Lernkreislauf folgt als Entwurf)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Stand › eine Frage öffnen: unter der Antwort Sicherheit und Tage.
2. Wochenblick: unter dem Satz «gegen n frühere Wochen».
3. Gut tut › Zusammenhänge: jede Zeile nennt «n Tage mit …, m ohne».
