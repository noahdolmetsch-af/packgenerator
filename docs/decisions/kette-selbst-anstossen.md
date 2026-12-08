# Die Kette stösst sich selbst an, kein Neu-Aktualisieren vor jedem Merge

08.12.2026 · Quelle: Noah «b» 08.12.2026 07:45 auf die Frage der Koordination «a alle drei einbauen, b nur 1 und 2, ohne Wartezeit» (Thread «Regeln und Anweisungen auf neuen Stand bringen» trägt die Regel ein). Anlass: ein Stillstand, drei Ursachen.

## Was gilt

- Bleibt nach einem Merge der Build-Lauf auf `main` aus (zum Beispiel nach einem Merge durch Dependabot), startet die Kette ihn nach 10 Minuten selbst.
- Der Wächter meldet auch, wenn eine Stunde lang nichts gemergt wurde, obwohl grüne PRs mit `ok` bereitliegen, und stösst die Kette an.
- PRs werden nicht vor jedem Merge neu auf `main` aktualisiert und kurz geprüft (Punkt 3 der Koordination, von Noah mit «b» abgelehnt, weil es pro PR Minuten kostet).

## Selbst entschieden

- Der Satz «Nie zwei PRs im selben Augenblick mergen» bleibt, nur sein Zusatz «zuerst auf das neueste `main` bringen» fällt weg; der Wortlaut davor steht im Archiv («Ersetzt am 08.12.2026»).
- Der Aufbau (Wartezeit im Bündler, Stillstand-Meldung im Wächter) ist Sache des Bündlers und des Test-Threads; dieser PR trägt nur die Regel ein.
- Zwei PRs, die einzeln grün und zusammen kaputt sind (wie 2197 und 2204), fängt weiter der Nachtlauf und die Wächter-Runde auf `main` ab; das ist die bewusste Folge von «b».
