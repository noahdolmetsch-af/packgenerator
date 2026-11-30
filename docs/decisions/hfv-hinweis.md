# HFV in den Vordergrund

29.11.2026 · Auftrag: Noah «1a 2b 3a 4a 5a plus die 4 weiteren Ideen» und «alle 4» (Thread «HFV in den Vordergrund holen»)

- **Anlass:** Noah hatte morgens eine sehr hohe HFV und fühlte sich bombastisch; die App sagte nichts. Er will bei einem Wert über 80 aktiv informiert werden und die HFV überall besser nutzen.
- **1a Schwelle:** Der Hinweis kommt ab 80 ms ODER wenn der Wert zu den höchsten 10 % der letzten 12 Monate gehört. Beide Zahlen sind änderbar, der Hinweis ist abschaltbar (Einstellung `body.hfv`). Verworfen: nur fest 80.
- **2b Aktiv:** Hinweis auf Heute UND Mitteilung aufs Handy (der Server fragt die HFV bei Fitbit ab, speichert sie nicht). Die Mitteilung ist ein eigener schwerer PR (`api/`) mit Backup vorher.
- **3a Ort:** Die HFV ist das erste Feld im Körper-Band, gross, mit der Linie der letzten 14 Tage.
- **4a Vorschläge:** Die HFV verschiebt die Vorschläge (Für heute fordernd, Wochenplan, «Gut erholt» am Tourmorgen). Wiegt in der Tagesantwort weiterhin höchstens 12 von 100 Punkten, wird aber als eigener Grund sichtbar.
- **5a Auswerten:** Auswerten › HFV: Verlauf mit Schwelle, höchste Tage mit dem, was davor kam, «Passt es zu deinem Gefühl?».
- **Ideen (alle 4):** eigene Schwelle aus dem Gefühl (Wi gaht's), HFV nach einer Fahrt (Erholungszeit), ein Satz im Wochenbrief, Texte «HFV» statt «HRV».
- **Ton:** Der Satz sagt, was zum Tag passt. Keine Diagnose, kein Urteil, nie Pflicht (Gesundheitsdaten bleiben Beobachtung, `CLAUDE.md`).
- **Mitteilung (Selbst entschieden, 29.11.2026):** Der Schalter ist aus, bis du ihn einschaltest; der Server bekommt nur eine Zahl (die Grenze), den Wert liest er bei Fitbit und gibt ihn nur in die Mitteilung. «Eigene Grenze nehmen» schaltet die Regel der höchsten 10 % aus. Erholung nach einer Fahrt in ganzen Tagen.
- **Pakete:** 1 Hinweis, Einstellung und Band; 2 Texte HFV; 3 Auswerten; 4 Vorschläge; 5 Mitteilung (api/); 6 Ideen. Alle Pakete gehen in einen einzigen PR, erst gebaut und freigegeben (Noah «a» 29.11.2026 17:17: ein Thema, ein PR).
- **Hinweiszeile (Noah «1b 2b 3b 4a 5a», 29.11.2026 19:25, Frage «wie könnten wir das am besten machen»):** (1b) neben den vier bestehenden Hinweisen «Erholung tief» (Schlaf oder HFV deutlich unter dem Üblichen); (2b) immer gegen das eigene Übliche der letzten 12 Monate; (3b) eine Zeile, dazu «+ n weitere ›»; (4a) feste Reihenfolge Erholung tief, Ruhepuls hoch, HFV hoch, Zonenminuten, Licht; (5a) Beobachtung mit Zahl und Üblichem und einem ruhigen Satz. Verworfen: feste Grenzen für alle, alle Zeilen untereinander, Reihenfolge nach Grösse der Abweichung.
