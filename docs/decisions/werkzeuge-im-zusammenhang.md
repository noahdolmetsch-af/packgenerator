# Werkzeuge im Zusammenhang: «Werkzeuge hier»

13.12.2026 · Quelle: Noah «2b» 13.12.2026 14:41 und 17:52, Vorschlag 8 des kompletten Navigationstests. Thread «Ich-Menü und Werkzeuge vereinfachen».

## Was gilt

- Der Werkzeugkasten hat **eine Heimat**: Touren › Werkzeugkasten (`#/me/tools`, die Adressen bleiben). Dazu kommt ein zweiter Weg hinein: eine Zeile «Werkzeuge hier» am Ende der Seite, auf der man das Werkzeug braucht.
- Die Zeile ist die bestehende Zeile «Passt hier» (`PasstHier.svelte`, `src/lib/passthier.js`); Orte, deren Zeile nur Werkzeuge hat, heissen «Werkzeuge hier» (`TOOL_PLACES`).
- Auf der Tour-Seite (`tourtools`): Tour-Kosten immer, Zeitzonen, Sätze im Ausland und Währungen nur bei einer Tour im Ausland (`toolsOfTrip`, Land ≠ CH). Bei Setup (`rig`): Übersetzung, Wasserwaage und neu Sitzposition. Bei Material (`materialtools`, am Seitenende): Kisten-Etiketten, Strichcode, Packliste per Foto.
- Die Richtung Werkzeug → Seite («Weiter zu» auf der Werkzeugseite) liefert der Navigationstest-Thread in `src/lib/nav/weiter.js`; dieser PR fasst diese Datei nicht an.

## Selbst entschieden

- Keine neue Karte über dem Inhalt: die Zeile steht am Seitenende (Inhalt zuerst).
- Ein Reisetipp «im Ausland» hängt am Land der Tour, das die App schon kennt (`country`); `suggestTools` im Werkzeugkasten nutzt dieselbe Regel.
