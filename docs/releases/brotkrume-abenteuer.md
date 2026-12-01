# Abenteuer: Pfad ohne Wiederholung und kein Konsolenfehler mehr bei «Als Nächstes»

PR (Nummer folgt) · Auftrag: impeccable-Fund F-15 (01.12.2026, Klasse C), von Noah am 01.12.2026 freigegeben («freigabe»). Reparatur, ein kleines Paket. Dazu der Befund des Nachtlaufs vom 01.12.2026 (Run 46621552865) auf derselben Seite.

## Was ist neu
- Auf Touren › Abenteuer › Als Nächstes stand der Pfad über dem Titel als «Touren › Abenteuer › Als Nächstes › Abenteuer»: die Seite hängte ihren eigenen Namen noch einmal an. Jetzt endet der Pfad beim Reiter, auf dem du bist («Touren › Abenteuer › Als Nächstes», auf «Erlebt» entsprechend «… › Erlebt»). Der Titel «Abenteuer» bleibt die Überschrift.
- Ursache: `src/pages/Abenteuer.svelte` gab dem Kopf keinen Namen für den letzten Schritt (`here`), also wurde der Seitentitel angehängt, obwohl der Pfad aus der Karte der App schon bis zum Reiter reicht.
- Der Nachtlauf meldete auf Touren › Abenteuer › Als Nächstes den Konsolenfehler «RangeError: Invalid time value». Ursache: `fogDay` in `src/lib/abenteuer/tageslage.js` rechnete mit jeder Nebel-Stunde aus dem gespeicherten Wetterprofil, auch wenn eine Stunde keine gültige Zeit hatte. Jetzt werden solche Stunden übersprungen, ebenso ein Versatz, der keine Zahl ist; die Seite zeigt den Nebel für den Tag dann aus den übrigen Stunden (oder gar keinen). Test: `tests/abenteuer-tageslage.test.js`.
- Test: `tests/e2e/abenteuer.spec.js` prüft für «Erlebt» und «Als Nächstes», dass der letzte Schritt des Pfades der Reiter ist.

## Was fällt weg oder rutscht tiefer
- Der doppelte letzte Eintrag im Pfad fällt weg, ebenso der Konsolenfehler. Sonst nichts.

## Selbst entschieden
- Der letzte Schritt heisst wie der Reiter («Als Nächstes», «Erlebt»), nicht «Abenteuer»; so passt er zum Pfad, den die Karte der App schon liefert. Die Seite «Träume» hat ihren eigenen Kopf und war nicht betroffen.

## Entscheide (eigene Datei `docs/decisions/brotkrume-abenteuer.md`)
- 01.12.2026: Noah «freigabe» zum Fund F-15.

## Stand im Plan
Dient «Klarheit». Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Abenteuer › Als Nächstes öffnen: der Pfad endet bei «Als Nächstes».
2. «Erlebt» antippen: der Pfad endet bei «Erlebt».
