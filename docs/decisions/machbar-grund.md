# «Heute nicht machbar» nennt den Grund

17.12.2026 · Noah: «Alle touren sind heute nicht machbar. Fehler?!» (Thread «Prüfen, warum keine Tour heute machbar ist»)

- Befund: «Heute nicht machbar» auf einer Tourkarte hat nur zwei Gründe (`doableToday`, `src/lib/vorschlaege/passt.js`): die Tagesantwort aus «Form und Erholung» lautet «Ruhetag» (dann gilt jede Tour als nicht machbar) oder das freie Fenster heute ist kürzer als Anreise plus Fahrt. Die Karte sagte den Grund nicht.
- Entscheid (selbst, Kleinigkeit): die Karte nennt den Grund im selben Satz («Heute nicht machbar: deine Form sagt Ruhetag» oder «… nur 2 h frei, der Tag braucht 4 h 40»). Die Regel selbst bleibt gleich; nur der Text ist klarer (`notDoableWhy`). Für morgen und das Wochenende bleibt der kurze Text, dort gibt es keine Form-Antwort.
