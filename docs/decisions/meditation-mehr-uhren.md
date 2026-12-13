# Mehr Uhren, Zeit ausblenden, Beenden mit Rückfrage

13.12.2026 · Auftrag: Noah (Thread «Meditation mit YouTube-Playlist ausbauen»), Antwort «1a 2a 3a zeiten können immer eingeblendet und ausgeblendet werden, auch in laufenden meditationen 4a 5a».

- **1a** «Beenden» vor der Zeit fragt einmal («Erst 5:45 von 20 Min. Beenden speichert, was gelaufen ist.», «Weitermachen» / «Jetzt beenden»). «Ohne Ende» und eine fertige Sitzung fragen nicht.
- **2a** Der Abschluss sagt bei vorzeitigem Ende «6 von 20 Minuten.» und in der Zeile darunter die genaue Zeit («5:45 Min gelaufen»). Neu im Sitzungs-Datensatz: `sec` (gelaufene Sekunden); ältere Sitzungen ohne `sec` sagen wie bisher nur ganze Minuten.
- **3a** Ein Schalter «Zeit ausblenden» / «Zeit zeigen» unter jeder Uhr, jederzeit, auch in der laufenden Sitzung. Er verbirgt die Zeit, «nächster Klang» (ersetzt die Regel «Zeit weg, Klang bleibt» des Tests hobby-meditation), die Zeit der kleinen Uhr (sie sagt «läuft gerade») und die Zeit im Tab-Titel. Gemerkt wird er mit der Uhr (`flow.medClock`, `hideTime`) und in der Vorlage (der Schalter steht dort bei jeder Uhr, nicht mehr nur bei der Sanduhr).
- **4a** «Mehr Uhren» neben «Ring · Sanduhr · Mond · Zahl»: drei weitere Sanduhren (schlank, rund, aus Holz), Schnecke, Kerze, Badewanne mit Ente, Pflanze und Atem (Kreis: 4 s ein, 6 s aus), mit Vorschaubild.
- **5a** Der Sand der Sanduhr folgt dem Rauminhalt des Glases (`src/lib/medglass.js`): oben senkt sich ein Trichter, unten wächst ein Kegel unter dem Strahl, die Sandmenge bleibt gleich.
- Geändertes Test-Verhalten (mit Noahs Antwort): `hobby-meditation.spec.js` erwartet bei ausgeblendeter Zeit auch kein «nächster Klang» mehr; die Tests, die vor der Zeit beenden, bestätigen die Rückfrage.
