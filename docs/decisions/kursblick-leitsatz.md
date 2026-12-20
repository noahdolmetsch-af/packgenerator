# Kursblick: Leitsatz

**Noah 19.12.2026 23:19 (Zürich), Thread «Kursblick mit vielen neuen Ideen ausbauen»: «1a»** (Reihenfolge: Aufräumen, Hintergrund, Analysen, dann das Paket «Leitsatz» mit den Ideen 30, 33 und 37, ohne 32) und **«5b»** (kein «Dein Blick diese Woche»: Kursblick zählt nicht, wie oft du schaust). Gebaut nach Noahs Regel vom 20.12.2026 «nach jedem Schritt macht der Thread selbst mit dem nächsten weiter». Siehe `docs/decisions/kursblick-analysen.md`.

| Teil | Entscheid |
|---|---|
| Idee 30 Warum ich das beobachte | Eine eigene kurze Notiz pro Titel (auch Gold und SMI) im Kopf der Titel-Seite. Nach 12 Monaten fragt Kursblick ruhig «Stimmt dein Grund noch?»; «Stimmt noch» fragt in einem Jahr wieder. Keine Mitteilung (Noah «nein» 23.11.2026). |
| Idee 33 Wunsch-Kasse | Geld für einen Wunsch aus «Träume und Wünsche» mit Ziel und «schon beiseite», von Hand geführt, mit Balken und dem Weg zum Wunsch. Die Wünsche kommen aus der einen Stelle `src/lib/ideen/data.js`; nichts dort wird verändert. |
| Idee 37 Entscheidungs-Tagebuch | Bei jedem Kauf oder Verkauf ein freiwilliger Satz «Warum?». Unter dem Depot zeigt Kursblick 3 und 12 Monate später den Kurs gegenüber dem eigenen Preis, als neutrale Zahl, nie als Urteil. |

Daten: zwei neue Einstellungen (`kurse.notizen`, `kurse.wunschkasse`) und ein neues freiwilliges Feld `warum` an Kauf und Verkauf in `kurse.journal`. Ältere Geräte lassen das Feld beim Lesen weg (es geht nichts sonst verloren). Nach Noahs Regel vom 20.12.2026 («2b») ohne eigenes Ja, geprüft mit der Kopie eines Backups.
Weiter gilt: nur Beobachtungen, keine Beratung, kein KI-Text, nichts verlässt das Gerät.
