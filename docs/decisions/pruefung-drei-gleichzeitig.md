# Die volle Prüfung läuft nur für 3 PRs gleichzeitig

29.12.2026 · Quelle: Noah 29.12.2026 21:24 (Entscheidungskarte, Antwort «Nur 3 gleichzeitig prüfen») auf die Frage «Wie sollen wir den Stau bei den Prüfungen auf GitHub verhindern?». Auf der Karte stand: Jeder PR startet sofort alle Prüfungen; wenn 19 PRs gleichzeitig kommen, streiten sie sich um die wenigen Prüf-Rechner, und jeder wartet. Danach müssen PRs, die gemergt werden, oft nochmals geprüft werden, weil sich `main` inzwischen geändert hat. Der Bündler lässt die volle Prüfung nur für die nächsten 3 PRs laufen, die anderen warten fertig gebaut.

## Was gilt

Die volle Prüfung (Label `ok` bzw. `voll`) läuft nur für die nächsten 3 PRs in der Reihenfolge des Bündlers. Die anderen PRs bleiben fertig gebaut liegen, bis ein Platz frei wird (Regel 5 in `docs/regeln.md`, Ablauf in `docs/ablauf-technik.md`).

## Selbst entschieden

- Die Zahl 3 gilt für die volle Prüfung (Label `ok`/`voll`), nicht für `build` und `e2e (desktop)`, die ein PR beim Öffnen von selbst startet; das war nicht zu ändern, ohne den Workflow anzufassen.
- Reparaturen von rotem `main` zählen unter den 3 mit, gehen aber auf dem ersten Platz vor (Regel 5, Entscheid vom 22.12.2026).
- Das ersetzt nicht Noahs «keine Slots mehr» vom 06.12.2026 für die Reihenfolge; es begrenzt nur die gleichzeitige volle Prüfung.
