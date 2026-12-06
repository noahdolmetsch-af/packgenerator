# Auswerten › Woche neu (Entscheide der fünf Pakete)

## Paket 1: eine Woche, eine Rechnung

05.12.2026 · Noah «1a» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten (vier verschiedene «Diese Woche»: 36 Minuten, 2 h 36 min, 5.1 h, 2:36 h).

- **Entscheid:** Die Woche ist überall Montag bis Sonntag, und Stunden, Einheiten und Tage kommen aus einer Rechnung (`weekCalc`, `moveLog`). Nicht gewählt: nur die Zahlen angleichen und den Sonntag-Start im Bericht lassen.
- **Vergleich davor:** eine laufende Woche gegen dieselben Tage der Woche davor.
- **Gemessene Zeit:** die Zeile «Dein Tag und deine Woche» vergleicht weiter nur Gemessenes und sagt es.
- **Keine Datenänderung.**

## Paket 2: Zähneputzen nie Bewegung, Doppelte zusammenfassen

05.12.2026 · Noah «2a» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten.

- **Entscheid:** Zähneputzen und Ähnliches zählt nie als Bewegung (nicht in Zeit, Einheiten, längsten Einheiten, nicht unter «Bewegen» im Raster). Dieselbe Sportart innerhalb von 15 Minuten zweimal abgehakt zählt einmal; die Liste sagt «zusammengefasst» und bietet «Trennen» mit Rückgängig.
- **Umsetzung Zähneputzen:** einmaliger Umzug in den Ring «Alltag» mit Rückgängig (Datenänderung an `flowActs.ring`, mit Sicherung geprüft), dazu schliesst `moveLog` den Ring «Alltag» aus.
- **Umsetzung Doppelte:** eine Rechnung in `einheiten()`, keine gespeicherte Änderung; Regel und Lücke wie die Uhr-Teile (`PIECE_GAP`).
- Nicht gewählt: Doppelte beim Abhaken verhindern oder löschen.

## Paket 3: Diese Woche zuerst

05.12.2026 · Noah «3a» und «4b» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten.

- **Entscheid 3a:** Oben «Diese Woche» mit den fünf Zahlen, «Gut gelaufen» und der Notiz; der Rest unter «Mehr dazu»; nur ein Zeitraum-Schalter; «Ältere Wochen» nur einmal.
- **Entscheid 4b:** Am Computer bleibt alles offen, dazu eine feste Sprungleiste.
- **Umsetzung:** Der Zeitraum unter dem Titel ist der eine Schalter; die Woche oben nimmt ihn im Modus «Woche» (sonst die laufende Woche).
- Nicht gewählt: eigene Wochen-Pfeile im Wochenrückblick behalten; alle Karten am Handy einzeln als Zeilen lassen.

## Paket 4: Worte statt Zahlen und Kleinkram

05.12.2026 · Noah «1-5a» und «1a 2a 3a 4b 5a» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten.

- **Entscheid:** Ziele unter einmal pro Woche in Worten; die Vorwoche ohne Prozent; eine Zeit-Schreibweise in den Zahlenfeldern (2:36 h); «zu wenig Daten» statt dünner Jahresvergleiche; «Beobachtungen der Woche» ohne Zahl im Titel.
- **Offen gelassen:** ein einziger Körper-Block für HFV und Schlaf (die Zahlen stehen heute in «Körper diese Woche», «Schlafphasen», «Deine Antworten» und im Bericht «Wie du dich erholt hast»).
- Nicht gewählt: Prozent mit Warnhinweis behalten.

## Paket 5: ein Körper-Block, eine Rechnung

- 05.12.2026: Noah «1-5a», Punkt 1a: Herzfrequenz in Ruhe, HFV und Schlaf standen auf der Wochenseite zweimal mit zwei Rechnungen (Mittel in «Körper diese Woche», Median in «Wie du dich erholt hast»). Jetzt gibt es eine Rechnung: den Mittelwert pro Tag mit Wert.
- Die Woche zeigt die drei Werte einmal, in «Körper diese Woche», mit der Zeile «bei dir üblich» (die mittlere Hälfte der letzten 12 Monate) und dem Vergleich zur Vorwoche.
- Die Karte «Wie du dich erholt hast» bleibt für Monat, Jahr und Alles, ebenfalls mit dem Mittelwert.
- Nicht gewählt: beide Blöcke behalten mit derselben Rechnung («1b»).
