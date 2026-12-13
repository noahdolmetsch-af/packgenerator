# Träume, Wünsche und Ideen in einer Liste

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a danach K1-K5» (Thread «App vereinfachen: kompletter Navigationstest»), Vorschlag 3 von 10, nach «3a» nur Anzeige

## Was ist neu
- **Ein Filter auf der einen Liste:** Ich › Träume, Wunschliste, Ideen (`#/me/ideen`) hat oben «Alle · Träume · Wunschliste · Ideen», je mit Zahl. Die Wahl steht in der Adresse (`?zeige=dreams|wishes|ideas`), Zurück und Neuladen behalten sie.
- **Jeder Ort zählt gleich:** Mein Kompass (unter den Boxen Träume und Ideen), Touren › Abenteuer › Träume (am Ende) und Material › Wunschliste (am Ende) zeigen die Zeile «Alle … an einem Ort» mit der Zahl aller Orte; ein Tipp öffnet die Liste mit diesem Wort. Vorher zeigte der Kompass «Träume 0», die Liste «Träume 5».
- **Eine Stelle für die Zahl:** `src/lib/ideen/data.js` liest die Übersicht (`uebersicht.js`); die Liste und die neue Zeile (`src/lib/ideen/AnEinemOrt.svelte`) lesen dort.

## Was fällt weg oder rutscht tiefer
- nichts. Keine Daten wandern, nichts wird gespeichert; die Kompass-Box zeigt weiter ihre eigenen Einträge.

## Selbst entschieden
- Nach «3a» geprüft: die Kompass-Boxen sind eigene Daten. Sie zusammenzuführen wäre eine Datenänderung (Stufe 2, nur mit Noahs Ja); darum nur Anzeige: Filter und Zeile.
- Die Zeile steht am Ende (Inhalt zuerst), im Kompass am Ende der jeweiligen Box.
- Abgestimmt 13.12.: der Velos-Thread baut nicht an `Gear.svelte`.
- Selbsterklärend-Prüfung: eine Zahl für dasselbe an jedem Ort, ein Tipp zur ganzen Liste; nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/traeume-wuensche-eine-liste.md`)
- 13.12.2026: Noah «2b» und «3a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Kompletter Navigationstest: Vorschlag 3 gebaut (nur Anzeige); Stufe 2 «Daten zusammenführen» bleibt offen bis Noahs Ja.

## Prüfschritte (nach dem Merge, am Handy)
1. Mein Kompass: unter der Box «Träume» die Zeile «Alle Träume an einem Ort» mit Zahl; antippen.
2. Die Liste öffnet mit «Träume» gefüllt; «Alle» zeigt alle drei Wörter.
3. Material › Wunschliste, ganz unten: «Alle Wünsche an einem Ort».
