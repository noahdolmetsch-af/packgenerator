# Touren beginnt mit zwei grossen Wegen

PR offen · 02.01.2027 · Auftrag: Noah «1-5a» (Frage 1a der Skizze «Tourenplanung: der ideale Ablauf»; Thread «Touren-Start mit zwei grossen Wegen bauen»)

## Was ist neu
- Oben auf Touren (`#/trips`) stehen gleich unter dem Titel zwei grosse Knöpfe: «Neue Tour» (öffnet das Fenster wie bisher) und «Vorschläge» (öffnet die Tourenvorschläge, `#/trips/vorschlaege`). Jeder hat eine Zeile dazu («Du weisst, wohin», «Touren für dich»).
- Am Handy stehen die zwei Knöpfe nebeneinander in einer Reihe, am Computer ebenso (höchstens so breit wie ein Text, `--w-text`).
- Am Handy stehen «Fahrt hochladen» und «Schnell starten» im Kopf von «Geplant» jetzt in einer Zeile (vorher «Neue Tour» und «Fahrt hochladen», darunter «Schnell starten»), damit der erste Bildschirm so dicht bleibt wie vorher.
- Auf einer Seite ohne Touren nennt die leere Karte zusätzlich «Oder Vorschläge ansehen».

## Was fällt weg oder rutscht tiefer
- Der Knopf «Neue Tour» im Kopf von «Geplant» (der grosse Knopf oben tut dasselbe; «Fahrt hochladen» bleibt dort).

## Selbst entschieden
- Die stillen Links im Kopf («Route finden ›», «Tour aus komoot» und die anderen) bleiben unverändert: «Route finden ›» öffnet deine eigenen Routen und den Import, das sind andere Dinge als die Vorschläge. Ob sie in den Weg «Ich habe schon etwas» wandern, kommt als Frage an Noah.
- Die zwei Wege stehen über der Liste, also vor dem Inhalt: das ist Noahs Wahl 1a der Skizze (Content first wird so bewusst gelockert); es sind zwei Knöpfe, keine Karte und kein Hinweistext.
- Fertig-Regel: keine neue Funktion, nur ein neuer Einstieg; darum kein Eintrag in `features.js`, keine «Gut zu wissen»-Zeile. Den Aufbau hat `docs/app-stand.md` (Zeile «Tourenübersicht») bekommen.
- Selbst-erklärend-Prüfung: Die Seite sagt oben in zwei Knöpfen, wo man anfängt; nichts ist überladen (ein Knopf weniger im Kopf von «Geplant»), nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/touren-zwei-wege.md`)
- 02.01.2027: Touren beginnt mit «Neue Tour» und «Vorschläge» (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen: «Neue Tour» und «Vorschläge» stehen gleich unter dem Titel.
2. «Neue Tour» tippen: das Fenster «Neue Tour» öffnet sich. «Vorschläge» tippen: die Tourenvorschläge öffnen sich.
3. «Geplant» ansehen: im Kopf steht nur «Fahrt hochladen».
