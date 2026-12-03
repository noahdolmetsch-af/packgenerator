# PR-Auswahl: Bilder von «Was ist neu» sind sicher (02.12.2026)

- Anlass: Wie-geht's-Thread über den Koordinator und den Bündler: seit der Bild-Pflicht (PR 1989) ist jeder Neuigkeiten-PR «Schwer» (ca. 170 Runner-Minuten).
- Entscheid (Thread «Wackel-Tests», Vorschlag; Freigabe über Koordinator): Bilddateien unter `public/news/` gelten in `scripts/ci-scope.mjs` als sicher (SAFE), der Rest von `public/` bleibt «Schwer».
- Kein Prüfverlust: Bilder werden von den Unit-Tests und «Ausprobieren» geprüft, die Phone-Specs kennen sie nicht.
