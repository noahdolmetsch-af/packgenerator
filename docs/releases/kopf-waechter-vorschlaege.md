# Kopf-Wächter: Tourenvorschläge ist eine Seite

PR #<Nummer> · 02.12.2026 · Auftrag: Reparatur von main (Bündler meldet kopf-waechter rot nach «Skitouren-Vorschläge» und dem Tourenfilter), Thread «Skitouren-Vorschläge inspirierend ausbauen»

## Was ist neu
- Nichts Sichtbares geändert, nur der Test «Kopf-Wächter»: `#/trips/vorschlaege` und `#/trips/vorschlaege/ski` zeigen dieselbe Seite «Tourenvorschläge» (der Umschalter Mountainbike | Skitouren wechselt nur die Sportart). Das Paar steht jetzt in der Liste `GLEICHE_SEITE` (wie `#/pack` und `#/trips/pfad`), der Wächter meldet darum keinen doppelten Titel mehr.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Eintrag in `GLEICHE_SEITE` statt eines anderen Titels für die Skiansicht: es ist wirklich eine Seite mit Umschalter, und derselbe Titel hilft beim Zurechtfinden. Der Test wird nicht gelockert, die Liste war für genau diesen Fall gedacht.

## Prüfschritte (nach dem Merge)
1. Der Kopf-Wächter auf `main` ist grün (Nachtlauf oder Prüfung des nächsten PRs).
