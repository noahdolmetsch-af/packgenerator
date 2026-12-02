# Heute startet gleichzeitig und liest die Velo-Fahrten einmal (Tempo, Paket 3 und 3b)

PR #1985 · 01.12.2026 · Auftrag: Noah 30.11.2026 «Tempo-Pakete: Datenbank beim Start … fortfahren», «zuerst die Absprache mit dem Heute-Thread suchen» und 01.12.2026 «1a» (dasselbe Thema = 1 PR; Thread «App doppelt so schnell machen», Ziel «schneller, so schnell als möglich»)

## Was ist neu
- **Nichts Sichtbares geändert, nur die Reihenfolge der Abfragen beim Start.** `Home.svelte` wartete mit `!!$tripsQ && !!$itemsQ && !!$bikesQ && …` auf zehn Datenbank-Abfragen. Ein `&&` abonniert den nächsten Speicher erst, wenn der vorige geantwortet hat; so reihten sich die zehn Lesungen hintereinander auf. Neu liest `loaded`/`ready` alle Speicher in einem Zug (`[…].every(Boolean)`), die Abfragen laufen zusammen. Zwei Zeilen, gleiche Bedingung.
- **Gemessen** (Handy 390 × 4, Noahs Backup nur privat, Zeitlinie jeder Abfrage per Messmarke): vorher begann die Abfrage der Reihe nach bei 2.4, 3.4, 3.9, 4.1, 4.3 und 5.0 s, alle waren nach rund 5.0 s fertig; nachher beginnen alle bei 2.0–2.8 s und sind nach rund 3.9–4.8 s fertig (die drei grössten Tabellen Aufgaben, Notizen und Besuche brauchen allein 1.4–2 s). Letztes gemaltes Element der ersten Seite im selben Lauf gegen den Stand ohne Änderung, 3 Paare abwechselnd: 5.88 / 5.91 / 5.84 s → 5.32 / 5.38 / 5.76 s (rund 0.4 s früher, im dritten Paar kaum). Ein kleiner Baustein.
- **Nichts Sichtbares geändert, nur das Lesen beim Start.** Das Zählen der Datenbank-Zugriffe beim Start (Noahs Backup, privat, Handy 390 × 4) zeigte: die Liste der Velo-Fahrten (`activitiesLite`, Art «bike», rund 1400 Einträge) wurde achtmal einzeln gelesen (zusammen 11'144 Zeilen, rund 1.05 s Zugriffszeit). Neu gibt es `liteKind(db, 'bike')` in `src/lib/actlite.js`: die Zusammenfassung wird einmal gelesen und geteilt (8 s statt 1.5 s), jeder Aufrufer bekommt eine eigene Liste.
- Umgestellt: Datenmeilensteine (`flow/data.svelte.js`), Kilometerbuch (`kmbook.js`, `bikeActs`) und Velo-Griff (`veloimgriff.svelte.js`). Gleiche Zeilen wie der Lesezugriff über den Index (Test in `tests/actlite-live.test.js`).
- Die gemeinsame Lesung endet bei jeder Änderung an `activities` oder `activitiesLite` (wie bisher) und neu auch, wenn Dexie eine Änderung von einem anderen Tab meldet (`storagemutated`).
- **Gemessen** (Handy 390 × 4, CPU-Profil der ersten 28 s, Referenz-Bau von main im selben Lauf, 3 Läufe je Seite, abwechselnd): Zugriffszeit auf die Zusammenfassung 1.4 s → 0.2 s (14 + 8 Lesungen → 20 Lesungen mit zusammen 1467 statt 15'500 Zeilen). Gesamtarbeit des Hauptthreads 15.2 / 15.7 / 16.7 s → 14.3 / 15.5 / 15.6 s (rund 5 %, innerhalb der Schwankung); die Speicheraufräumzeit (GC) sinkt in allen Läufen um etwa 190 ms (900–940 → 710–750 ms). Spürbar schneller wird «Heute» damit nicht, es ist wieder ein kleiner Baustein.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares: dieselbe Bedingung, dieselbe Reihenfolge der Abschnitte).
- Die Messmarken für die Zeitlinie waren nur im lokalen Messbau, nicht im PR.
- Die Aufteilung von `ready` in einzelne Bausteine (jeder zeigt sich mit seinen Daten) bleibt offen: der Heute-Thread findet sie ok, sie ändert aber die Reihenfolge, in der Dinge erscheinen, und braucht reservierten Platz, damit nichts springt.
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares).
- Die Lesung in `race/prep/Build.svelte` (Arten «bike» und «ride», andere Reihenfolge) und die Lesung nach Tag in `flow/data.svelte.js` bleiben unverändert.
- Keine Änderung an Daten oder Schema (nur die abgeleitete Tabelle wird gelesen); Test mit Noahs Backup-Kopie im privaten Profil.
- Beide Teile haben **eine** News-Datei (`tempo-start-lesen`): zwei News-Dateien in einem PR bekämen dieselbe Versionsnummer.

## Entscheide (eigene Datei `docs/decisions/tempo-start-lesen.md`)
- 30.11.2026: mehrere Leser derselben Art teilen eine Lesung (`liteKind`); auf Heute werden Speicher nie mit `&&` hintereinander gelesen.
- 01.12.2026 «1a»: Tempo 3 und 3b in einem PR.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Paket 3 (Datenbank beim Start) mit diesem PR in zwei Teilen erledigt; offen: Aufgaben, Notizen, Besuche (je 0.3–2 s), Kilometerbuch (ca. 0.8 s), Touren, `ready` aufteilen (zuerst Entwurf mit Bildern).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen und neu öffnen: Heute zeigt Gruss, Karten, Woche und Kilometer wie vorher, nichts springt.
2. Eine Fahrt in «Training» ändern (zum Beispiel «nicht zählen») oder eine Aufgabe anlegen: «Heute» und «Velos» zeigen die Änderung sofort.
