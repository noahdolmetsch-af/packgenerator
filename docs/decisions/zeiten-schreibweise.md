# Zeiten überall gleich geschrieben, Tourenzahlen nennen ihren Zeitraum

07.12.2026 · Auftrag: Noah «1a 2a» (07.12.2026 22:35), Gesamtklicktest B2 und C6.

- **Zeiten (2a):** «7 h 05», «2 h», unter einer Stunde «34 min». Überall, wo die App eine Dauer aus Aktivitäten, Schlaf oder Plan zeigt. Eine Stelle: `src/lib/dauer.js`. Neue Dauern werden dort geschrieben, nicht mit eigener «h:mm»-Rechnung.
- **Verworfen:** Dezimalstunden («7,6 h»), weil sie der Schreibweise «7 h 05» widersprechen; «h:mm» mit «Std.» als Einheit.
- **Tourenzahlen (1a):** Jede Seite behält ihren Zeitraum (Touren, Rückblick 12 Monate, Tourenbuch alle Jahre) und nennt ihn. Verworfen (1b): alle zählen dasselbe Fenster.
- **Noch nicht umgestellt:** Wetter, Reisen/Etappen, Einstellungen, Fliesstext mit Zielstunden, Pack-Strom, Pace. Nächste Runde nur auf Noahs Wort.
