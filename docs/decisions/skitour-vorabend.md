# Der Abend vor einer Skitour, und Heute nennt die Tour einmal

19.12.2026 · Auftrag: Fund B12 des Skitour-Klicktests; Noah wählte auf der Karte «Texte ja, Für morgen entfällt».

- Der Vorabend-Hinweis einer Skitour beginnt mit LVS und Lawinenbulletin und nennt die Stirnlampe (`eveningHints` mit `ski`, `src/lib/unterwegs/morgen.js`).
- «Für morgen» sagt die Tour nicht, wenn «Meine Tour» sie nennt (`alreadyShown`, `src/lib/tag/tour-morgen.js`); das ändert den Wunsch vom 08.12.2026 («Für morgen» zählt Touren) nur dort, wo «Meine Tour» dasselbe schon sagt. Die Karte zeigt weiter Wochenplan und Wetter, wenn keine Tour dran ist.
- Es werden keine Daten geändert.
