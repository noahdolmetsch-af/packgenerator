# Das Heutebild weiss es: Heute ohne Zahlenzeile

PR #2540 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «User Experience mutiger und unkonventioneller machen»), Probe 3

## Was ist neu
- Auf Heute steht unter dem Gruss ein gezeichnetes Bild anstelle der Zeile mit Datum und Wetter. Der Himmel ist das Wetter des Tages, das Licht die letzte Nacht (tiefe Sonne nach einer Nacht unter deinem Üblichen, helle Sonne nach einer üblichen).
- Ein Satz darunter: das Wort zur Nacht, das Wetter (Link zur Wetterseite) und «Was ziehe ich an?».
- «Wetter» und «Nacht» im Bild zeigen die Zahlen in einer Zeile darunter.
- Neuer Schalter «Das Heutebild weiss es» in Ich › Darstellung › Zum Ausprobieren (an).

## Was fällt weg oder rutscht tiefer
- Höchst- und Tiefstwert des Tages stehen nicht mehr in der Zeile, sondern kommen mit einem Tipp auf «Wetter». Mit dem Schalter aus ist alles wie bisher.

## Selbst entschieden
- Siehe `docs/decisions/heutelebt.md`: Velo-Pflege nicht im Bild (steht in «Das brauchst du heute»), Licht aus der einen Stelle der Erholung, ohne Wetter bleibt die alte Zeile.
- Prüfung selbsterklärend: Das Bild trägt Datum und zwei beschriftete Knöpfe, der Satz darunter sagt in Worten, was das Bild zeigt. Überladen: ein Bild statt einer Zeile, keine neue Karte. Schlechter: Die Temperaturspanne braucht einen Tipp mehr; ausschaltbar.
- Fertig-Regel: Seite (`f.heutelebt` mit Handbuch, Howto, Heimat `#/`), Absprung (Schalter, das Bild selbst auf Heute), Gut zu wissen (`wissen/app.js`), leerer Zustand (ohne Wetter die alte Zeile, ohne Nachtwert kein Wort zur Nacht), nächster Schritt (Wetterseite, «Form und Erholung»), App-Stand-Zeile.

## Entscheide (eigene Datei `docs/decisions/heutelebt.md`)
- Noah «1-5a» 19.12.2026, Fragen 2a und 4a.

## Stand im Plan
- «Mutiger bedienen»: Schritt 3 von 5. Danach Wochen-Geschichte und «Immer so?».

## Prüfschritte
1. Heute öffnen: unter dem Gruss das Bild mit Datum, Himmel und «Wetter»; darunter der Satz mit dem Wetter.
2. «Wetter» antippen: Zeile mit ↑ und ↓ und Link «Wetter ›».
3. Ich › Darstellung › Zum Ausprobieren: «Das Heutebild weiss es» aus, Heute zeigt die Zeile wie bisher.
