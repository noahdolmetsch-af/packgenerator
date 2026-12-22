# Projekt-Beschrieb: Pack Generator in einer Seite

**Leitsatz** (Noah 08.12.2026 21:06, «1a 2a und alle 1-4»; `docs/decisions/leitsatz.md`):

> «Schluss mit vergessenen Regenjacken und leeren Akkus. Der Packgenerator weiss, wohin du fährst, was du brauchst und wann deine Kette Öl will. Und mit jeder Fahrt, jeder Nacht und jeder Antwort lernt er dich besser kennen, bis er merkt, was dir guttut, noch bevor du es selbst merkst. Und alles bleibt bei dir.»


Für jeden, der das Projekt neu kennenlernt (Noah, eine neue Claude-Sitzung, ein Mensch von aussen). Gedacht zum Lesen in fünf Minuten. Wer es genauer braucht, folgt den Links in «Wo steht was». Hier stehen **keine Versionsnummern, keine Zahlen zum Stand und keine privaten Daten**; den Stand zeigt [Stand und Plan](stand-und-plan.md).

## 1. Was ist das?

Eine persönliche App für Noah, die ihn im Alltag unterstützt: Touren planen, packen, fahren, auswerten und das Velo pflegen, dazu Training, Gewohnheiten, Wochenplan, Wetter, Tagebuch und vieles mehr. Sie läuft im Browser (PWA, auch offline), am Computer und auf dem Handy. Die Daten liegen auf dem Gerät. Die Seite ist live auf GitHub Pages: <https://noahdolmetsch-af.github.io/packgenerator/>. Das Repository ist **öffentlich**, deshalb gehören keine persönlichen Daten hinein.

## 2. Wozu? Die zwei Ziele und der Leitfaden

- **Klarheit:** man sieht sofort, wo man ist und was man hier tun kann. Eine Hauptsache pro Bildschirm, sinnvolle Absprünge, nie stecken bleiben.
- **Auffindbarkeit:** Wichtiges liegt oben und ist mit wenigen Tipps erreichbar; die Suche findet Verstecktes.
- **Leitfaden** (Noahs Vision, [Leitfaden](leitfaden.md)): eine App, die im Alltag unterstützt; aus Touren lernen; Fitness- und Gesundheitsdaten verbinden; Packen fokussiert auf Bikepacking; Vorschläge aus dem, was die App über Noah weiss.
- **So soll sie sich anfühlen:** Inhalt zuerst, Hilfe nie davor. Alles ist ein Vorschlag, nie Pflicht, immer änderbar. Alles selbst hinzufügen, umbenennen, löschen, mit «Rückgängig». Nichts fällt ersatzlos weg. Ein Wort pro Sache ([Namensliste](namen.md)). Selbsterklärend, nie überladen, nie schlechter als vorher (Prüfregel, [Regeln](regeln.md) Block 1).

## 3. Wie ist sie gebaut?

Svelte 5 und Vite, Daten in IndexedDB (Dexie), offline als PWA. Ein kleiner Server («packgen» auf Vercel, Ordner `api/`) wird nur für Verbindungen gebraucht (Strava, Fitbit, Google, Push, Abgleich). Kosten: null, alles gratis. Seiten laden erst bei Bedarf; die Texte der App sind Englisch im Code und gehen durch `t()`, die deutschen Texte stehen in eigenen Dateien. Mehr: [Aufbau](aufbau.md), [Technik-Handbuch](technik-handbuch.md), [Architektur](architecture.md).

## 4. Wie arbeiten wir?

