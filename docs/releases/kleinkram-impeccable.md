# Drei kleine Aufräumarbeiten

PR #<Nummer> · 04.12.2026 · Auftrag: Noah «1a 2a 3a» (Thread «Merken und Kleinkram aufräumen»), Punkte 8, 9 und 12 des impeccable-Gesamttests

## Was ist neu
- **Ich › Wartet auf dich** (`src/pages/Me.svelte`): «Backup: noch keins» und «Daten noch nicht gesichert» sind eine Zeile mit den Knöpfen «Backup speichern» und «Daten behalten». Der erklärende Satz sagt jetzt: «alles liegt nur auf diesem Gerät, und der Browser darf es löschen, wenn der Platz knapp wird».
- **Vorrat** (`#/gear/supplies`, `src/pages/Supplies.svelte`): ohne Nachkauf und ohne baldigen Ablauf steht eine ruhige Zeile statt zweier leerer Karten (rund 220 px weniger).
- **Hilfe und Funktionen** (`#/features`, `src/pages/Features.svelte`): die Suche steht als Erstes auf der Seite, vor den Hilfe-Zeilen.

## Was fällt weg oder rutscht tiefer
- Die zweite Karte «Daten noch nicht gesichert» fällt als eigene Zeile weg, wenn auch ein Backup fehlt; ihr Knopf «Daten behalten» steht in der Backup-Zeile.
- Die Hilfe-Zeilen und «Passt gerade» auf Hilfe und Funktionen rutschen unter die Suche.

## Selbst entschieden
- **Zwei Seiten und drei Punkte in einem PR:** so hat Noah das Paket «P-7 Kleinkram» im Bericht freigegeben («1a»); es sind drei kleine, unabhängige Änderungen (keine Daten, kein Sync).
- **Vorrat: beide Karten nur bei leer ersetzt**, hat eine Karte Inhalt, bleiben beide, damit die Spalten am Computer nicht springen.
- **Suche über den Hilfe-Zeilen, nicht über allem:** unter dem Titel; die Titelzeile mit der Zahl der Funktionen bleibt oben.
- Punkte 10 (Breite Auswerten) und 11 (Zahl auf Heute abhaken) nicht gebaut: eigene Besitzer, Noahs Entscheid «2a 3a» geht an sie.
- Tests angepasst, nicht gelockert: die Reihenfolge der Blöcke auf Hilfe und Funktionen (`tests/sn6plus.test.js`, `tests/e2e/sn6plus.spec.js`) erwartet jetzt die Suche zuerst.

## Entscheide (eigene Datei `docs/decisions/kleinkram-impeccable.md`)
- 04.12.2026: Noah «1a 2a 3a»

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable-Gesamttest 04.12.2026: Paket P-7 teilweise erledigt (Punkte 8, 9, 12).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich öffnen: unter «Wartet auf dich» steht das Backup (wenn keins da ist) als eine Zeile mit «Backup speichern» und «Daten behalten».
2. Velos und Material › Vorrat: ist nichts nachzukaufen und läuft nichts ab, steht eine Zeile statt zweier Karten.
3. Hilfe und Funktionen öffnen: das Suchfeld steht gleich unter dem Titel.
