# Tour-Seite einer fertigen Tour: Hauptsache zuerst

PR #<Nummer> · 24.11.2026 · Auftrag: Noah «1-5a» (impeccable Touren, Punkt 3; Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- Die grüne Karte «Bewertet: Rückblick gespeichert» ist eine Zeile: «Bewertet · 28. Sept.  Rückblick ändern ›».
- Das gemalte Hügelbild fällt weg, wenn die Tour kein eigenes Foto hat. Die Zeile «Zurück seit 12 Tagen · Datum · Wetter» bleibt als Untertitel. Mit Titelfoto bleibt das Bild wie bisher.
- Die Zahlen und die Karte stehen gleich nach der Schrittleiste (am Handy vor 700 px). Die Lernfrage («Hast du … gebraucht?»), die Erwartung und die Frage nach dem Grund der Abweichung stehen darunter.
- «Ein Tag, der geklappt hat?» (Rezept speichern) ist die erste Zeile in «Daraus machen».
- Hat eine Tour weder Fahrt noch Leistung, Puls oder Ruhepuls, stehen statt vier leerer Karten eine Zeile: «Keine Leistung, kein Puls, keine Strava-Fahrt für diese Tour. Fahrdatei hochladen ›». Hat die Tour Daten, erscheinen die Karten wie bisher.
- «Alles auf einer Seite | Einzeln» ist keine zweite Reihe mehr: der Wechsel steht im «…»-Menü der Seite (die Wahl gilt wie bisher für jede Tour).
- Am Handy bleibt unten der Knopf «Nochmal fahren» (bei Touren mit Packliste).

## Was fällt weg oder rutscht tiefer
- Weg: die grüne Karte (wird eine Zeile), das gemalte Hügelbild ohne Foto, die zweite Reihe «Alles auf einer Seite | Einzeln».
- Tiefer: Lernfrage, Erwartung und Grund-Frage unter Zahlen und Karte; das Rezept in «Daraus machen».

## Selbst entschieden
- Die Zeile ersetzt die Zustands-Pille «Bewertet · Datum» über dem Titel (sonst stünde dasselbe zweimal); auf den anderen Seiten bleibt die Pille.
- Die Lernfrage und die Erwartung stehen im Teil «Übersicht»; im Modus «Einzeln» sieht man sie nur dort.
- Die vier leeren Karten werden nur zu einer Zeile, wenn alles leer ist (keine Fahrt, keine Leistung, kein Puls, kein Ruhepuls).
- «Nochmal fahren» unten nur am Handy und nur bei Touren mit Packliste, die nicht mehr «Geplant» sind.
- Daten: nichts neu gespeichert; die Wahl «Alles auf einer Seite / Einzeln» liegt wie bisher in den Einstellungen.
- Wächter: `tests/e2e/tour-fertig.spec.js`.

## Entscheide (eigene Datei `docs/decisions/tour-fertig.md`)
- 24.11.2026: Tour-Seite einer fertigen Tour, Hauptsache zuerst (Noah «1-5a», impeccable Touren)

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable Touren, Punkt 3 (Tour-Seite fertige Tour) gebaut

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine bewertete Tour öffnen (Handy): unter der Schrittleiste steht eine Zeile «Bewertet · Datum», dann die Zahlen und die Karte.
2. Im «…»-Menü «Teile einzeln zeigen» wählen: die Seite zeigt Reiter.
3. Am Ende von «Daraus machen» steht das Rezept als erste Zeile; unten am Handy «Nochmal fahren».
4. Bei einer Tour ohne Fahrdaten steht unter «Werte» eine einzige Zeile mit «Fahrdatei hochladen ›».
