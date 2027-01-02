# Ruhige Karten nur für Menschen mit bekanntem ersten Start

PR folgt · 01.01.2027 · Reparatur (main rot bei «Frage des Moments»)

## Was ist neu
- Die ruhigen Karten (Erinnerung am Vorabend, Strava) stehen nur noch bei Menschen, deren ersten Start die App kennt. Bei einer App von vorher oder nach einem Backup bleibt Heute wie bisher.

## Was fällt weg oder rutscht tiefer
- nichts (die Karten kamen bei solchen Apps erst mit dem letzten Update dazu)

## Selbst entschieden
- Der Test `frage-des-moments.spec.js` bleibt unverändert; die Ursache war die Karte, nicht der Test.

## Entscheide (eigene Datei `docs/decisions/erste-karten-nur-neue.md`)
- 01.01.2027: Auftrag des Koordinators (Reparatur mit Vorrang).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine App von vorher mit geplanter Tour und ausgeschalteter Erinnerung: keine Karte unter dem Gruss.
