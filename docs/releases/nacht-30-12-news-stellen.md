# Nachtlauf 30.12.: drei «Was ist neu»-Stellen und die Ziel-Zahl nachgeführt

PR #2777 · 30.12.2026 · Auftrag: Reparatur des roten Nachtlaufs 29./30.12. (Lauf 52658021298), Reparaturen haben Vorrang

## Was ist neu
Der Nachtlauf war rot. Drei Ursachen, alle Folgen von Umbauten am 29./30.12., die ihre alten «Was ist neu»-Zeilen und einen Wächter nicht mitgenommen haben (diese Prüfungen laufen nur nachts):
- **0.1180.0 «Under the map you choose the ground …»** (Seite einer Tourenvorschlag-Tour): PR 2757 hat die Zeile mit den Kartengründen durch den Ebenen-Knopf der Karte ersetzt, `[data-vs-grounds]` gibt es nicht mehr. Die Stelle zeigt jetzt auf `[data-vs-map] [data-map-layers]`, der Satz heisst «With the layers button of the map you choose the ground …» (Deutsch: «Mit dem Ebenen-Knopf der Karte wählst du den Grund …»), der Prüfschritt ebenso.
- **0.1993.0 «On a phone «Rows ▾» next to «Filter» …»** (Strava-Fahrten): das Feld gibt es nur am Handy, am Computer leuchtete nichts. Die Zeile bekommt neben der Stelle einen `where`-Satz («On a phone: the field «Rows ▾» … A computer shows the four views as buttons.»); so zeigt sie am Computer diesen Satz statt einer Stelle (README «News», `where` mit `steps`).
- **0.1656.0 «The page Favourites starts with «Often used» …»** (Favoriten): seit PR 2752 steht «Oft gebraucht» nur, wenn Favoriten benutzt wurden, in den Testdaten nicht. Gleiche Lösung: ein `where`-Satz neben der Stelle.
- **Zahlen-Wächter «Ziel der Woche»:** seit PR 2751 sagt Training «Erledigt 58 min von 6 h Ziel» (statt «Ziel 6 h»); der Leser fand die Zahl nicht (NaN gegen 900 im Wochenplan). `zahlen-waechter-seiten.spec.js` liest zuerst «von … Ziel», danach noch die alte Zeile («Geplant … Ziel …», vor der Woche). Verglichen wird dieselbe Zahl mit denselben Orten.
- **Klappzeilen-Wächter (neu in der vollen Prüfung von PR 2777):** PR 2746 hat unter jeder Erinnerung auf `#/me/push` das Wort «Mehr» als zugeklappte Zeile ohne Pfeil gesetzt (8 Zeilen); der Wächter verlangt für jede zugeklappte Zeile einen Pfeil. `src/pages/Push.svelte`: ein kleiner Pfeil im «Mehr» (`ChevronRight`, 14 px), sonst unverändert. Sichtbar, daher eine News-Datei (`reparatur-nacht-30-12.js`). Dass die Nacht auf 54fbb4f5 ihn nicht gesehen hat, hängt am Zustand, den frühere Adressen der Runde hinterlassen (die Seite zeigt die Zeilen nur mit bestimmtem Browser-Zustand); allein auf `#/me/push` geöffnet ist er jedes Mal rot.
- Nicht in diesem PR: der Dichte-Wächter (PR 2777) und `dazu-noetig.spec.js:106` (bekannt, «beobachten»).

## Was fällt weg oder rutscht tiefer
- Nichts. Kein Test gelockert, nichts übersprungen; die App bleibt unverändert (nur drei Neuigkeiten-Zeilen mit anderer Stelle, ein Test-Leser).

## Selbst entschieden
- Bei der Zeile mit dem Handy-Feld und der Favoriten-Zeile `where` statt die Aussage umzuschreiben: beide stimmen weiterhin (am Handy, mit benutzten Favoriten), und die Stelle leuchtet dort, wo es sie gibt.
- Die drei Besitzer-Threads der Umbauten (Favoriten, Strava-Fahrten, Tourenvorschläge) bekommen den Hinweis: eine Umbau-PR mit einer geänderten Stelle braucht die alten News-Stellen mit (die Prüfung dafür ist `tests/e2e/ausprobieren.spec.js`, nur nachts).

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Nachtlauf lesen: `ausprobieren` und `gesamttest` (Zahlen-Wächter) müssen grün sein.

## Nachtrag: Höhenprofil-Test auf Heute (PR 2777)

Die volle Prüfung dieses PR zeigte `hoehenprofil-heute.spec.js:11` (Handy) rot. Ursache war nicht dieser PR, sondern «Heute ohne Doppeltes» (PR 2765): Das Profil der Tour steht auf dem Handy jetzt in der Karte der Tour hinter der geschlossenen Zeile «Die Strecke ansehen» (`[data-meinetour-route]`) und nicht mehr in der grossen Tourkarte. Der Test öffnet jetzt diese Zeile und prüft dann dasselbe wie vorher (Steigungsfarben, km, Höhe und Steigung beim Antippen). Nichts gelockert, nichts länger gewartet.
