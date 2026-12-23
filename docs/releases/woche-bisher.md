# Auswerten › Übersicht: «Diese Woche bisher» statt «Letzte 7 Tage»

PR folgt · 23.12.2026 · Auftrag: Noah («Gesamttest mit Backup vom 23.12.»), Reparatur ohne Frage

## Was ist neu
- Auf Auswerten › Übersicht zeigte «Im Fokus» für das Velo 64.8 km (17.–23. Dez., wirklich die letzten 7 Tage), und eine Liste darunter hiess «Letzte 7 Tage» und zeigte «1× Velo 8.6 km». Die Liste zählt aber seit dem 05.12. (Noah «1a», «überall Montag bis Sonntag») die laufende Kalenderwoche von Montag bis heute (21.–23. Dez.), wie die Zeile «Zeitraum: Woche · 21. Dez. – 23. Dez.» direkt darüber sagt. Der Name stimmte also nicht mit der Zahl überein.
- Jetzt heisst die Liste «Diese Woche bisher» (am Handy die Zeile «Überblick und diese Woche»), solange der Zeitraum «Woche» ist. Bei Monat, Jahr und eigenem Zeitraum trägt sie wie bisher deren Namen. «Im Fokus» bleibt bei den letzten 7 Tagen und nennt sein Datum.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Umbenannt statt die Rechnung zu ändern: die Kalenderwoche ist Noahs Entscheid vom 05.12., der Name war das Überbleibsel. Die drei Testdateien, die die alte Überschrift suchten (`puls`, `aktiv-neu`, `zeitraum-auswerten`), suchen jetzt die neue; kein Test wurde gelockert.
- Der Satz «Im Fokus: die letzten 7 Tage» und das «Letzte 7 Tage» auf Heute (Gruss) sind unverändert, dort stimmt die Rechnung.
- Selbsterklärend geprüft: der Name sagt jetzt, was die Zahl zählt; nichts kommt dazu, nichts wird schlechter.

## Entscheide
- keine neuen

## Stand im Plan
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Übersicht (Handy 390 und Computer 1440): die Liste unter «Im Fokus» heisst «Diese Woche bisher», am Handy steht die Zeile «Überblick und diese Woche».
2. «Ändern» › «Monat»: die Liste heisst wie der Monat.
