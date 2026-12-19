# Rennplanung nach dem Klicktest: Antworten und Umsetzung

Noah «1-5a», 18.12.2026 20:29, Thread «Rennplanung online als Nutzer durchklicken». Funde und Vorschläge: Claude Doc «Rennplanung: Klicktest, Funde und Lösungsvorschläge».

## Entscheide
1. **Standard-Reiter:** Ein Rennen öffnet auf dem ersten Reiter (`raceRoute` in `src/lib/race/parts.js`, vorher «Plan»). Die Rundgänge, die ein Kästchen von «Zeitplan» zeigen, zeigen jetzt auf `…/plan`.
2. **Namen:** Reiter «Planung» heisst «Bereit?», Reiter «Plan» heisst «Zeitplan» (`docs/namen.md`, Zeile 106; nur das deutsche Wort, die Schlüssel bleiben).
3. **Fenster eines Punktes:** Hauptknopf «Erledigt» (hakt ab, mit Rückgängig); «Haken zurücknehmen» bei einem selbst gesetzten Haken; ein Punkt, den das Rennen selbst abhakt, hat «Schliessen». Das ✕ oben schliesst immer.
4. **«Dorthin gehen»** im Rennen-Check öffnet das Blatt (`?sheet=setup|liste|nacht`) oder die Karte «Velo-Countdown» (`?to=countdown`) und lässt sie einmal aufleuchten.
5. **Paket:** Funde 1 (Reiter sichtbar), 3 (Namen), 4, 5, 6 und 10 in einem PR im Ort «Touren und Velos»; die Funde 7 (Muster-Kasten über dem Inhalt), 8 (Laptop: Spalten) und 9 (leere Rennen-Seite) folgen als zweiter Schritt.

## Selbst entschieden
- «Von anderem Rennen übernehmen» bleibt tippbar (der Wächter öffnet das Fenster), ist aber grau, solange kein anderes Rennen eine Planung hat.
- «Anmeldung» nennt den Tag aus dem Papierkram (`pp-signup`), schreibt aber nicht «Frist»: es ist der Vorschlag der App (90 Tage vorher), nicht das Datum des Veranstalters.
- «Rennliste» ist im Fenster mit «(Rennatlas)» erklärt; ein «Nach oben» auf den langen Reitern (Fund 10) ist nicht gebaut.
