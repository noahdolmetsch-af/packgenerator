# Höhenprofil und Karte bewegen sich gemeinsam

20.12.2026 · Auftrag: Noah 20.12.2026 «wenn ich im höhenprofil entlang der strecke die maus bewege, soll sich auch der punkt auf der karte gleichzeitig mit verschieben … überall, auf allen karten» (Thread «Höhenprofil und Karte gemeinsam bewegen»)

## Was ist neu
- Touren › eine Tour › Planen › Strecke: Maus (Computer) oder Finger (Handy) im Höhenprofil setzt einen Punkt auf die Karte darüber, an dieselbe Stelle der Strecke; er läuft mit. Ein gezoomtes Stück des Profils ist auf der Karte kräftig, der Rest blasser; «Ganze Strecke» macht die Karte wieder normal.
- Rückblick einer gespeicherten Tour: das Profil bewegt einen Punkt auf der gezeichneten Strecke darüber.
- Live-Karte: zeigst du im Profil auf eine andere Stelle als deinen Ort, steht dort ein Punkt auf der Karte (dein Ort bleibt blau).
- komoot-Fenster («Tour aus komoot»): das Profil ist eingefärbt wie überall und bewegt einen Punkt auf der kleinen Karte.
- Eine Stelle für alle: `src/lib/map/profilkarte.js`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/profil-karte.md`.
- Seite erklärt sich selbst: ja, der Punkt erscheint genau dort, wo man hinzeigt; der Satz unter dem Profil auf «Planen» sagt jetzt «Tippe oder ziehe im Profil: Die Karte zeigt die Stelle.» (vorhandener Text). Nichts überladen: kein neuer Knopf, keine neue Zeile. Nichts schlechter: ohne Zeigen sieht alles aus wie vorher.

## Entscheide (eigene Datei `docs/decisions/profil-karte.md`)
- 20.12.2026: Punkt auf allen Karten neben einem Höhenprofil, Stopps folgen in Schritt 2.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit GPX, Planen › Strecke: Maus über das Höhenprofil, der Punkt auf der Karte läuft mit.
2. «+» über dem Profil: das Stück ist auf der Karte kräftig; «Ganze Strecke»: wieder normal.
3. Touren › Fahrten › eine gespeicherte Tour: im Profil antippen, Punkt auf der Strecke darüber.
