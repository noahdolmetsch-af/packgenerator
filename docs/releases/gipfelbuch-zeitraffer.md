# Sieh deine Gipfel-Karte wachsen

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Gipfelbuch zum Sammelalbum ausbauen»), Paket 3 von 3

## Was ist neu
- Unter der Gipfel-Karte (`#/flow/gipfelbuch/karte`) stehen ▶ und die Jahre vom ersten Besuch bis heute. ▶ füllt die Karte Jahr für Jahr; ein Tipp auf ein Jahr zeigt sie, wie sie an dessen Ende aussah, mit der Zeile «Bis Ende 2024: 4 Orte · Neu 2024: Furkapass, Grimselpass, Säntis». «Heute» geht zurück. Rechnung: `src/lib/gipfelzeitraffer.js`.

## Was fällt weg oder rutscht tiefer
- Die Liste «In deiner Nähe offen» rutscht am Handy um die Höhe des Zeitraffers (etwa drei Zeilen) tiefer.

## Selbst entschieden
- Etwa 1,1 Sekunden pro Jahr; ▶ startet vorne, wenn es am Ende oder auf «Heute» steht, sonst beim gewählten Jahr.
- Die Liste daneben läuft nicht mit (sie zeigt, was heute offen ist).
- Leere Jahre stehen in der Reihe, damit Lücken sichtbar sind.
- Selbsterklärend-Prüfung: (1) ▶ und Jahreszahlen erklären sich, eine Zeile sagt vor dem ersten Tipp, was passiert; (2) nicht überladen: eine Zeile unter der Karte, nichts oben; (3) nichts schlechter: ohne Tipp zeigt die Karte genau das Bisherige.
- Fertig-Regel: Teil der Gipfel-Karte, keine neue Funktion in `features.js`; `app-stand.md` ergänzt.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-zeitraffer.md`)
- 19.12.2026: Noah «4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch als Sammelalbum: Paket 3 von 3, damit fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Gipfelbuch › Karte: unter der Karte ▶ tippen; die Jahre laufen, die Karte füllt sich.
2. Ein Jahr antippen: die Zeile nennt die Orte bis Ende Jahr und die neuen; «Heute» geht zurück.
