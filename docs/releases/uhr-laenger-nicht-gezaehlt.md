# Die Uhr zählt, wenn sie länger gemessen hat

PR #(folgt) · 10.12.2026 · Auftrag: Noah «1a» und «D1-D6 auch» (Thread «Daten in der ganzen App mit echtem Backup prüfen»)

## Was ist neu
- Hat die Uhr am selben Tag dieselbe Sportart klar länger gemessen als der eine Haken (mehr als 15 Minuten **und** mehr als ein Viertel länger), zählt die Zeit der Uhr statt der Haken-Zeit. Vorher wurde das Uhr-Training ganz weggeworfen, sobald die Sportart abgehakt war (in der Datenprüfung: Spinning 129 Min gemessen, 30 Min gezählt).
- Unklare Fälle (mehr als dreimal so lang **und** über 2 Stunden, oder mehrere Haken derselben Sportart am Tag) ändern nichts: der Haken zählt, und der Fall steht sichtbar in «Nicht gezählt».
- «Woher?» (Wochenrückblick) zeigt die zugeklappte Liste «Nicht gezählt (n)» mit Grund: Spaziergang der Uhr, «Nicht zählen», zu lange Aufzeichnung, Uhr länger aber unklar, Tour-Tag, Arbeitsweg, keine Sportart. Dazu der Abschnitt «Erholung (nicht in den Stunden)».
- Unter den fünf Zahlen steht leise «Dazu Erholung …, nicht in den Stunden» und, wenn es vorkommt, «Bei n Einheiten hat die Uhr klar länger gemessen als dein Haken: ihre Zeit zählt (+…)».

## Was fällt weg oder rutscht tiefer
- Der alte Hinweis in «Woher?», dass Uhr-Trainings mit Haken nicht zählen, fällt weg (er stimmt nicht mehr).

## Selbst entschieden
- Grenzen: 15 Minuten und 25 % für «klar länger», dreimal und 120 Minuten für «unklar» (Konstanten `UHR_MEHR_MIN`, `UHR_MEHR_TEIL`, `UHR_ZWEIFEL_TEIL`, `UHR_ZWEIFEL_MIN` in `src/lib/flow/uhreinheiten.js`). Mit Noahs Backup: 2 Wochen bekommen mehr Zeit (+58 und +99 Min), ein Tennis-Fall (252 gegen 60 Min) bleibt als unklar stehen.
- Die Zahl der Einheiten ändert sich nie: die Uhr ersetzt nur die Minuten des einen Hakens.
- Gespeichert wird nichts Neues: die Regel rechnet beim Anzeigen, die Haken bleiben unverändert (keine Daten-Änderung).
- «Alle Auswertungen» (`analyse/alle.js withStrava`) zählt ein Uhr-Training einer am Tag abgehakten Sportart nie zusätzlich (es ist der Haken).
- In «Woher?» stehen eingebaute Sportarten jetzt mit ihrem deutschen Namen (vorher «Indoor cycling», «Running»).
- Selbstprüfung: Die Seite erklärt sich selbst (jede Abweichung hat ihren Grund in Worten), nichts überladen (die Liste ist zugeklappt, die Erholung eine leise Zeile), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/uhr-laenger-nicht-gezaehlt.md`)
- 10.12.2026: Uhr klar länger zählt, «Nicht gezählt» mit Grund, Erholung-Zeile (Noah «1a», «D2», «D5»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenqualität: Paket 1 von 4 aus der Datenprüfung mit Noahs Backup.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen, in «Diese Woche» auf «Woher?» tippen.
2. «Nicht gezählt» aufklappen: jede Zeile hat Tag, Name, Minuten und einen Grund.
3. An einem Tag, an dem die Uhr länger gemessen hat als dein Haken, steht in der Zeile «Zeit der Uhr, länger als der Haken».
