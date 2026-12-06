# Neue Tour: Routen unter der Sportart

PR · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Mehr schwere MTB-Touren»)

## Was ist neu
- In «Neue Tour» steht die Sportart oben, darunter der Block «Route» mit drei Routen, die zur Sportart passen, die nächsten und passendsten zuerst. Jede Zeile nennt in kurzen Gründen, warum sie zu dir passt (Tempo, neu für dich, Anreise, bester Tag …).
- «Diese Route nehmen» füllt Name, Tag, Tage und die Route ins Fenster; «Tour erstellen» legt die Tour mit der Route an (auch der Ort fürs Wetter und die Fahrzeit pro Tag kommen von der Route). Danach ist der Block eine Zeile mit «Andere Route».
- Gravel, Cross Country, Downhill, Bikepacking und Fahrrad zeigen je ihre Art von Route; «weitere zeigen» öffnet bis zu 20, «Meine Routen» zeigt Routen aus eigenen Touren, darunter «Neue Route» (komoot, SchweizMobil, GPX-Datei), «Mehr Wege ›» (das Fenster «Route finden») und «Alle Vorschläge mit Filtern ›».
- Neue gemeinsame Teile: `RouteBlock.svelte` (Aussehen, für alle Sportarten gleich), `VeloRouten.svelte` (Velo-Quelle), `sportroutes.js` (welche Route zu welcher Sportart), `laden.js` (Daten laden, auch für «Route finden»).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Mit einer Route beginnen?» mit dem Knopf «Route finden» ganz oben in «Neue Tour» (ersetzt durch den Block unter der Sportart; «Route finden» bleibt über «Mehr Wege ›» und auf der Touren-Seite).
- «Was hast du vor?» und «Wie letztes Mal» rutschen unter den Block.

## Selbst entschieden
- Der Block zeigt auch Routen, bei denen Schnee wahrscheinlich ist, ganz unten mit Warnung (statt sie wegzulassen), und bevorzugt die schweren, wie die Seite «Tourenvorschläge»; sonst hätte Cross Country im Winter keine Route.
- Downhill = Abfahrt oder Tour, die mindestens 2,5-mal so viel bergab wie bergauf geht (mindestens 300 m): in den Daten gibt es nur eine eigene Abfahrt.
- Statt «Ohne Route» im gewählten Zustand gibt es nur «Andere Route» (ohne Wahl geht es einfach unten weiter).
- «Alle ansehen» öffnet nicht ein Fenster, sondern zeigt «weitere» in der Liste und verweist auf die Seite mit den Filtern.
- Der Wetter-Hinweis «Bester Tag» braucht Internet; offline fehlt er, die Zeile bleibt.
- Skitouren und Wandern haben (noch) keinen Block; der Skitouren-Thread setzt seine SAC-Zeilen in denselben Block ein.

## Entscheide (eigene Datei `docs/decisions/neue-tour-route.md`)
- 05.12.2026: Noahs «1a 2a 3a 4a 5a» auf den Entwurf.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neu › Tour planen: oben «Sportart», darunter «Route», darunter «Was hast du vor?».
2. «Cross Country» wählen: Vorschläge erscheinen; bei der ersten «Diese Route nehmen» tippen: Name und Tag sind ausgefüllt, der Block zeigt eine Zeile mit «Andere Route».
3. «Tour erstellen»: die Tour hat die Route (Tour-Seite).
