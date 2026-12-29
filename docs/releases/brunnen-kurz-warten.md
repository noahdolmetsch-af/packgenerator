# Brunnen-Suche wartet, wenn ein Kartendienst darum bittet

**Was sich ändert:** `serverpause.js` merkt sich jetzt jede Wartezeit, die ein Kartendienst nennt, auch «wait 10 seconds». Vorher galt das erst ab 30 s. `askOverpass` wartet eine kurze Pause (bis `SHORT_MS`, 30 s) ab und fragt dann den Dienst, der zuerst wieder frei ist. Bisher gab es das Stück sofort auf, und das nächste Stück fragte gleich wieder. In der Brunnen-Karte steht der Zähler «Stück 3 von 19» auch über einer schon vorhandenen Liste (`data-rp-step`).

**Befund (Live-Test 29.12.2026 mit Noahs Daten, Live-Version 0.1973):**
- Der Zähler läuft auf La Gloria von «Stück 1 von 19» bis «19 von 19».
- Bei «gesperrt» hört die Suche nach 3 Fragen auf und nennt die Wartezeit.
- Die Dienste antworteten vom Testrechner aus mit «too busy, wait 10 seconds» und «blocked … kept sending requests during a block». Kurze Wartezeiten wurden bisher nicht eingehalten.
- Hatte eine Tour schon eine Liste, lief die neue Suche nur mit einem drehenden Pfeil, ohne Zähler.

**Was fällt weg:** nichts.

**Selbst entschieden:** Das sind Reparaturen innerhalb von Noahs Auftrag «nochmals testen». Der Zähler steht in einer ruhigen Zeile über der Liste, nur während der Suche. Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter.

**Prüfschritte:** siehe `src/lib/news/brunnen-kurz-warten.js`.
