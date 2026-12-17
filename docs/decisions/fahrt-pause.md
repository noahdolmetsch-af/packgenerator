# Fahrt pausieren und später fortsetzen

Noah 17.12.2026 05:29 (Thread «Fahrt pausieren und später fortsetzen»): «Lösung für angefangene Touren pausieren und später fortfahren (Nutzer soll Aufzeichnung aktiver steuern können)». Dazu ein Bild der Live-Karte mit «Ausfahrt starten» und «Fahrt von 22:43 weiterführen».

## Befund
- Die Live-Karte konnte pausieren (Knopf, Band), aber nur bei offener Seite und eingeschaltetem Bildschirm; nach 3 Stunden ohne Punkt blieb nur «Fahrt weiterführen».
- Eine liegen gebliebene Fahrt liess sich nicht beenden, nicht verwerfen und nicht sehen (km, Zeit). Ein neuer Start speicherte sie still in Touren.
- Das Neuladen nahm jede offene Fahrt von selbst wieder auf, auch eine mit Absicht pausierte.

## Entscheid (Thread, kleine Dinge selbst gewählt, «Ändern» von Noah stoppt es)
- «Pause bis später» in der eigenen Pause: legt die Aufzeichnung beiseite (`parked` am offenen Eintrag, GPS und Bildschirm-Sperre aus); `resumeOf` nimmt so eine Fahrt nie von selbst auf.
- Karte «Eine Fahrt, die du angefangen hast»: Fortsetzen, Beenden, Verwerfen; Verwerfen fragt zuerst und bietet Rückgängig (Löschregel in `CLAUDE.md`: Dinge mit Verlauf fragen zuerst).
- Fortsetzen von Hand macht die Zeit seit dem letzten Punkt zur Pause; der Weg über die Lücke zählt nie als km.
- Auto-Pause und Neuladen bleiben wie sie waren.

## Warum
Leitsatz: «Schluss mit … leeren Akkus»: Bei einer langen Pause (Mittag, Nacht, Hütte) soll das Handy schlafen dürfen, und die Fahrt soll Noah gehören statt dem Zufall der geschlossenen App.
