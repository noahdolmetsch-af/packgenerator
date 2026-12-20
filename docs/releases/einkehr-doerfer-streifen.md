# Einkehr: Dörfer, Kaffee und Mittag, ein Streifen entlang der Tour

PR #2558 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «Einkehr entlang der ganzen Strecke zeigen»)

## Was ist neu
- Streifen unter den Chips: ein Punkt je Ort entlang der Tour; Tipp auf ein Stück zeigt nur dessen Orte.
- Orte eines Dorfes sind eine Zeile mit dem Namen des Dorfes, die sich öffnet.
- «Passt fürs Mittagessen» (Ankunft 11:30–13:30) und «Passt für einen Kaffee» (nach 1,5–2,5 h) an den Orten.
- Rote Warnzeile in der Liste, wo eine Strecke von 15 km oder mehr ohne offenen Ort beginnt, mit der letzten Möglichkeit.

## Was fällt weg oder rutscht tiefer
- Die Orte eines Dorfes stehen nicht mehr einzeln oben, sondern hinter der Dorfzeile (ein Tipp).

## Selbst entschieden
- Siehe `docs/decisions/einkehr-doerfer-streifen.md`.
- Seite erklärt sich selbst: Streifen mit km am Rand, Dorfzeile mit Anzahl, Zeichen in Worten; nichts überladen (Streifen eine Zeile, Warnzeile nur bei echter Lücke); nichts schlechter (alle Orte bleiben erreichbar).

## Entscheide (eigene Datei `docs/decisions/einkehr-doerfer-streifen.md`)
- 20.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Schritt 3 (gleiche Verteilung beim Planen, Routenbuch, «Rast suchen») folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine Tour › «Eine Einkehr unterwegs»: Streifen mit Punkten; Tipp auf ein Stück, dann «ganze Tour».
2. Eine Tour ab einer Stadt (Interlaken → Adelboden): eine Dorfzeile mit «n Orte».
3. Startzeit auf 09:00: ein Ort um die Mittagszeit sagt «Passt fürs Mittagessen».
