# Warnung, wenn das Handy fast voll ist

19.12.2026 · Noah «2a» (Antwort auf die Frage nach einer Speicher-Warnung, Thread «App kleiner und schlanker machen»)

- Anlass: Die Handy-App war am 18. und 19.12.2026 leer, das Handy war zu 97 % voll (Samsung-Gerätewartung). Der bisherige Hinweis «Platz wird knapp» rechnete nur den Anteil der Browser-Quote (ab 80 %) und zeigte ihn nur unter Ich › «Wartet auf dich».
- **Entscheid:** Die App rechnet den Platz, der dem Browser auf dem Gerät noch bleibt (`quota − usage` aus `navigator.storage.estimate()`). Unter 1,5 GB (`LOW_FREE_BYTES` in `src/lib/home/zustand.js`) und bei vorhandenen Daten erscheint die Zeile «Handy fast voll: Backup jetzt sichern» (Schlüssel `z:low`): eine ruhige Zeile auf Heute (wie «Noch keine Sicherung ausserhalb der App») und unter Ich › «Wartet auf dich», mit dem Knopf zu Daten und Backup. Sie ersetzt dann die Prozent-Zeile.
- **Nicht möglich:** Ein «Deine Daten fehlen»-Fenster, wenn auch die Merker im Browser weg sind. Wenn der Browser alle Website-Daten löscht, ist auch `localStorage` leer; es gibt dann nichts mehr, woran die App das Gerät wiedererkennt. Darum die Warnung vorher und das Backup ausserhalb der App.
- **Ungeprüft:** Ob Chrome auf Noahs Samsung bei fast vollem Gerät wirklich eine kleine Quote meldet. Darum nennt «Speicher auf diesem Gerät» › «Speicher messen» jetzt auch «Platz, den der Browser erlaubt» und «frei»; die Zahlen von Noahs Handy zeigen, ob die Schwelle passt.
