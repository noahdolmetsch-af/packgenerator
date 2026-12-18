# main nur bei echtem Konflikt einmischen

18.12.2026 · Quelle: Noah 18.12.2026 18:31 («a»), Antwort auf die Frage des Koordinators: a) Der Bündler holt den neuen Stand von `main` nur noch, wenn sich zwei PRs wirklich in denselben Zeilen in die Quere kommen; sonst darf ein grüner PR direkt online. b) wie bisher. Thread «Regeln und Anweisungen auf neuen Stand bringen» trägt die Regel ein.

## Was gilt

Ein grüner PR mit Freigabe geht ohne neuen Lauf online, auch wenn `main` inzwischen weiter ist. `main` wird nur bei einem echten Konflikt in den PR gemischt (Regel vom 10.12., «3a»). Warum: Jedes Einmischen startete die rund 25 Minuten lange Prüfung neu, und der alte Lauf blieb rot stehen. Das Risiko, dass zwei PRs einzeln passen, aber nicht zusammen, fängt der Nachtlauf auf; die Reparatur geht dann vor.

## Selbst entschieden

- Ich habe die bestehende Zeile «Nie zwei PRs im selben Augenblick mergen» neu gefasst statt eine neue anzulegen; der zweite Teil («eine Änderung, die `main` verschoben hat, wird erst dann nachgezogen») war der ersetzte. Wortlaut im Archiv.
- «Echter Konflikt» heisst: GitHub zeigt einen Textkonflikt oder der PR lässt sich nicht mergen. Ein 409 bei «update-branch» geht wie bisher an den Besitzer-Thread zurück.
- Die technische Zeile «Before a merge» in `CLAUDE.md` bleibt unverändert; sie verlangt keinen aktuellen Stand von `main`, nur «kein Konflikt».