- **Noah** setzt Ziele und gibt Antworten (oft als kurze Codes wie «1a 2b»). Er ist kein Entwickler; alles wird in einfachem Deutsch erklärt.
- **Koordinator** (Claude im Projekt-Chat) spricht mit Noah, hält das Gedächtnis aktuell und gibt Aufträge an Threads.
- **Threads** (je ein Claude pro Ort oder Thema, zum Beispiel Heute, Auswerten, Touren, Training, Velos) bauen und testen. Neue Themen werden zuerst lokal gebaut; erst wenn sie fertig sind, wird daraus ein PR. Vor jedem PR mit Sichtbarem bekommt Noah Bilder; nur «Ändern» von Noah stoppt ihn.
- **Bündler** führt PRs nacheinander zusammen, wenn alle Prüfungen grün sind; nie zwei Merges gleichzeitig.
- **Wächter-Tests** und ein **Nachtlauf** (alle Tests jede Nacht, Meldung am Morgen) halten die App stabil; Tests werden nie gelockert. Ist der Nachtlauf zwei Nächte nacheinander rot, kommen keine neuen Funktionen online, bis er wieder grün ist; Reparaturen gehen immer.
- Nach jedem Merge: Live-Test und eine Meldung «Online» mit Testanleitung.
- Alle Regeln mit Datum und Quelle: [Regeln](regeln.md) (zehn Regeln) und [Ablauf und Technik](ablauf-technik.md), die Regeln für den Code: [CLAUDE.md](../CLAUDE.md).

## 5. Datenschutz (immer)

Keine Excel-Listen, Backups, Belege, Fotos, GPX-Dateien, Bankdaten oder Kalender-Schlüssel im Repo, im Chat oder im Gedächtnis. Private Dateien liegen nur im privaten Projektordner. Tests und Bilder verwenden erfundene Daten. Gesundheitsdaten sind nur Beobachtung.

## 6. Wo steht was

| Frage | Datei |
|---|---|
| Was kann die App, wo ist es, wie hängt es zusammen? | [App-Stand](app-stand.md) |
| Was ist offen, was geplant, was wartet auf Noah? | [Stand und Plan](stand-und-plan.md) |
| Wie arbeiten wir, was ist wann erlaubt? | [Regeln](regeln.md), älteres im [Regeln-Archiv](regeln-archiv.md) |
| Warum ist etwas so? Was wurde verworfen? | [Entscheide pro PR](decisions/README.md), [Verlauf und Entscheide](verlauf-und-entscheide.md) |
| Was änderte ein Update genau? | [Releases](releases/README.md) |
| Wie ist das Projekt gewachsen, Woche für Woche? | [Geschichte](geschichte.md), [Wochenbriefe](wochenbriefe.md) |
| Was ist geplant und warum? | [Vorhaben](vorhaben.md), [Leitfaden](leitfaden.md) |
| Wie heisst welche Sache? | [Namensliste](namen.md) |
| Welche Tests gibt es? | [Tests](tests.md), [Wackelliste](wackelliste.md) |
| Alle Dokumente auf einen Blick | [Dokumentation](README.md) |

Nicht im Repo (privat): das **Projekt-Gedächtnis** (aktueller Stand, Besitzer pro Ort, letzte Entscheide), der **Projektordner** mit Bildern, Entwürfen und Backups, und der **gekürzte Chatverlauf** (eine Seite pro Woche, ein Monatsbuch pro Monat).

## 7. Wie bleibt dieser Beschrieb aktuell?

Noah, 06.12.2026 «1a 2b 3a 4a 5a»: Der **Sonntagsbrief** führt jede Woche nach: (1) [Stand und Plan](stand-und-plan.md), (2) die Wochenseite des gekürzten Chatverlaufs im privaten Projektordner, (3) eine Kopie des Gedächtnisses im Projektordner, (4) prüft diese Seite («stimmt das noch?»). Seit dem 13.12. kommt im Brief ausserdem «Deine Woche in Worten» aus Noahs Backup dazu (nur im privaten Artifact, nie hier). Am Monatsende kommt ein kurzes Monatsbuch dazu. Der Abend-Rundgang vergleicht weiterhin Projekt-Anweisung, Gedächtnis und Repo ([Regeln](regeln.md) Block 9).
