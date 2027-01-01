# Wetter: Ortswahl oben, Abend-Kacheln für morgen, bestes Fenster einmal

PR folgt · 29.12.2026 · Auftrag: Noah «1-5a», Fragen 2a, 3a, 4a (Thread «Wetter-Bereich mit impeccable testen»), Befunde F4 bis F6 des Berichts `notes/impeccable-wetter-2026-12-29/bericht.md`

## Was ist neu
- Wetter › Jetzt, abends: Ab 18 Uhr zeigen die Kacheln der Schneefallgrenze und der Nebelgrenze den morgigen Tag (6, 9, 12, 15 Uhr) mit der Zeile «Morgen» statt Stunden, die schon vorbei sind. Die Nebel-Überschrift endet dann mit «· jetzt».
- Wetter › Jetzt: Die Wahl «Wohnort / Nächste Tour», der Ortsname und die Suche stehen direkt unter der Kurzantwort, vor der Tourkarte. Die Zeile «Dein Körper heute» ist aus der Tourkarte weg.
- Wetter › Planen: Das beste Fenster steht einmal (mit dem Wort «Wetter: gut»); darunter nur die anderen Tage. Der Text zum Kopieren steht nicht mehr zusätzlich auf der Seite, der Knopf kopiert ihn weiter.
- Das Wort der Bewertung heisst überall «Wetter: gut», «Wetter: mittel», «Wetter: mässig», «Wetter: schlecht» (vorher «Gut» … «Schlecht», «Mittel» ohne Erklärung). Der Tipp in «Was du hier tun kannst» sagt, was gezählt wird.

## Was fällt weg oder rutscht tiefer
- Weg: die Zeile «Dein Körper heute» in der Tourkarte der Wetterseite (steht weiter auf Woche, Tour-Seite und Rennen); der gedruckte Kopiertext und die doppelte Zeile des besten Tages im Reiter «Planen»; abends die schon vergangenen Stunden in den Kacheln.
- Rutscht tiefer: die Tourkarte «Für deine Tour» (eine Karte nach unten, unter die Ortswahl).

## Selbst entschieden
- Die Nebel-Überschrift trägt abends «· jetzt» am Ende (so widerspricht sie den Kacheln für morgen nicht).
- Vier Stufen («gut, mittel, mässig, schlecht») bleiben; Noah nannte drei, die App hatte vier.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (Ort entscheidet oben, nichts doppelt, die Bewertung ist benannt), nichts überladen.

## Entscheide (eigene Datei `docs/decisions/wetter-ort-abend-wort.md`)
- 29.12.2026: Fragen 2, 3 und 4 mit a.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Wetter › Jetzt: Unter der Kurzantwort steht zuerst die Ortswahl, dann «Für deine Tour».
2. Abends nach 18 Uhr: «Schneefallgrenze» und «Nebelgrenze» zeigen «Morgen» mit 6, 9, 12, 15 Uhr.
3. Wetter › Planen: «Am besten: …» steht einmal mit «Wetter: …»; darunter «Andere Tage».
