# Haupt-Zweig rot: «Ausprobieren» für die Zeilen der letzten Aktivität

Auftrag: Reparatur mit Vorrang (Bündler 07.12.: `tests/e2e/ausprobieren.spec.js` «every line of What is new goes to its exact place, part 3» rot, auch im zweiten Versuch). Der Test wird nicht gelockert.

## Was ist neu
- `src/lib/news/letzte-aktivitaet.js`: Die beiden Zeilen von «Letzte Aktivität zuoberst auf Heute» («Heute zeigt deine letzte Aktivität ganz oben …» und «Alle Aktivitäten listet alles auf …») bekommen zusätzlich zur Stelle auf der Seite eine Zeile «Wo» mit deutschem Text («Steht auf Heute unter dem Gruss, sobald du eine abgeschlossene Aktivität hast.» und «Steht in Training › Aktivitäten, …»). Die Karte und die Liste zeigen sich nur mit einer abgeschlossenen Aktivität; der Beispiel-Datensatz des Tests hat keine, darum leuchtete die Stelle nie («nothing lit on /»). Mit der Zeile «Wo» nennt das Ausprobieren die Bedingung, wenn die Stelle fehlt, und leuchtet sie weiter, wo sie da ist. Wie bei den anderen Zeilen, die nur unter einer Bedingung da sind (PR 2070).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nichts Sichtbares geändert ausser dem Text der beiden «Neu»-Zeilen (eine Zeile «Wo» mehr beim Ausprobieren). Selbstcheck: erklärt sich selbst, nichts überladen, nichts schlechter.
- Kein Zeitlimit, keine Prüfung gelockert, keine Ausnahmeliste.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
«Was ist neu» öffnen, bei «Deine letzte Aktivität ganz oben auf Heute» eine der beiden Zeilen antippen: ohne Aktivität steht unten «Steht auf Heute unter dem Gruss, sobald du eine abgeschlossene Aktivität hast.», mit einer Aktivität leuchtet die Karte.
