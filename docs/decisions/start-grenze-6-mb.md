# Start-Grenze der App von 5,1 auf 6,0 MB

02.01.2027 · Quelle: Noah. Frage «Grösse der App» (a: Texte nachladen, b: Grenze auf 5,3 MB anheben): Noah «b»; danach: «grenze gleich auf 6MB anheben damit wir nicht bald schon wieder das gleiche problem haben. PR mit vorrang behandeln» (über den Koordinator).

- **Entscheid:** `MAX_START_JS_BYTES` in `scripts/size-guard.mjs` ist jetzt 6_000_000 (vorher 5_100_000 seit 19.12.2026). Die Warnung ab 90 % gilt damit ab 5,4 MB.
- **Warum:** main lag auf CI bei 5,09 MB (100 % der alten Grenze); jeder PR, der mehr als etwa 10 kB brachte, wurde von der Grössenwache gestoppt.
- **Was bleibt:** Die Arbeit «App kleiner und schlanker machen» (Texte und Werkzeuge hinter `import()`) geht weiter; die Grenze ist Luft, kein Freibrief.
