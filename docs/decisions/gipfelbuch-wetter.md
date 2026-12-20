# Gipfelbuch: Wetter jedes Besuchs

**19.12.2026, Noah «1b 2a 3a 4a 5a»** (Thread «Gipfelbuch zum Sammelalbum ausbauen»), Frage 3: «Wetter beim Eintragen einmal von Open-Meteo holen und beim Besuch speichern, alte Besuche einmal nachholen» → **a**. Das ist eine Datenänderung; Noahs «3a» ist das geschriebene Ok, getestet mit einer Kopie seines Backups vom 18.12.2026 (nicht im Repo).

## Entschieden
- Das Gipfelbuch holt das Wetter jedes Besuchs selbst, einmal, sobald der Besuch im Buch ist und das Gerät online ist: Himmel (WMO-Wettercode), tiefste und höchste Temperatur, Regen und stärkster Wind des Tages am Ort. Quelle Open-Meteo (gratis, ohne Schlüssel): die letzten 60 Tage aus der Vorhersage, ältere aus dem Archiv.
- Alte Besuche bekommen es genauso, höchstens 12 auf einmal, wann immer das Buch offen ist. Orte ohne Koordinaten werden nie gefragt.
- Das Wetter liegt in einem **eigenen Eintrag** `gipfelbuch-wetter` neben dem Buch (wie die Fotos), nicht im Buch selbst. Grund: Die App schreibt es ohne dein Zutun; ein Eintrag, den zwei Geräte ändern, wird beim Abgleich ganz vom neueren übernommen. Im Buch könnte so ein Besuch, den du gerade am Handy eingetragen hast, vom Computer überschrieben werden, der eben das Wetter nachgetragen hat. Im eigenen Eintrag ist das Schlimmste, dass ein Wetter noch einmal geholt wird.
- Das ältere Wetter im Buch (Knopf «Wetter» auf der Seite eines Orts, nur Temperaturen und Regen) bleibt gültig und wird einmal um Himmel und Wind ergänzt; seine Temperaturen bleiben, wenn die Antwort keine hat.
- Browser-Tests starten ohne das automatische Wetter (wie Willkommen und «Verbessern»), damit ein vorbereitetes Buch sich nicht unter dem Test ändert; ein Test schaltet es mit `window.__gbWxAuto = true` ein.

## Verworfen
- Wetter direkt im Buch (`visit.wx`) speichern: siehe Grund oben (Abgleich zweier Geräte).
- Wetter nur auf Tipp (bisher): Noah wollte es automatisch («3a»).
