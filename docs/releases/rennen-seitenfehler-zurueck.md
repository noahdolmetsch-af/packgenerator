# Rennen-Seite: Seitenfehler beim Verlassen kommt nicht mehr zurück

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Tests auf den neuen App-Stand bringen»). Nichts Sichtbares geändert.

## Was ist neu
- `src/pages/Race.svelte`: `part={where?.part}` statt `part={where.part}`. PR 2062 hatte genau diese Zeile schon so gemacht (Seitenfehler «Cannot read properties of null (reading 'part')» beim Verlassen einer Renn-Seite). PR 2061 («Platz am Computer: Heute») hat sie beim Einmergen versehentlich wieder zurückgesetzt. Seither stand der Fehler wieder in der Nachtprüfung: `rennen-hilfe.spec.js:35` (Computer) war im Lauf vom 05.12. einmal rot und beim zweiten Versuch grün.
- Der Test bleibt unverändert, nichts gelockert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur diese eine Zeile, kein weiterer Umbau der Seite.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert. Nachtlauf: `rennen-hilfe.spec.js` muss im ersten Versuch grün sein.
