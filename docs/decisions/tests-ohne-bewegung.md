# Tests ohne Bewegung

Noah «1a 2a 3a 4b 5a» (01.12.2026 00:50) auf die Frage, wie die Wackel-Tests zu verbessern sind: 2a = die Tests laufen mit «Bewegung reduzieren».

- Gewählt wurde die App-eigene Einstellung «Bewegung: Aus» (`theme.motion = 'off'`, `src/lib/theme.svelte.js`) statt `prefers-reduced-motion`: Sie setzt jede Animation und jeden Übergang mit `!important` auf 0,01 ms. Die Geräte-Einstellung lässt Fenster weiter einblenden und die Live-Karte weiter gleiten (so war ein Tipp auf die Karte am 30.11. auf das noch absinkende Fenster getroffen).
- Grund: Wackler wie `livequellen:111` (Tipp während eines Übergangs) und `wochenplan-fokus:23` (90 s «element is not stable» unter CI-Last) kommen von Bewegung.
- Ausnahme: Tests, die die Bewegung prüfen, schalten sie wieder ein (`MOTION_FULL`): bewegung, bewegung-schalter, einblenden, markierung, packen-rollverschluss, schwung-bewegung, uebergaenge; dazu abfahren, umschalter-gleiten, v0473, wetter-erlebt, livequellen, wiestrava (lesen Werte direkt nach einer Änderung: bei «Aus» läuft ein Übergang noch 0,01 ms, die erste Lesung sieht den Startwert).
- Ersetzt keine Regel.
