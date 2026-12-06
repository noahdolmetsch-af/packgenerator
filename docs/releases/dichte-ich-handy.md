# Platz am Handy: Ich › Aufs Handy

Auftrag: Noah «1-5a» 06.12.2026 (Handy-Platz, danach alle anderen Seiten); Messung: Aufs Handy hatte 60 % halbleere Zeilen am ersten Bildschirm.

## Was ist neu
- **Ich › Aufs Handy** (`src/pages/Phone.svelte`): am Handy stehen der QR-Code und sein Text nebeneinander statt untereinander (etwa 110 px weniger Höhe bei 390 px; bei sehr schmalem Fenster steht der Text wie vorher unter dem Code). Computer unverändert.

## Was fällt weg oder rutscht tiefer
- nichts (der Text rückt nur neben den Code; «So geht's» rückt um etwa 110 px höher)

## Selbst entschieden
- Prüfregel selbsterklärend/nie überladen/nie schlechter: nichts kommt dazu, nichts fällt weg, die Seite wird kürzer.
- Nur CSS; kein Wächter-Stand geändert (der Handy-Wächter erlaubt Verbesserungen; der Stand wird mit dem nächsten Handy-PR nachgezogen).

## Entscheide (eigene Datei `docs/decisions/dichte-ich-handy.md`)
- 06.12.2026: Handy-Platz, Ich › Aufs Handy (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte am Handy: Touren, Tourenpass, Ich › Aufs Handy gemacht; weitere Seiten folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Ich › Daten › Aufs Handy öffnen: der QR-Code steht links, daneben «Mit dem Handy scannen».
2. Fenster sehr schmal (unter 340 px): der Text steht wieder unter dem Code.
