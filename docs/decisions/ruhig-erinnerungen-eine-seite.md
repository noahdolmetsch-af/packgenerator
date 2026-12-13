# «Ruhig und persönlich» eine Seite, «Erinnerungen» an einem Ort

13.12.2026, Noah «1a 2b 3a 4a 5a» 14:41 auf den kompletten Navigationstest; die Vorschläge 5 und 6 gehören diesem Thread («4-6 in einem thread», Noah 13.12.2026 17:52).

1. **Ruhig und persönlich (Vorschlag 5, 2b):** Die zehn Unterseiten sind zehn Klappzeilen auf der einen Seite `#/me/ruhig` (`src/lib/ruhig/Hub.svelte`, Klappzeile `KlappZeile`). Eine Zeile öffnet ihren Teil an Ort und Stelle; der Inhalt lädt erst beim Öffnen. «Weniger App für den Moment» steht offen, damit die einfachen Schalter (Arbeitsraum, Ruhige Ansicht, Erinnerungs-Budget, Nicht für mich) gleich zu sehen sind.
2. **Alte Adressen bleiben (4a):** `#/me/ruhig/<teil>?open=<abschnitt>` öffnet dieselbe Seite mit der Zeile des Teils offen (und scrollt hin); der Abschnitt öffnet sich wie bisher. Alle Verweise in der App und in «Was ist neu» gelten unverändert.
3. **Erinnerungen (Vorschlag 6, 2b):** Die vier Seiten «Erinnerungen», «Erinnerungen aufs Handy», «Hinweise und News» und «Termine» tragen eine gemeinsame Reiterzeile **In der App · Aufs Handy · Hinweise · Termine** (`src/lib/ich/ErinnerungenReiter.svelte`). Jede Seite behält Adresse und Inhalt; es wird nichts zusammengeführt, nur verbunden, deshalb **keine Daten betroffen** (3a: erst prüfen, ob nur Anzeige; es ist nur Anzeige).
4. **Angepasst nach dem Merge von Vorschlag 1:** die Zeilen in `src/lib/nav/weiter.js` für diese Seiten (Ruhig: eine gemeinsame Zeile; Erinnerungen: der Reiter ersetzt die gegenseitigen Links), damit der Sackgassen-Wächter grün bleibt.
5. **Zeilen und Reiter sind Links** (nicht Knöpfe): die Tipp-Zählung (`tests/e2e/tippzahl.spec.js`) und die Zurück-Taste sehen nur Links. Ruhig: die Adresse bestimmt die offene Zeile; Erinnerungen: `ReiterLinks.svelte`.
