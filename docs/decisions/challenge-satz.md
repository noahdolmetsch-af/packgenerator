# Eigene Challenge in einem Satz

09.12.2026 · Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (Thread «Alle Auswertungen mit allen Daten sicherstellen»); hier Paket 3 mit 17

- **Der Satz wird zur Zähl-Challenge einer Sportart** (`src/lib/challenge.js` `newActChallenge`, gespeichert unter `challenges`, im Backup und im Abgleich wie die übrigen): Zahl = Ziel, Sportart = die Haken, Zeit = erster und letzter Tag. Keine neue Datenart, keine neue Zählung: `actCount` zählt wie auf der Seite der Sportart.
- **Regeln, keine KI** (`src/lib/challenges/satz.js`): Zahl («5 ×», «5x», «5 mal», «5 times»), Zeit (Monat, diesen Monat, diese Woche, bis Ende Jahr/Monat, in n Wochen/Tagen, bis Datum), Sportart (Name oder Teil davon, nur eindeutige Treffer; sonst Auswahl).
- **Nur ein Vorschlag:** die App zeigt das Verstandene in einer Zeile; die Challenge startet erst mit «Anlegen». Ohne Zeit gilt Monatsende, und die Zeile sagt «angenommen».
- **Ort:** Seite Challenges, zwischen «Neue Challenge» und «Ideen» (kein neuer Block über dem Inhalt, Noah 21.11.2026 «Inhalt zuerst»).
