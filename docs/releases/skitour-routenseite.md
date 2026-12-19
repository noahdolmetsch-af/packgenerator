# Skitouren: die Routenseite klarer

PR · 18.12.2026 · Auftrag: Noah «Alle vier Pakete nacheinander» (Thread «Skitour online als Nutzer durchklicken»), Paket 4 «Routenseite»: Funde B8, B11 und C15 des Klicktests

## Was ist neu
- **Die Seite einer Skiroute** (B8): unter dem Bild stehen die vier Zahlen und die Knöpfe «Als Skitour planen», «Wunschtour», «Nicht für mich» (mit dem Hinweis «keine Beurteilung»); «Der Anstieg» mit Profil und Steilheit folgt danach. Der Anstieg des Höhenmodells steht nur noch da, wenn er um mehr als ein Zehntel (mindestens 30 m) von der SAC-Zahl abweicht (vorher zwei Zahlen wie 568 m und 520 m). Das Wort «steilste Stelle» heisst «steilste einzelne Stelle» (einzelner Punkt), das «steilste Stück (ca. 100 m)» bleibt daneben. Die Beschriftung auf dem Bild ist lesbar (deckender Grund).
- **Der Steilheits-Balken läuft entlang der Route** (B11), vom Start zum Gipfel in bis zu 48 Zellen, die steilste Klasse je Zelle (`alongCells` in `terrain.js`); vorher war er nur ein Mengenbalken ohne Ort.
- **«Dein Morgen» nennt die Aufstiegszeit und den Sonnenuntergang** (B11), die Zeiten bleiben leer und deine Eingabe; die Umkehrzeit wird nie vorgeschlagen.
- **Die Bulletin-Felder erklären sich** (C15): «Im Bulletin steht zum Beispiel «oberhalb 2200 m»» und «Expositionen: die Hangrichtungen der Gefahrenrose, N ist Nord, NO Nordost …».
- **Der Weg weiter von einer Skiroute** zeigt auf die Ski-Vorschläge statt auf die Mountainbike-Seite («Hängt zusammen mit» und Pfadzeile, `weiter.js`; Rest von B6).
- **Hüttenrouten haben «Hütte reservieren»** (C15) bei den Links (hut-reservation.org).

## Was fällt weg oder rutscht tiefer
- Auf der Routenseite rutschen «Der Anstieg» (Profil, Steilheit) unter die Zahlen und Knöpfe; die Kachel «Anstieg im Höhenmodell» fehlt, wenn sie der SAC-Zahl gleicht.

## Selbst entschieden
- Offen geblieben: C16 (Kartenausschnitt der kleinen Bilder in den Gruppen) und die Breite der Seite am Computer (B8): ohne Bilder vom Gerät nicht sicher zu verbessern.
- Selbst-erklärend geprüft: eine Zahl statt zwei, der Knopf vor den Erklärungen, kurze Hinweise an den Feldern; nichts Neues über dem Inhalt, nichts schlechter.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/skitour-routenseite.md`)
- 18.12.2026: Noahs Wahl «Alle vier Pakete nacheinander»; die Umkehrzeit bleibt deine Eingabe.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Skiroute öffnen: unter dem Bild die Zahlen und «Als Skitour planen»; «Der Anstieg» mit dem Balken von Start bis Gipfel.
2. Skitour planen: «Dein Morgen» nennt Aufstiegszeit und Sonnenuntergang; unter «Bulletin und deine Route» stehen zwei kurze Erklärungen.
