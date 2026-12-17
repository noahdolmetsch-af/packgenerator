# Gipfel-Karte: klarere Punkte und Namen

PR #<Nummer> · 17.12.2026 · Auftrag: Noah «einverstanden» (Fund F-11 der täglichen Prüfung, Thread «Täglichen impeccable-Test um 4:40 einrichten»)

## Was ist neu
- Auf der Gipfel-Karte «Um dich» sind Orte, die aufeinander liegen, ein Punkt mit kleiner Zahl und einem Namen («Staffelegg +1»). Ein Tipp öffnet alle Orte dieses Punkts über der Liste (`clusterDots` in `src/lib/dotlabels.js`, `GipfelTiles.svelte`, `GipfelKarte.svelte`).
- Findet ein Name keinen Platz, sagt eine Zeile unter der Karte, wie viele («1 Name hat auf der Karte keinen Platz; tippe seinen Punkt an.»).
- Die Namen haben einen helleren, breiteren Rand und der Kartengrund ist etwas blasser.

## Was fällt weg oder rutscht tiefer
- Nichts. Zwei Orte, die vorher als zwei fast gleiche Ringe mit zwei Namen links und rechts standen, sind jetzt ein Punkt; ihre Namen stehen in der Karte über der Liste nach dem Tipp.

## Selbst entschieden
- Die grauen, unbenannten Punkte werden nicht zusammengefasst, nur deine und die nächsten offenen Orte; sonst wäre die Karte unruhiger statt ruhiger.
- Der Punkt trägt den Namen des wichtigsten Orts («Staffelegg +1»); welche Orte dahinterstehen, zeigt der Tipp.
- Die Zeile «Name ohne Platz» steht unter der Karte, nicht über dem Inhalt (Content first).
- Prüfung vor dem PR: Die Seite erklärt sich (die Zahl auf dem Punkt, die Zeile sagt, was zu tun ist), nichts ist überladen, nichts ist schlechter (alle Namen bleiben über Tipp und Liste erreichbar).

## Entscheide (eigene Datei `docs/decisions/gipfel-karte-punkte.md`)
- 17.12.2026: Orte auf einem Punkt, Hinweis bei fehlendem Namen, ruhigerer Grund.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › Karte (mit Wohnort): Orte, die aufeinander lagen, sind ein Punkt mit Zahl und einem Namen («… +1»).
2. Einen solchen Punkt antippen: eine Karte mit allen Orten steht über der Liste.
3. Am Handy: Fehlen Namen, steht unter der Karte «n Name(n) haben auf der Karte keinen Platz».
