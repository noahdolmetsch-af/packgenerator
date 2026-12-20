# Immer so? Die App lernt, statt Einstellungen zu verlangen

PR #2570 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «User Experience mutiger und unkonventioneller machen»), Probe 5

## Was ist neu
- Wenn du dreimal dasselbe tust, fragt Heute in «Jetzt dran» einmal «Immer so?»: ein Teil, das du immer in eine andere Tasche packst, eine Pflege, die du in einem anderen Abstand machst, eine Zeile, die du immer auf später schiebst.
- «Ja, immer so» macht es zur Regel (mit Rückgängig), «Nein, danke» fragt nie mehr, «später» wartet eine Woche; höchstens eine Frage am Tag.
- Auf «Was die App gelernt hat» steht am Schluss «Immer so?» mit deinen Regeln; ⋯ › Löschen macht es wieder wie vorher.
- Neuer Schalter «Immer so?» in Ich › Darstellung › Zum Ausprobieren (an).

## Was fällt weg oder rutscht tiefer
- Nichts. In «Jetzt dran» steht höchstens eine Zeile mehr, und nur wenn es etwas zu fragen gibt.

## Selbst entschieden
- Siehe `docs/decisions/immerso.md`: drei Dinge zum Lernen (Tasche, Pflege-Abstand, Zeile wegschieben), Reihenfolge Packen zuerst, eine neue Einstellung `immerSo`, Regeln auf `#/gelernt`.
- Prüfung selbsterklärend: Die Frage sagt in einem Satz, was künftig gilt; «Mehr» nennt den Grund (wie oft, welche Abstände). Überladen: höchstens eine Zeile pro Tag. Schlechter: nichts; ausschaltbar, jede Regel löschbar.
- Fertig-Regel: Seite (`f.immerso` mit Handbuch, Howto, Heimat `#/gelernt`), Absprung (die Zeile auf Heute, die Liste auf «Was die App gelernt hat»), Gut zu wissen (`wissen/zurueck.js`), leerer Zustand («Noch keine Regel. …»), nächster Schritt (die Meldung nach «Ja» nennt, wo die Regel steht), App-Stand-Zeile.

## Entscheide (eigene Datei `docs/decisions/immerso.md`)
- Noah «1-5a» 19.12.2026, Fragen 1a, 2a und 5a.

## Stand im Plan
- «Mutiger bedienen»: Schritt 5 von 5. Danach entscheidet Noah nach zwei Wochen über die fünf Schalter.

## Prüfschritte
1. Dieselbe Zeile von «Jetzt dran» an drei verschiedenen Tagen mit «später» wegschieben: am nächsten Tag fragt Heute «Immer so? … ganz weglassen».
2. «Ja, immer so» tippen: die Zeile bleibt weg; «Rückgängig» in der Meldung holt alles zurück.
3. Auswerten › Erreicht › Erkenntnisse: am Schluss steht die Regel unter «Immer so?»; ⋯ › Löschen holt die Zeile zurück.
