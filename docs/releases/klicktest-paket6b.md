# Viele Stopps auf der Live-Karte: ein Kreis mit Zahl

PR folgt · 22.12.2026 · Auftrag: Noah «a) Ja, bündeln («12»)» 22.12.2026 (Klicktest, Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Live-Karte: Stopps, die nah beieinander liegen, sind unter Zoom 14 ein dunkler Kreis mit ihrer Zahl (zum Beispiel «12»). Ein Tipp auf den Kreis zoomt hinein.
- Ab Zoom 14 siehst du jeden Stopp mit seinem Symbol und Namen, wie bisher.
- Technik: `MapView` bekam die Eigenschaft `clusterBelow` (ein Zoom, 0 = aus); nur die Live-Karte setzt sie (14). Die anderen Karten bleiben gleich.

## Was fällt weg oder rutscht tiefer
- Nichts. Die einzelnen Stopps erscheinen weiterhin, nur herausgezoomt gebündelt.

## Selbst entschieden
- Selbsterklärend: ja, die Zahl sagt, wie viele Stopps dort liegen; überladen: nein, es wird weniger gezeichnet; schlechter: nein.
- Der Kreis zählt auch Stopps, die erst bei höherem Zoom einzeln erscheinen würden (zum Beispiel Bänke); so stimmt die Zahl mit dem überein, was beim Hineinzoomen auftaucht.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket6b.md`)
- 22.12.2026: Stopp-Symbole unter Zoom 14 bündeln (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Rest von 5.3/5.4 (Bündeln) erledigt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Karte einer Fahrt öffnen, «Stopps entlang der Strecke» laden, herauszoomen: Kreise mit Zahl.
2. Auf einen Kreis tippen: die Karte zoomt hinein. Ab Zoom 14 sind es einzelne Stopps.
