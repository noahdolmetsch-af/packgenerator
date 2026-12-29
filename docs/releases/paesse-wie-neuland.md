# Pässe: eine Liste, eine Zahl (Runde 7, Noah «a» 29.12.2026)

Thread «Widersprüche auf der ganzen Live-Seite finden und beheben». Fund: «Deine Pässe 18» auf der Seite «Pässe» gegen «Alpenpässe 38 von 130» auf Neuland und Heute. Grund: Die Seite «Pässe» war eine eigene Liste von 29 bekannten Pässen zum Antippen (nur Strava-Fahrten und hochgeladene Fahrten, nach Tippen), Neuland findet 130 Pässe von selbst auf allen Fahrten, Touren und Aufzeichnungen. Noah «a) Pässe zeigt Neulands Pässe (★)».

## Was ist neu
- Die Seite «Pässe» zeigt die Sammlung «Alpenpässe» von Neuland (`src/lib/paesse/gefahren.js`): dieselben Schilder (Name, Höhe, Tag), dieselbe Zahl wie Neuland, Heute (die Zeile «Alpenpässe …»), Sammel-Wand und Abenteuer-Album. Bis 600 m von der Passhöhe zählt von selbst, bis 1,2 km steht oben unter «bitte bestätigen» (dieselbe Liste wie auf Neuland).
- Jedes Schild lässt sich ändern (Name, Tag; eigene Pässe auch die Höhe) und entfernen, mit Rückgängig. Ein gefundener Pass, den man entfernt, bleibt in Neuland als «Nicht dort», bis man ihn wieder ankreuzt.
- Die bisher von Hand gesammelten Pässe wurden einmal nach Neuland übernommen (`src/lib/paesse/uebernahme.js`, beim Start der App und beim Öffnen von Pässe, Sammel-Wand oder Neuland): ein bekannter Pass wird «Ich war dort» an seinem Tag, ein unbekannter oder eigener Pass wird ein eigener Eintrag mit Höhe, «Nicht gefahren» wird «Nicht dort». Die alte Liste bleibt gespeichert und trägt die Marke `migrated`, ein später geladenes altes Backup nimmt nichts doppelt.
- Eigene Einträge in Neuland können jetzt eine Höhe haben (`alt`).

## Was fällt weg oder rutscht tiefer
- «Alle einsammeln» und «Als nicht gefahren markieren, wieder vorschlagen»: Sichere Pässe zählen von selbst, «Nicht dort» und «Wieder zulassen» gibt es in Neuland.
- Die Tippliste mit 29 Pässen als eigene Zählung (die Liste bleibt als Quelle der Übernahme).

## Selbst entschieden
- Selbsterklärend: die Seite hat dieselben Knöpfe wie vorher (Neuer Pass, Ändern, Entfernen), oben die Frage nur, wenn es etwas zu bestätigen gibt.
- Ein Pass der alten Liste ohne Datum bekommt den Tag der Übernahme (sonst zählte Neuland ihn nicht).
- Die Höhe eines bekannten Passes kommt aus Neuland (der alte Wert wird nicht übernommen).
- Test-PR für Daten: auf Noahs Backup nur an einer Kopie geprüft, nichts davon im Repository.

## Entscheide (eigene Datei `docs/decisions/paesse-wie-neuland.md`)
- 29.12.2026: Noah «a) Überall dieselbe Zahl (★)» und «a) Pässe zeigt Neulands Pässe (★)».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Touren › Fahrten › Pässe: die Zahl bei «Deine Pässe» ist dieselbe wie «Alpenpässe» auf Neuland und auf Heute.
2. Neuland › Alpenpässe: die früher gesammelten Pässe sind mit ihrem Tag angekreuzt.
3. Sammel-Wand: die Kachel «Pässe» nennt dieselbe Zahl.
