# Routenbuch wie das erste Buch

Auftrag: Noah 13.12.2026 «1a danach b 2a 3a 4 biwak später oder weglassen» und Karte «Reiter plus Warnung unterwegs» (Thread «Routenbuch für das Hope1000 erstellen»).

## Was ist neu
- Mit geladener **Buchdatei** öffnet sich der Reiter «Routenbuch» als **eigene Seite** (`src/lib/race/book/BookPage.svelte`, eigener Kopf, Reiter «Wo bin ich?», «Lücken», «Info»); ohne Datei bleibt der bisherige Reiter, am Ende mit der Wahl der Datei.
- **Wo bin ich?** wie im ersten Buch: Kilometer eintippen, −10/−1/+1/+10, Schieber; Höhe und nächster Anstieg; «Ich komme an» (Mo–Fr früh/Mittag/Abend, spät, Nacht, Sa, So) lässt sicher geschlossene Orte weg; Schalter «auch Orte weiter abseits»; Essen (5), Wasser (3, mit Ersatz-Tipp), Schlafen (3 plus Notlager), Velo (2), Notausstieg (Bahnhöfe), Komfort-Hotels (5). Jede Zeile: Abstand, Höhenmeter, Umweg, Öffnungszeit-Hinweis, Telefon, Karten-Link, «+n weitere hier», Stern.
- **Lücken:** die längsten Strecken ohne Laden oder Bäckerei und ohne jede Verpflegung (km von→bis, Ort→Ort, Distanz, Höhenmeter); mit der Ankunftszeit zählen nachts geschlossene Orte nicht mit. In «Wo bin ich?» eine Warnung, wenn in den nächsten 40 km eine lange Lücke beginnt.
- **Info:** Erklärung, Daten-Zeile, andere Datei laden, Buchdaten entfernen (mit Rückgängig).
- Rechnung in `src/lib/routenbuch/book.js` (rein, getestet in `tests/routenbuch-book.test.js`), Speicher `bookstore.js`.

## Was fällt weg oder rutscht tiefer
- Nichts. Ohne Buchdatei sieht der Reiter aus wie bisher.

## Selbst entschieden
- Datenhaltung: die Buchdaten liegen nur auf dem Gerät, in der Tabelle `meta` unter `routenbuch-daten:<Rennen>` (wie `race-poi:<id>`), nicht in der Sicherung und nicht im Abgleich. Die Datei bleibt in Noahs Ordner, nichts davon im Repo (Noah «3a»).
- Kein neuer Funktionseintrag: es ist dieselbe Funktion «Routenbuch», nur als Buch.
- Biwak bleibt weg (Noah «später oder weglassen»). Zeitplan, Anrufliste, Anstiege und Buch alle 5 km folgen als eigene Pakete.
- Prüfregel (Block 1): erklärt sich die Seite selbst (Info-Reiter, Farben je Art), nichts überladen (die Abschnitte stehen in der Reihenfolge des ersten Buchs, kein Hilfstext vor dem Inhalt), nichts schlechter (ohne Datei unverändert).

## Entscheide (eigene Datei `docs/decisions/routenbuch-buch.md`)
- 13.12.2026: Routenbuch als eigene Buchseite, Daten einmalig aus Datei, Lücken als Reiter plus Warnung.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Reiter «Routenbuch»: am Ende «Buchdatei wählen», Datei wählen: das Buch öffnet sich als eigene Seite.
2. Kilometer 500 eintippen: Essen, Wasser, Schlafen, Velo, Ausstieg, Hotels folgen; «Ich komme an» auf «Mo–Fr Abend» ändern.
3. «Lücken» zeigt zwei Tabellen; mit «mitten in der Nacht» werden die Lücken länger.
4. «Info» › «Buchdaten entfernen» bringt den alten Reiter zurück; «Rückgängig» holt das Buch wieder.
