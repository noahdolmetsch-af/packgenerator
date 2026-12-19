# Gipfelbuch als Sammelalbum

19.12.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (21:20 Zürich) auf den Vorschlag mit Skizzen im Thread «Gipfelbuch zum Sammelalbum ausbauen» (Idee 1 aus dem Brainstorming «bestehende Nebenfunktionen ausbauen»).

- **1b:** Das Album ist die erste Ansicht des Gipfelbuchs (Album · Liste · Karte · Sammlungen). Jeder Ort ist eine Karte im Jahr seines ersten Besuchs: Foto (deins, sonst das von Strava, sonst ein gezeichneter Berg in den Farben des Tages), Temperatur, «4×», Name, Höhe, Tag. Das Gerät merkt sich die zuletzt gewählte Ansicht; `?view=list` öffnet die Liste. Verworfen (1a): Album nur als zweite Ansicht.
- **2a:** Eine Sammlung ist eine Albumseite: was du hast, farbig; die übrigen Orte grau mit Name, Höhe und «Ich war da». Oben nur «n von m», kein Balken und kein Ziel (wie `docs/decisions/gipfel-sammlungen.md`; der kleine Balken der alten Liste fällt weg). Verworfen (2b): Sammlungen bleiben eine Liste.
- **3a:** Das Wetter des Tages holt die App beim Eintragen einmal gratis bei Open-Meteo und merkt es sich beim Besuch, für alte Besuche einmal nachgeholt. Das ist eine Datenänderung: eigener PR, vorher Test mit der Kopie eines frischen Backups. Verworfen (3b): Wetter nur auf Tipp.
- **4a:** Die Gipfel-Karte bekommt einen Zeitraffer (▶ füllt sie Jahr für Jahr). Eigener PR. Verworfen (4b): Kantone färben.
- **5a:** Höchstens zwei Stempel pro Karte aus den eigenen Daten: die Sterne des Buchs, «Über dem Nebel» (ein Tag aus dem Regal «Nebelmeer»), «Bei Sonnenaufgang» (eine Fahrt war unterwegs, als die Sonne am Ort aufging), «Im Winter» (Dezember bis Februar); die seltenen zuerst. Verworfen (5b): nur die Sterne.
- Reihenfolge: PR 1 Album, Albumseite und Stempel; PR 2 Wetter (Daten); PR 3 Zeitraffer.
