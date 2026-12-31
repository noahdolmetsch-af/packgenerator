# Strecke ohne Antwort ist keine Lücke (Reparatur)

Teil von PR #2810 (Reparatur auf demselben Zweig) · 31.12.2026 · Auftrag: Fund aus Noahs La-Gloria-Test am Handy («Für 184 von 291 km der Strecke hat der Kartendienst nicht geantwortet», 31.12.2026 09:52)

## Was ist neu
- **Fehler behoben:** Die Wasser-Lücke (PR 2808) rechnete Kilometer, für die der Kartendienst nicht geantwortet hat, als «Strecke ohne Wasser, Laden oder Tankstelle». Bei La Gloria stand deshalb «km 109 bis 162, 8.4 l Wasser nötig», obwohl dort nur nichts bekannt war. Jetzt gelten diese Kilometer als **nicht bekannt**: Die Warnung nennt nur Strecken, die abgefragt wurden und leer waren; die gelbe Zeile «Für 184 von 291 km … nicht geantwortet» bleibt.
- **«Nochmals suchen» fragt nur die fehlenden Stücke** und behält die schon gefundenen Orte und den Untergrund (die App merkt sich jetzt, welche Kilometer ohne Antwort blieben). Auch das automatische Nachfragen beim Öffnen der Tour tut das. Das Auffrischen oben rechts (Pfeil) fragt weiter alles neu.
- **Kleine Pause zwischen den Stücken** bei langen Touren (mehr als 6 Stücke, 0.7 Sekunden), damit die kostenlosen Karten-Server nicht in einem Stoss gefragt werden. Ob das den frühen Abbruch bei La Gloria wirklich verhindert, weiss ich noch nicht; es ist ein Versuch.
- Eine ältere Liste, die nur «Stücke fehlen» weiss (ohne Kilometer), nennt gar keine Strecke ohne Versorgung, bis sie einmal neu gefragt wurde.

## Was fällt weg oder rutscht tiefer
- nichts. Bei vollständiger Antwort ist alles wie vorher.

## Selbst entschieden
- Seite erklärt sich selbst: ja, keine neue Zeile, nur weniger falsche Warnung.
- Eine Strecke, die an eine Lücke im Kartendienst grenzt, wird dort abgeschnitten: Es bleibt nur der Teil, der abgefragt wurde und leer war (mindestens 15 km). Das ist die vorsichtige Lesart: lieber weniger Warnung als eine falsche.
- Das Roadbook als weitere Quelle (Noahs «a» vom 31.12.2026) ist ein eigener, späterer Schritt.

## Entscheide (eigene Datei `docs/decisions/luecke-unbekannt.md`)
- 31.12.2026: Kilometer ohne Antwort sind «nicht bekannt», keine Lücke.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. La Gloria öffnen, Versorgung suchen. Steht die gelbe Zeile «nicht geantwortet», nennt die rote Warnung nur Strecken in beantworteten Kilometern.
2. «Nochmals suchen» antippen: Es werden nur die fehlenden Stücke gefragt (Zähler «Stück x von 19» springt über die fertigen).
