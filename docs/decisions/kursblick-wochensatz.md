# Kursblick: ruhiger Wochensatz

**Noah 19.12.2026 21:16 (Zürich), Thread «Kursblick mit ruhigem Wochensatz»: «1a 2a 3a 4a 5b».**
Auslöser: Brainstorming «weniger genutzte Funktionen ausbauen» (Noah 19.12.2026 20:50); Noah wählte Idee 6 «Kursblick: statt nur Kursen einmal pro Woche ein ruhiger Satz wie «Das hat sich bewegt»». Vorschlag mit Skizzen und fünf Fragen im Thread.

| Frage | Antwort |
|---|---|
| 1 Welche Woche? | **a** Eine feste Woche von Freitag bis Freitag; der Satz bleibt von Samstag bis Freitag gleich (nicht jeden Tag die letzten 7 Tage). |
| 2 Auch ein Satz zu den eigenen Sachen? | **a** Ja, ein zweiter leiser Satz, nur in Prozent: ein Ziel, das erreicht oder nahe ist, sonst Gold gegenüber dem Referenztag. Nur auf dem Gerät. |
| 3 Ruhige Wochen? | **a** Auch dann ein Satz («Ruhige Woche: …»). |
| 4 Frühere Wochen? | **a** Zugeklappte Zeile mit den letzten 8 Wochen, jedes Mal neu aus den Kursen gerechnet, nichts gespeichert. |
| 5 Wo? | **b** Oben im Kursblick und zusätzlich am Samstag eine Zeile in der Tageskarte auf Heute. |

Weiter gilt: kein Ereignistext und kein geplanter Lauf (Noah «nein» 07.12.2026, `kursblick-woche.md`), keine Mitteilung bei geschlossener App (Noah «nein» 23.11.2026), feste Regeln ohne KI, nichts kostet etwas, nur Beobachtungen, keine Beratung.

**Umsetzung:** zwei PRs, weil Kursblick («Rest») und Heute zwei Orte sind (Block 4 in `docs/regeln.md`, ein PR pro Ort): zuerst der Satz im Kursblick (`src/lib/kurse/wochensatz.js`, `satztext.js`, `Wochensatz.svelte`; die Karte «Die Woche in Zahlen» zählt dieselbe Woche), danach die Samstagszeile in der Tageskarte.
