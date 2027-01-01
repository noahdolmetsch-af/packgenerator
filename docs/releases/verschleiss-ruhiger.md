# Verschleiss-Ansicht: zuerst die Teile, ein Menü pro Teil

PR 2842 · 01.01.2027 · Auftrag: Noah «1-5a» (Thread «Verschleiss-Ansicht mit impeccable testen», Impeccable-Test der Seite `#/bikes?tab=care&view=wear` mit seinem Backup vom 01.01.2027)

## Was ist neu
- **⋯-Menü je Teil (1a):** «Lebensdauer ändern», «Von dieser Seite nehmen» und «Sturz oder Geräusch?» sind ein Menü (`ItemMenu`), bei Teilen ohne Startpunkt dazu «Startpunkt setzen». Am Handy ist eine Teile-Zeile statt 254–329 px noch etwa 130 px hoch.
- **Teile zuerst (2a):** die Teile stehen unter den Velo-Chips (Handy: ab 410 statt 1111 px); Zähler, Kosten, Kettenkarte und «So geht's» folgen.
- **Zähler aus den Teilen (3a):** «Letzte Wartung: 29. Dez. 2026 (Kette) · seither 2 km» statt «Noch kein Service erfasst», wenn ein Teil gewartet wurde.
- **Startpunkte (4a):** bei zwei oder mehr Teilen ohne Startpunkt eine Zeile «Bei 6 Teilen fehlt der Startpunkt» mit dem Fenster «Startpunkte schnell setzen»; jedes Teil wiederholt den Satz nicht mehr. Ein neu hinzugefügtes Teil öffnet gleich das Startpunkt-Fenster.
- **Mehr zum Verschleiss (5a):** Ketten-Rotation, Geräusche, Marken und Erinnerungen hinter einer zugeklappten Zeile; die Kosten-Karte nur, wenn ein Teil in 12 Monaten zu Ende geht; keine Sprung-Chips mehr oben; «Werkstatt-Runden» steht in «Mehr zum Velo».
- **Reparatur:** «3/6/12 Monate» sind Chips wie überall (vorher 21 px hohe Browser-Knöpfe).

## Was fällt weg oder rutscht tiefer
- Drei Links je Teil → ein ⋯-Menü.
- Die 13 Sprung-Chips oben (jede Seite steht in «Mehr zum Velo», die Sprünge zu den Karten entfallen) → weg.
- Kette-Karte, «Pflege-Serie nach Regen» und «So geht's» → unter die Teile.
- Ketten-Rotation, Geräusche, «Was hält am längsten», Erinnerungen → hinter «Mehr zum Verschleiss» (zu).
- Kosten-Karte ohne Teil in 12 Monaten → weg.

## Selbst entschieden
- Die Startpunkt-Zeile erscheint ab zwei Teilen ohne Startpunkt; bei einem steht der Satz mit Knopf im Teil selbst.
- «Zurück zum Vorschlag» steht im Formular «Lebensdauer ändern» (nur bei eigenem Wert), damit das Menü kurz bleibt.
- Seite erklärt sich selbst: die Seite beginnt mit dem, wofür man kommt; nichts Neues über dem Inhalt; die Seite wird kürzer (Handy 6309 → 3913 px, Laptop 4309 → 3178 px, Canyon Lux mit Noahs Backup).
- In der Kette-Zeile stehen zwei kleine Sprünge «Ketten-Rotation · Was hält am längsten», die die zugeklappte Zeile öffnen (die Sprung-Chips oben sind ja weg; so bleiben beide Funktionen dort auffindbar, Fertig-Regel 2; der Heimat-Test verlangte es). «Ersatzteile zu Hause» hat seine Heimat auf der eigenen Seite (`view=stock`).
- Nichts angefasst: «1 321 Fahrten warten» (Kettenkarte) gehört dem Thread «Velopflege-Seite verbessern» (`velopflege-ruhiger`).

## Entscheide
- 01.01.2027: Noah «1-5a» (`docs/decisions/verschleiss-ruhiger.md`).

## Stand im Plan
- Impeccable-Kleinigkeiten F5 (Dichtmilch «bald» gegen «gut», Tippfläche 32 px der Formularknöpfe, Escape im Formular): nicht gebaut, liegen im Bericht.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velopflege › Verschleiss › Canyon Lux: die Teile kommen zuerst, jedes hat ein ⋯; das Menü hat «Ändern», «Ausblenden», «Sturz oder Geräusch?».
2. Mtb Fully Spark: oben «Bei 6 Teilen fehlt der Startpunkt» und «Startpunkte schnell setzen».
3. «Mehr zum Verschleiss» aufklappen: Ketten-Rotation, Geräusche, Marken, Erinnerungen.
