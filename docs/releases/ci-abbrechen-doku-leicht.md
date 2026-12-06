# Prüfungen: veraltete Läufe abbrechen, leichte PRs leicht prüfen

PR (Nummer steht im PR) · 06.12.2026 · Auftrag: Noah 06.12.2026 «a und b» auf die Frage «Wie sparen wir Rechner?» (Thread «App doppelt so schnell machen»; 17 Läufe standen in der Warteschlange)

## Was ist neu
Nichts Sichtbares in der App, nur die Prüfung auf GitHub (`.github/workflows/deploy.yml`). Kosten: keine, es werden nur Läufe weggelassen.

- **(a) Veraltete Läufe brechen ab.** Wird ein PR nachgebessert, ersetzte die neue Prüfung schon bisher die alte (`pages-…`-Gruppe). Nicht erfasst waren die Handy-Teile, die das Label `ok` oder `voll` gestartet hatte: sie lagen in einer eigenen Gruppe und liefen für den alten Stand bis zum Ende weiter, während der neue Lauf dieselben Teile noch einmal startete. Jetzt hat jeder Handy-Teil eine Gruppe pro PR und Teil (`e2e-part-<PR>-<Teil>`), der neuere Lauf ersetzt den älteren, auch wenn `voll` nach dem schnellen Lauf kommt. Ein Label, das keinen Teil startet, bricht nichts ab. `main`, der Nachtlauf und das Online-Gehen werden nie abgebrochen.
- **(b) Leichte PRs prüfen leicht.** Eine neue leichte Aufgabe `scope` (ohne Playwright-Image, ohne `npm ci`) rechnet zuerst, was der PR braucht (`scripts/ci-scope.mjs`, wie bisher). Nur Doku, News oder deutsche Texte: kein Handy-Teil startet (vorher starteten fünf Behälter und taten nichts). Wenige Specs: nur so viele Teile, wie sie brauchen (vorher alle fünf Behälter, vier davon leer). «e2e (phone)» zählt ein übersprungenes Teil nur dann als grün, wenn `scope` «none» sagt.
- Die Auswahl der Specs ist unverändert; kein Test wird gelockert, kein Test fällt weg.

## Was fällt weg oder rutscht tiefer
- nichts (die leeren Behälter bei Doku-PRs und bei kleinen PRs entfallen, sie haben nie etwas geprüft)

## Selbst entschieden
- Gruppe pro PR und Teil statt pro PR: so ersetzt jeder Teil nur seinen eigenen Vorgänger, und die fünf Teile eines Laufs stören sich nicht.
- `scope` als eigene Aufgabe (statt in jedem Teil): spart pro Doku-PR fünf Behälter-Starts und lässt `e2e (phone)` den «none»-Fall kennen.
- Nicht angefasst: die Prüfungen von `main`, der Nachtlauf, die Wächter-Aufgaben (`build`, `e2e (desktop)`), die Labels und die Regel «erst pushen, dann `voll`».

## Entscheide (eigene Datei `docs/decisions/ci-abbrechen-doku-leicht.md`)
- 06.12.2026: Handy-Teile pro PR und Teil abbrechen; leichte `scope`-Aufgabe; Doku-PRs starten keine Handy-Teile.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge)
Nichts für Noah zu testen. Zu beobachten: ein PR mit Label `ok`, der nachgebessert wird, hat danach nur noch Läufe für den neuen Stand; ein reiner Doku-PR mit `ok` hat keine «phone part»-Aufgaben, und «e2e (phone)» wird grün.
