# Nacht 17./18.12. wieder grün: acht «Ausprobieren»-Zeilen und die Streifen-Chips auf Heute

PR 2462 · Auftrag: Nachtlauf mit Vorrang wie eine Reparatur von main (Block 7). Lauf 50193350977 auf 8b8780a (schedule, rot); alle e2e-Teile (Handy und Computer) waren grün, rot waren «Ausprobieren» (alle fünf Teile) und der Gesamttest (4 von 12). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **«Ausprobieren», sieben Zeilen auf Auswerten › Woche («nothing lit on /auswerten/woche»):** Die Karte «Dein Tag und deine Woche» (`[data-tagwoche]`) und «Was auffällt» (`[data-haken-hinweise]`) gibt es seit PR 2308 (ein leerer Zustand statt fünf Karten) nur noch, wenn die Woche Haken hat; die Testdaten haben keine. Die sechs Zeilen in `haken-verlauf-paket`, `gleiche-namen-ein-haken-ort`, `alle-auswertungen`, `haken-satz-und-karte` (2) und `haken-analysen` bekommen `where:` mit einem deutschen Satz («erscheint, sobald die Woche Haken hat»); der Ort ist damit ehrlich beschrieben, wie bei den anderen Zeilen, die nur mit Daten da sind.
- **«Ausprobieren», Zeile 0.237.0 («Customise the start page … nothing lit on /»):** Der alte Anpassen-Modus mit `[data-wall-sections]` ist seit PR 2405 weg. Der zweite Schritt zeigt jetzt auf die Bereiche im Fenster «Heute anpassen» (`[data-home-areas]`); die Zeile leuchtet wieder.
- **«Ausprobieren», Zeile 0.1263.0 («the line was not found in the update»):** Zwei deutsche Texte für denselben englischen Satz: die Neuigkeit («deinem eigenen Üblichen») und das App-Wörterbuch («deiner eigenen üblichen Spanne», seit der «Üblich»-Vereinheitlichung PR 2422). Die App zeigt das Wörterbuch, der Test suchte den Text der Neuigkeit. Die Neuigkeit hat jetzt denselben Text wie das Wörterbuch.
- **Gesamttest «today», Handy 390/320 und Computer, Deutsch und Englisch («cut: span … Gravel Steel: 4 due»):** Die Chips des Streifens «Das brauchst du heute» (`DasBrauchstDu.svelte`) kürzen den Text bei 22 Zeichen mit «…», und der Rest («4 fällig») ging ohne Tooltip verloren. Jeder Chip hat jetzt `title` mit dem ganzen Text (Maus und Bildschirmleser); der Gesamttest zählt das nach seiner eigenen Regel («der volle Text ist noch da») nicht mehr als abgeschnitten. Aussehen unverändert.

Beweis auf dem Bau von main 36283bb plus diese Änderungen: Ausprobieren der 7 betroffenen Neuigkeiten-Dateien Handy und Computer grün (vorher 8 Zeilen rot), Gesamttest «today»/«today-new-sheet»/«today-search» Deutsch und Englisch Handy und Computer 12 von 12 grün (vorher rot), `heute-brauchst.spec.js` grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Streifen kürzt weiter mit «…»; nur das Tooltip kommt dazu, deshalb keine Bilder. Ein sichtbarer Vorschlag (Name kürzen, Zahl «4 fällig» immer zeigen) geht über den Koordinator an den Heute-Besitzer.
- Die `where:`-Sätze beschreiben den Ort ehrlich, statt die Testdaten zu ändern: die Karte soll für Menschen mit Haken so bleiben, wie sie ist.
- Die ausfallenden «Ausprobieren»-Teile (phone 2: «Timed out waiting 300000ms from config.webServer») sind der Start des Webservers im CI, kein Testfehler; nicht angefasst.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächste Nacht zeigt «ausprobieren» und «gesamttest» grün.
