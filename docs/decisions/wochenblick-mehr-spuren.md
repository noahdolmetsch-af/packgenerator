# Wochenblick: mehr Spuren, Farben pro Sportart, sanfte Bewegung

13.12.2026 · Noah «1a 2a 3a 4a 5a» («gerne mit Skizzen», 13.12.2026 07:36), Paket 2 «mehr Spuren, Farben, Bewegung», in zwei Pakete geteilt (Noah «einverstanden, in 2 paketen» 13.12.2026 12:29); Thread «App aus einem Guss umsetzen»

- **Paket 2a (dieser PR):** In «Die Woche in Spuren» kommen ab dem Detailgrad «Mehr» weitere Spuren zum Zuschalten dazu: HFV, Schritte, Aktivzonen-Minuten, Zeit in Pulszonen. Knöpfe wählen die Spuren (gemerkt auf dem Gerät, `pg.weekTracks`), «Vorwoche anzeigen» legt eine gestrichelte Linie darüber.
- **Üblich-Band:** hinter Bewegen und Schlaf. Bewegen: die mittlere Hälfte (Viertel bis Dreiviertel) der Minuten desselben Wochentags in den bis zu 26 Wochen davor (dieselben Wochen wie «Üblich» überall, Pausen und leere Wochen ausgelassen, ein freier Tag zählt 0), ab 8 Wochen. Schlaf: die mittlere Hälfte der Nächte des letzten halben Jahres, ab 14 Nächten. Ein Wochentag, an dem es meist frei ist, bekommt kein Band.
- **Farben:** Bewegen steht pro Tag gestapelt in der Farbe jeder Sportart, dieselbe wie auf der Seite der Sportart und im Mosaik (`colorOf`, `sportsCfg`). Eine Zeile mit den Sportarten der Woche erklärt die Farben, wenn es mehr als eine gibt. Aufzeichnungen ohne eigene Aktivität (zum Beispiel eine Wanderung aus Strava) sind grau.
- **Sanfte Bewegung:** Die Balken wachsen beim Öffnen leicht ein (420 ms, Spalte für Spalte). «Bewegung: Aus» (Ich › Darstellung) und «Bewegung reduzieren» am Gerät halten sie still.
- **Ruhig bleibt ruhig:** Auf «Ruhig» sind es unverändert die vier Spuren, ohne Knöpfe, Band und Vorwoche; nur Bewegen ist jetzt nach Sportart gefärbt.
- **Paket 2b (folgt):** Wochen-Wechsel mit 12-Wochen-Streifen und die drei Ringe mit Serie.
