# Unterwegs: «Jetzt» steht oben

PR #<Nummer> · 24.11.2026 · Auftrag: Noah «1-5a» (impeccable Touren, Punkt 2; Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- Auf `#/ride` stehen gleich unter der Schrittleiste die Tage und die Karte «Jetzt» (Wetter, Anziehen, Essen, Trinken, Licht). Am Handy beginnt «Jetzt» vor 700 px (vorher bei etwa 1100 px).
- Die zweite Chip-Gruppe «Auf dieser Seite» ist weg. Ihre drei Chips (Notiz für den Rückblick, Wetter unterwegs, Heute Abend laden) stehen jetzt in der einen Chip-Reihe unter der Schrittleiste.
- «Bereit für heute?» ist eine Zeile («Alles in deinem üblichen Bereich · Mehr ›»). «Mehr» öffnet die Zeichen und den Hör-Tipp. Der Basischeck und die Karte stehen unter «Jetzt». Am Abend vor der Tour («Bereit für morgen?») bleibt die Karte offen, denn dort wird etwas gefragt.
- Die Kacheln «Anziehen» und «Essen» nennen höchstens drei Dinge und «alle 6 ›»; ein Tipp zeigt alle. Bei langen Namen ist die Kachel ganze Breite.
- Der Zustand heisst «Unterwegs · Tag 2 von 3» statt «Geplant · unterwegs, Tag 2 von 3».

## Was fällt weg oder rutscht tiefer
- Weg: die Gruppe «Auf dieser Seite» als eigene Zeile (die Sprungziele bleiben als Chips in der ersten Reihe).
- Tiefer: Basischeck, «Bereit für heute?» und der Hör-Tipp stehen unter «Jetzt»; Zeichen und Hör-Tipp hinter «Mehr ›».

## Selbst entschieden
- Warnungen und Fragen, die nur manchmal kommen (Plan B bei Unwetter, Start-Morgen, Haustür-Check), bleiben vor den Tagen: sie sind dringender als das Wetter der Stunde.  Sie erscheinen nur in diesen Fällen; sonst beginnt die Seite wie oben beschrieben.
- Die drei Chips aus «Auf dieser Seite» kommen hinter «Wasser und Essen» in die erste Reihe (sie ist seitlich wischbar).
- «Geplant» wird nur auf der Seite Unterwegs durch «Unterwegs» ersetzt; die Zustände (Geplant, Abgeschlossen, Bewertet) bleiben überall sonst gleich.
- Daten: nichts gespeichert, kein neues Feld.
- Wächter: `tests/e2e/unterwegs-oben.spec.js` («Jetzt» vor 700 px, keine zweite Chip-Gruppe, Zeile «Bereit für heute?», Kacheln mit «alle N ›»).

- Der Heimat-Wächter (`tests/e2e/heimat.spec.js`) öffnet jetzt auch die Zeile «Bereit für heute? … Mehr» (`details.uw-fold`) wie die anderen einen Tipp tiefen Klappen; der Hör-Tipp liegt hinter «Mehr».

## Entscheide (eigene Datei `docs/decisions/unterwegs-oben.md`)
- 24.11.2026: Unterwegs, «Jetzt» zuerst (Noah «1-5a», impeccable Touren)

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable Touren, Punkt 2 (Unterwegs) gebaut

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Unterwegs bei einer laufenden Tour öffnen (Handy): unter der Schrittleiste stehen die Tage und «Jetzt».
2. «Bereit für heute?» ist eine Zeile; «Mehr ›» öffnet Zeichen und Hör-Tipp.
3. In der Kachel «Essen» «alle N ›» tippen: die ganze Liste erscheint.
4. Der Zustand oben heisst «Unterwegs · Tag 2 von 3».
