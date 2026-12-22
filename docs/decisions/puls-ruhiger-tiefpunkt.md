# Ruhiger Tiefpunkt statt einzelnem tiefstem Puls

Noah 21.12.2026 23:26 «intelligentere auswertung von mindestpuls bei meditationen?», danach 23:29 **«1b 2c 3a 4a 5a»** (Thread «Meditations-Puls speichern und auswerten»):
1. b: als «tiefster Puls» zählt der **ruhige Tiefpunkt** (tiefster Durchschnitt über 2 Minuten); der Einzelwert steht klein daneben.
2. c: Einordnung in Worten und Rekord-Marke «tiefster seit N Wochen» mit Mitteilung am Morgen (Schritt 2).
3. a: Wochenverlauf «Dein Tiefpunkt über die Zeit» in den Mustern (Schritt 3).
4. a: neue Zahl «Zeit im Tief» (Schritt 4).
5. a: alles nacheinander, jeder Schritt mit eigenen Bildern.

Schritt 1 (dieser PR): `flow/pulstief.js` (`tiefOf`, `tiefAtOf`), `medpuls.js` (`lowCalmOf`, `withTief`, Feld `l2` in der Sitzung). Ältere Sitzungen rechnen den ruhigen Tiefpunkt aus ihrer gespeicherten Kurve, es ist keine Datenumstellung nötig. Der Puls-Abfall, die Muster, der Rückblick, die Zusammenhänge und das Ruhe-Lernen rechnen jetzt damit; der Abfall wird dadurch etwas kleiner als vorher (der Durchschnitt liegt nie unter dem Einzelwert). Fenster mit nur einem Punkt gelten nicht; ohne Kurve zählt der Einzelwert.
