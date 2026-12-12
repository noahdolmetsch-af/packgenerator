# Rennplanung: Packliste trägt die Planung

Auftrag: Noah «1a 2a 3 packliste und sichtbarkeit und briefing blatt» (10.12.2026), Paket 4 von 4 (Thread «Rennen»)

## Was ist neu
- Auf der Packliste eines Rennens steht neben der Verpflegungszeile die Zeile «Aus der Rennplanung» (`src/lib/pack/PlanungLine.svelte`): «Flaschen, Halterungen, Hygiene · 1 von 5 bereit». Ein Tipp öffnet die Dinge mit Haken (bei Flaschen mit Litern) und einen Link «Rennplanung öffnen».
- Es sind dieselben Daten wie im Reiter «Planung» (`stored.planung.lists` im Eintrag des Rennens): ein Haken hier ist dort derselbe Haken, nichts doppelt, keine Einträge in der Packliste selbst. Gespeichert wird über den einen Speicherweg des Rennens (`saveRace` mit Funktion, gegen verlorene Änderungen).
- Ausgeblendete Punkte (Paket 2) fehlen. Eine Tour ohne Rennen oder ohne Listen zeigt nichts.
- Die Zeile steht auf der Packliste direkt unter der Karte «Reicht es?» bzw. der Verpflegungszeile, auch wenn diese Karte nichts zu sagen hat (zum Beispiel ohne Strecke).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Die Zeile ist zugeklappt (eine Zeile hoch), damit die Packliste nicht länger wird; aufgeklappt sind es die Dinge mit Haken.
- Ein Haken auf der Packliste ändert die Zahl «x von 21» im Reiter erst beim nächsten Öffnen des Reiters (der Reiter rechnet sie), wie bei Paket 2 beschrieben.
- Die Neuheit hat keine Bilder (`ohneBild`); die Bilder an Noah zeigen die Zeile.

## Entscheide (eigene Datei `docs/decisions/rennplanung-packliste.md`)
- 10.12.2026: Noah «3 … packliste».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Rennen › Reiter «Planung» › «Flaschen»: eine Flasche eintragen.
2. Die Packliste des Rennens öffnen: Zeile «Aus der Rennplanung», darauf tippen, die Flasche abhaken.
3. Zurück in den Reiter «Planung»: die Flasche ist dort abgehakt.
