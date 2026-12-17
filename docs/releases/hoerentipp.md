# Hör-Tipp mit echten Podcasts

PR (Nummer folgt beim Öffnen) · 17.12.2026 · Auftrag: Noah «Hörtipp optimieren mit richtigen Absprüngen zu echten Podcasts etc und bessere Verknüpfung von bestehendem» (Thread «Hör-Tipp mit echten Podcasts verknüpfen»)

## Was ist neu
- Der Hör-Tipp in der Karte «Bereit für heute?» (Unterwegs, hinter «Mehr ›», und beim Packen einer geplanten Tour) zeigt unter deinen eigenen Links **eine echte Folge aus Hören**, die zur Tourart passt: Bikepacking → «Bikepacking und Rennen», Skitouren → «Skitouren», Wandern → «Wandern und Berge» (sobald das Thema deins ist), sonst «Inspiration draussen».
- Ein Tipp auf die Folge öffnet sie in der Podcast-App (Apples Seite der Folge bietet Spotify, Apple und andere selbst an). «Andere» zeigt die nächste Folge.
- «Mehr in Hören ›» öffnet die Seite Hören mit dem Thema dieser Tourart zuerst (`#/hoeren?topic=…`, Untertitel «Für deine Tour»).
- Im ⋯ der Folge: «Sendung behalten» (die Sendungsseite wird dein eigener Hör-Tipp dieser Tourart, mit Rückgängig), «Für später merken», «Gehört», «Nicht mehr zeigen»: dieselben Marken wie in Hören, mit Rückgängig; eine gehörte oder ausgeblendete Folge verschwindet an beiden Orten.
- Eigene Hör-Tipps zeigen klein, wohin der Link springt (Spotify, Apple Podcasts, YouTube, SoundCloud …); schon beim Einfügen im Formular steht «Der Tipp öffnet sich in …».
- Wo Hören noch nie geöffnet wurde, steht eine ruhige Zeile «Folgen für … findest du in Hören ›».

## Was fällt weg oder rutscht tiefer
- nichts. Die eigenen Links (Name, Stift, Papierkorb) bleiben, wie sie waren; die Folge kommt dazu.

## Selbst entschieden
- Nichts geht ins Netz, bevor Hören einmal geöffnet wurde: die Karte liest nur die gespeicherte Antwort von Hören (`db.meta`); ist sie alt, fragt sie im Leerlauf wie die Zeile «Heute hören» (`refreshSaved` in `api.js`). Der Test «nichts geht raus» bleibt unverändert; Apples Verzeichnis steht nicht in `PUBLIC_DATA`.
- Zuordnung Tourart → Thema in `src/lib/hoeren/tour.js` (`SHELF_FOR_KIND`), der erste Treffer unter deinen Themen gilt; ein gelöschtes Thema fällt auf das nächste zurück.
- Keine neue Funktion im Katalog: es ist eine Verbesserung von `f.listentip` und `f.hoeren` (Text, Schritte und «So geht's» angepasst); Absprung, Inhalt, leere Ansicht und app-stand-Zeile sind damit schon da.
- Noch nicht: die Länge der Folge gegen die Fahrzeit der Tour abstimmen, und eine Sendungs-Suche direkt im Formular «Neuer Hör-Tipp». Beides wäre ein nächster Schritt.
- Inhalt zuerst und «nichts überladen»: nichts steht neu über dem Inhalt; die Folge wohnt hinter dem bestehenden «Mehr ›» der Karte. Es kommen eine Zeile Beschriftung, die Folge und eine Zeile mit zwei Links dazu (kein neuer Block).

## Entscheide (eigene Datei `docs/decisions/hoerentipp.md`)
- 17.12.2026: Hör-Tipp und Hören werden verknüpft (ersetzt den Satz «der Hörtipp wurde nicht verändert» aus `docs/releases/hoeren.md`).

## Stand im Plan (roadmap.md / vorhaben.md)
- Podcast-Bibliothek: Hören ist jetzt auch im Hör-Tipp der Tour sichtbar; Abspielen in der App und offline bleibt offen.
