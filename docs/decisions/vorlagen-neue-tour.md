# Packvorlagen einfach auffindbar: «Neue Tour» (Schritt 2)

18.12.2026 · Noah «2a» (Thread «Packvorlagen einfach auffindbar machen»).

- **Vorlagen oben:** Die eigenen Vorlagen stehen als Reihe «Deine Vorlagen» unter der Sportart (`tplRow` in `src/lib/pack/TripDialog.svelte`), Standard zuerst, höchstens acht; der zugeklappte Bereich «Vorlage wählen» behält Beispiele, letzte Tour mit dem Velo und Historie.
- **Die passende:** `bestTemplate` (`src/lib/templates.js`): nur Vorlagen gleicher Länge (Tage gleich, oder beide ab 3), dann Nacht (+2), Velo (+2), Gebrauch (bis 3 × 0,5), bei Gleichstand die zuletzt gebrauchte. Der Vorschlag steht als «Passt zu dieser Tour» mit «Nehmen».
- **Nicht vorgewählt (Abweichung von «passendste vorgewählt», selbst entschieden):** Eine Vorwahl tauscht die Packliste still; die Tests und Noahs Start gehen von Standard aus. Ein Tipp reicht. Noah kann «vorgewählt» mit einem Wort verlangen.
