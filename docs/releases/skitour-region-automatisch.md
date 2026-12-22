# Skitouren: die Bulletin-Region findet sich selbst

PR · 22.12.2026 · Auftrag: Noah, Karte «Region automatisch bestimmen» (Thread «Skitouren-Vorschläge»)

## Was ist neu
- Im Tourenblatt einer Skiroute zeigt die Zeile «Lawinenbulletin (SLF)» die richtige Region sofort: die App fragt beim SLF (`aws.slf.ch/api/warningregion/sector/findByLocWGS84`) die Warnregion des Gipfelpunkts der Route ab und zeigt das Bulletin dieser Region. Ein Hinweis sagt, dass die Region so gefunden wurde; die Liste erlaubt weiter eine eigene Wahl («Automatisch, von der Route» geht zurück).
- Gesendet wird nur der Gipfelpunkt der Route, auf etwa 100 m gerundet, mit dem Tag (ein Berg, nie dein Ort). Nichts wird gespeichert ausser dem Blatt im Zwischenspeicher wie bisher; die Wahl einer eigenen Region bleibt auf dem Gerät.
- Der Bulletin-Leser ist jetzt an den echten Daten des SLF geprüft (135 Regionen, Region «CH-1243» mit Stufen, Problemen, Texten); bisher war er nur gegen eine nachgebaute Antwort getestet.
- Geändert: `blatt/quellen.js` (`SLF_SECTOR`, `parseSlfSector`), `blatt/lade.js` (`findRegion`, `loadBulletin` mit Suchfunktion), `blatt/Tourenblatt.svelte`.

## Was fällt weg oder rutscht tiefer
- Der Satz «Die Warnregionen haben in der Antwort des SLF keinen Ort auf der Karte, darum wählst du deine einmal» steht nur noch, wenn die Region nicht gefunden wird.

## Selbst entschieden
- Nimmt die Region vom Gipfelpunkt (letzter Punkt der Linie), nicht vom Start.
- Findet der SLF keine Region, bleibt es bei der Wahl per Liste wie bisher; nichts wird geraten.
- Daten: keine neue Ablage, keine neuen Felder.
- Selbst-erklärend geprüft: dieselbe Zeile, ein Satz mehr, nichts Neues darüber.

## Entscheide (eigene Datei `docs/decisions/skitour-region-automatisch.md`)
- 22.12.2026: Noah wählt «Region automatisch bestimmen».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge › Skitouren › eine Route › Zeile «Lawinenbulletin (SLF)» aufklappen: Region gewählt, Bulletin-Text da, Hinweis «Die Region wurde vom Gipfel deiner Route bestimmt».
2. Eine andere Region wählen: das Bulletin wechselt; «Automatisch, von der Route» geht zurück.
