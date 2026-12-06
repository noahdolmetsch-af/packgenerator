# Links, die die App ausgesucht hat

PR (Nummer folgt) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Interessante Links für die App sammeln»)

## Was ist neu
- Auf Inspiration steht neben deinen Chips ein neuer Chip **«Vorschläge der App»**: 43 von Hand ausgesuchte Links in neun Themen (Bikepacking, Rennen, Touren in der Schweiz, Skitouren und Lawinen, Training und Erholung, Meditation, Tennis, Kochen, Velo selber flicken). Die Liste liegt in `src/lib/inspiration/appvorschlaege.js`.
- Ein Chip pro Thema (mit der Zahl), der Schalter **«Nur Deutsch»** (Seiten auf Englisch tragen ein kleines «EN»), pro Link «Öffnen», **«Als eigenen Link merken»** (öffnet den bestehenden Dialog «Neuer Link») und **«Nicht für mich»** (mit Rückgängig; «Zurückholen» holt alle zurück).
- Im «?»-Fenster der passenden Seiten (Skitouren, Meditation, Tennis, Training und Form, Rennen, Einkaufsliste und Verpflegung, Velo-Pflege, Packen, Träume und Abenteuer) steht eine ruhige Zeile «Links der App zu …», die Inspiration mit diesem Thema öffnet (`#/inspiration?thema=ski`).
- Ohne eigene Links zeigt der leere Zustand von Inspiration zusätzlich den Weg «Vorschläge der App ansehen».

## Was fällt weg oder rutscht tiefer
- Nichts. Der Satz «Die App gibt keine Liste vor» auf Inspiration war nicht mehr wahr und ist ersetzt. Deine eigenen Links, die Chips und «Zuletzt übernommen» bleiben wie sie waren (die Zeile «Zuletzt übernommen» steht nicht unter «Vorschläge der App»).

## Selbst entschieden
- **Eine bestehende Funktion, keine neue:** Die Vorschläge gehören zu `f.inspiration`; es gibt keine neue Funktions-Id. Darum kein neuer Eintrag in `features.js`, `moment.js` oder `ON_PAGES`. Der Absprung ist die Zeile im «?»-Fenster (kein neuer Block über dem Inhalt, Content first).
- **Einstellung `inspoApp`** (`onlyDe`, `hidden`) liegt in der Tabelle `settings`, also im Backup. Keine neue Tabelle, keine Dexie-Änderung, darum kein Daten-PR.
- **Kein «Nicht mehr zeigen» für ein ganzes Thema:** «Nicht für mich» gilt pro Link, die Themen lassen sich über den Chip wählen. Wenn du ganze Themen ausblenden willst, wäre das ein kleiner Folgeschritt.
- **Drei Seiten ohne Thema:** Wetter, Tagebuch und Heute haben keine Zeile (kein passendes Thema, keine Absicht, mehr auf Heute zu legen).
- **Links wurden nicht im Browser geöffnet**, sondern über Suchtreffer mit genau dieser Adresse und diesem Titel geprüft (die Cloud erreicht die Seiten nicht). Eine Seite, die verschwindet, wird in `appvorschlaege.js` ersetzt.
- **Zeilen im «?»-Fenster:** Die Zeile erscheint nur, wenn unter deiner Auswahl (Nur Deutsch, weggelegt) mindestens ein Link des Themas übrig ist.

## Entscheide (eigene Datei `docs/decisions/links-vorschlaege.md`)
- 05.12.2026: Noah «1a 2a 3a 4a 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Inspiration öffnen, «Vorschläge der App» antippen: die Liste nach Thema erscheint.
2. Thema «Skitouren und Lawinen» wählen, dann «Nur Deutsch» einschalten: nur deutsche Seiten bleiben, keine mit «EN».
3. Bei einem Link «Nicht für mich», dann «Rückgängig» antippen.
4. Training › Meditation öffnen, oben das «?» antippen: «Links der App zu «Meditation»» öffnet Inspiration bei diesem Thema.
