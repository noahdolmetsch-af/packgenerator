# App-Start: Platz schaffen statt Grenze erhöhen

19.12.2026 · Grössen-Wächter meldete 4,98 von 5,0 MB (99 %) auf `main`; Koordinator an Thread «App kleiner und schlanker machen»: «Teile aus dem Start auslagern (später laden). Funktion und Tests bleiben unverändert, die Grenze wird nicht gelockert.»

- **Entscheid:** Selten geöffnete Fenster laden erst beim Öffnen (`{#await import('…')}` dort, wo sie schon hinter einer Bedingung standen), die Hilfe-Antworten der Suche beim ersten Öffnen der Suche. `MAX_START_JS_BYTES` bleibt 5,0 MB.
- Ergebnis im Bau: 4,97 → 4,68 MB (start-lib 2,68 → 2,58 MB, start-ui 1,19 → 1,02 MB, de-core 0,88 → 0,86 MB).
- Nicht ausgelagert, weil der erste Bildschirm sie braucht oder sie sofort bereit sein müssen: der Funktionskatalog (`features.js`, von Suche, Favoriten und Kacheln gebraucht), die Neuigkeiten-Liste (`news/neu.gen.js`, Banner nach einem Update), das Fenster «Neu» selbst und die Stoppuhr (`TimerSheet`, läuft auch zugeklappt weiter).
- Nächster Hebel, falls der Start wieder an 90 % stösst: die Suchergebnis-Liste (`nav/Search.svelte`) vom Suchfeld trennen und den Funktionskatalog für die Kacheln verkleinern.
