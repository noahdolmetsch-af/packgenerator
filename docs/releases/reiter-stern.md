# Der Pin-Stern verdeckt keine Reiter mehr

Auftrag: Noah 04.12.2026 «zeig mir zuerst bilder zum freigeben» (Paket P-1 aus dem impeccable-Gesamttest, Bericht `notes/impeccable-gesamttest-2026-12-04/bericht.md`).

## Was ist neu
- Am Handy (390 px) liegt der Stern zum Anpinnen bei «Velos und Material» und bei Ich › «Links zu anderen Apps» nicht mehr auf dem Titel oder den Reitern. Er sitzt direkt hinter dem Titel, wenn dort Platz ist.
- Velos: 8 px Luft zwischen Titel und Link «Hauptausrüstung» (nur Handy), damit der Stern dazwischen passt.
- «Links zu anderen Apps»: Der Titel bricht am Handy in zwei Zeilen, der Stern sitzt am Ende der Titelzeile.
- Technisch: `titleRowPin` (`src/lib/quick/pinmarks.js`) probiert zuerst den Platz hinter dem Titel; `PinMarks.svelte` prüft den 30-px-Punkt auf Tippflächen und Text.

## Was fällt weg oder rutscht tiefer
- nichts (Computer unverändert)

## Selbst entschieden
- Nur die zwei Seiten, bei denen der Stern wirklich Reiter oder Links verdeckt hat. Zwei weitere Fälle in der Messung (Ride am Handy, Ausrüstung am Computer) liegen nahe an anderen Dingen, haben aber nichts mit Reitern zu tun und bleiben aus diesem Paket.
- Kein neuer Eintrag in `features.js`, keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/reiter-stern.md`)
- 04.12.2026: Stern sitzt hinter dem Titel, wenn Platz ist (Noah: Bilder zuerst).

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable-Gesamttest: P-1 erledigt, P-2 bis P-7 folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy «Velos und Material» öffnen: Stern direkt hinter «Velos», «Hauptausrüstung» und die Reiter frei antippbar.
2. Ich › «Links zu anderen Apps»: Titel in zwei Zeilen, Stern am Ende der Titelzeile, kein Reiter verdeckt.
