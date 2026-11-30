# Testkopie unter `?test`

Noah 29.11.2026, Thread «Testkopie der App zum Ausprobieren». Release: `docs/releases/testkopie.md`.

**Frage:** «mein wunsch ist es, eine kopie der umgebung für reine testzwecke zu haben. damit ich damit rumspielen kann.» Es gab schon «Ausprobieren» (Spielwiese): geführter Test im selben Speicher, die echten Daten liegen währenddessen daneben und kommen beim Beenden zurück.

**Antwort Noah: «a»** auf «Eine Adresse …/packgenerator/?test mit eigener, getrennter Datenbank und Beispieldaten. Server, Strava und Fitbit sind dort aus, und mit «Zurücksetzen» fängst du neu an. Das ist gratis und immer aktuell.»

**Verworfen (mit Grund):**
- **Zweite Adresse auf GitHub Pages (`…/test/`):** beide Adressen teilen sich denselben Browser-Speicher, man bräuchte die getrennte Datenbank trotzdem; dazu jedes Mal eine neue Kopie bauen.
- **Staging-Zweig mit Vercel-Vorschau:** die Vorschauen sind oft rot und zeigen auf denselben Server wie die echte App; höchstes Risiko für die echten Daten.

**Regeln, die daraus folgen:**
- Ein neuer Ort, der Browser-Speicher oder eine eigene Datenbank anlegt, nimmt in der Testkopie den Namen aus `src/lib/testmodus.js` (`TEST_DB`, `TEST_SNAP_DB`, Vorsilbe `test:`).
- Nichts in der Testkopie erreicht den Server (`api/`); die Sperre sitzt zentral in `src/lib/testboot.js`, nicht in den einzelnen Seiten.
- Dateien aus der Testkopie (`testkopie: true`) gehen nicht in die echte App.
