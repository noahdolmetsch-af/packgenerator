# Wächter nach «Eine Ebene»: navigation-schlank und wege-waechter

PR NNNN · 07.12.2026 · Auftrag: Reparatur des Volllaufs vom 07.12. (Meldung des Wackel-Threads), Folge von «Eine Ebene» (Noah «1a» 06.12.2026) und der Reparatur PR 2166

Nichts Sichtbares geändert, nur zwei Tests angepasst:

- `navigation-schlank.spec.js` («Mein Tag»): erwartete am Computer keine Zeile über dem Titel. Seit PR 2166 steht das «i» des Reiters dort allein (ohne Pfad, Bilder von Noah am 07.12. freigegeben); der Test prüft jetzt das «i» in `[data-pathrow]` und dass keine Pfadzeile darin steht. Am Handy bleibt alles wie vorher.
- `wege-waechter.spec.js` (Sackgassen): zählte nur Links im Inhalt. Am Computer stehen die Seiten des offenen Reiters in der Seitenleiste (und keine Chipreihe mehr im Inhalt); diese Liste mit der Zeile des Reiters zählt jetzt als Weg weiter, wie schon im Hilfe-Wächter (PR 2150 und 2166). Betrifft #/flow/ideen, #/gear/lend, #/gelernt, #/jahr, #/me/weight, #/me/wohl, #/tagebuch, #/wardrobe.

Kein Test wurde gelockert: beide prüfen weiter, dass jede Seite einen Weg weiter hat bzw. das «i» zeigt; sie kennen nur die neue Stelle.
