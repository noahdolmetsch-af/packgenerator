# PR-Auswahl: Vorher/Nachher-Bilder von «Was ist neu» machen einen PR nicht mehr «Schwer»

PR #2014 · 02.12.2026 · Auftrag: Hinweis des Wie-geht's-Threads über den Koordinator und den Bündler (jeder Neuigkeiten-PR mit Bildern lief als «Schwer»)

## Was ist neu
- Nichts Sichtbares geändert, nur `scripts/ci-scope.mjs` und `tests/ci-scope.test.js`.
- Ursache: `^public/` steht pauschal unter «Schwer» (Service-Worker, Symbole, Schriften). Seit die Bild-Pflicht (PR 1989) Vorher/Nachher-Bilder nach `public/news/<name>/` legt, lief jeder Neuigkeiten-PR in allen fünf Teilen (ca. 170 Runner-Minuten) und brauchte das Label «voll».
- Behebung: Bilddateien (`webp`, `png`, `jpg`, `jpeg`, `avif`) unter `public/news/` gelten wie die Neuigkeiten-Datei als sicher. Alles andere in `public/` (Service-Worker, Symbole, Schriften, Skripte unter `public/news/`) bleibt «Schwer».
- Warum das nichts abdeckt, was vorher geprüft wurde: Ein solches Bild zeigt sich nur in «Was ist neu», es führt keinen Code aus. Seine Prüfung machen die Unit-Tests (news-bild, news-bild-pflicht, newsbild, whatsnew; laufen bei jedem PR im Bau) und «Ausprobieren».
- Test: neue Fälle in `tests/ci-scope.test.js` (Bilder allein: keine Phone-Tests; Skript oder Service-Worker daneben: alles).

## Was fällt weg oder rutscht tiefer
- Ein reiner Neuigkeiten-PR mit Bildern läuft nicht mehr als «Schwer» in allen fünf Teilen und braucht kein «voll» mehr.

## Selbst entschieden
- Nur Bilddateien aufgenommen, nicht das ganze Verzeichnis `public/news/`.
- Dieser PR selbst liegt in `scripts/` und ist damit «Schwer» (Label «voll» vor dem Merge).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
