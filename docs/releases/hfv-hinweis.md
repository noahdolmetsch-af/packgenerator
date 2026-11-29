# Eine hohe HFV kommt zuerst

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «1a 2b 3a 4a 5a plus die 4 Ideen», «alle 4» (Thread «HFV in den Vordergrund holen»), das ganze Thema in einem PR

## Was ist neu
- Die HFV (nächtliche Herzfrequenzvariabilität von Fitbit) ist das erste Feld in «Dein Körper heute» auf Heute, gross, mit einer kleinen Linie der letzten 14 Tage und der Grenze als gestrichelter Linie.
- Eine ruhige Zeile unter dem Band sagt es, wenn die HFV hoch ist: ab 80 ms oder wenn der Wert zu den höchsten 10 % der letzten 12 Monate gehört. Beispiel: «Deine HFV ist heute 96 ms, höher als an 97 von 100 Tagen bei dir. Ein guter Tag, etwas Forderndes zu planen.» Sie hat «Ansehen» (führt zu Form und Erholung) und «Heute nicht».
- Auf «Form und Erholung» (Karte «Was auffällt») gibt es unten das Feld «HFV-Hinweis auf Heute»: Hinweis ein oder aus, die Grenze in ms, die höchsten 10 % ein oder aus, «Zurück auf die üblichen Werte».
- **Mitteilung aufs Handy:** neuer Schalter «Hohe HFV am Morgen» in den Push-Erinnerungen (Gruppe «Alltag», aus, bis du ihn einschaltest). Ab 07:30 fragt der Server alle 30 Minuten bis 11:00 bei Fitbit die HFV der Nacht ab und schickt einmal eine Mitteilung, wenn sie über der Grenze des Hinweises liegt («Deine HFV ist heute 96 ms, über deiner Grenze von 80. Ein guter Tag, etwas Forderndes zu planen.»). Der Wert wird nicht gespeichert; auf dem Server steht nur die Grenze (eine Zahl) und welche Tage schon erledigt sind.
- **Auswerten › Verlauf:** die HFV-Linie zeigt die Grenze; die Karte «Deine höchsten HFV-Tage» listet die höchsten Tage mit «Davor: …», was sie gemeinsam haben und ob sie zu deiner Energie am Morgen passen (Beobachtung, keine Ursache).
- **Hinweiszeile auf Heute (Noah «1b 2b 3b 4a 5a», 29.11.2026 19:25):** Neu «Erholung tief»: Schlaf oder HFV liegen deutlich unter deinem eigenen Üblichen der letzten 12 Monate (zum Beispiel «Dein Schlaf war 4 h 50, 2 h 10 weniger als üblich. Ein ruhigerer Tag passt.»). Es bleibt eine Zeile; lösen mehrere aus, steht klein «+ 1 weitere ›». Feste Reihenfolge: Erholung tief, Ruhepuls hoch, HFV hoch, Zonenminuten, Licht. Jede Zeile hat «Ansehen» und «Heute nicht». Der neue Hinweis lässt sich unter «Was auffällt» ausschalten.
- **Vorschläge:** Eine «normale» Tagesantwort liest sich bei hoher HFV wie «bereit» (Satz unter dem Gruss); im Wochenplan rückt die nächste harte Einheit auf heute; auf «Bereit für heute?» am Tourmorgen steht «Gut erholt: HFV … ms».
- **Ideen:** (1) Nach 20 Tagen mit HFV und Morgen-Energie bietet Auswerten «… ms als meine Grenze nehmen» an; (2) Auswerten sagt, wie viele Tage die HFV nach einer Fahrt von 3 Stunden oder mehr bis zu deinem Üblichen braucht; (3) die Wochenkarte hat eine Zeile «HFV diese Woche: im Mittel … ms, … über deinem Üblichen».
- In der ganzen App heisst es auf Deutsch jetzt «HFV» statt «HRV» (Namensliste Nr. 76). Der englische Quelltext behält «HRV».

## Was fällt weg oder rutscht tiefer
- Die HFV stand an vierter Stelle im Band; jetzt steht sie vorn, Ruhepuls, Zonenminuten, Schlaf und Schritte rutschen eine Stelle tiefer.
- Im Wochenplan kann eine harte Einheit von später in der Woche auf heute rücken, die leichte Einheit von heute rückt dafür auf den freien Tag.
- Sonst nichts.

## Selbst entschieden
- «Erholung tief» zählt als tief, wenn der Wert unter dem unteren Viertel der 12 Monate liegt und beim Schlaf mindestens 1 Stunde, bei der HFV mindestens 10 % unter der Mitte (einstellbar ist nur ein/aus; Noah «2b» meinte einstellbare Grenzen: die Zahlen stehen in `recovery.js` als Konstanten, die HFV-Grenze nach oben bleibt einstellbar).
- Die Einstellung liegt in der bestehenden Karte «Was auffällt» auf «Form und Erholung» (zugeklappt), nicht in einem neuen Fenster: keine neue Karte, kein neues Fenster, Heute bleibt «Inhalt zuerst».
- Der Hinweis zählt nur den Wert von heute. Hat Fitbit die Nacht noch nicht geliefert, steht nichts da.
- Drei Sätze je nach Lage: «höher als an n von 100 Tagen» (ab 85), sonst «über deinem Üblichen», sonst «über deiner Grenze».
- Das Jahr der Werte wird nur gelesen, wenn heute eine HFV da ist und der Hinweis an ist (Tempo).
- Daten: eine neue Einstellung `body.hfv` (an/aus, Grenze, höchste 10 %), nichts sonst. Kein Daten-PR im Sinn von Dexie-Schema.
- Die alten Texte mit «HRV» im Deutschen sind auf «HFV» umgestellt (Textwerte in `src/lib/i18n/de/*.js`, Handbuch und alte «Was ist neu»-Zeilen).
- Mitteilung: der Schalter ist wie alle ausser der Nebelgrenze aus, bis du ihn einschaltest (die Mitteilung läuft über deinen eigenen Server; das soll eine bewusste Wahl sein). Er schickt nichts ohne den Hinweis auf Heute: ist der Hinweis aus, geht keine Grenze zum Server.
- Der Server vergleicht nur mit einer Zahl (die tiefere von deiner Grenze und deinen höchsten 10 %, die die App mitschickt). Hat Fitbit die Nacht bis 11:00 nicht geliefert, kommt für den Tag nichts.
- «Eigene Grenze nehmen» setzt die Grenze und schaltet die Regel der höchsten 10 % aus (sonst würde die höhere eigene Grenze von der tieferen Regel überdeckt); beides lässt sich unter «HFV-Hinweis auf Heute» zurückstellen.
- «Erholungszeit nach einer Fahrt» zählt in ganzen Tagen (die HFV ist ein Wert pro Nacht), nicht in Stunden.
- Der Satz im Wochenbrief steht auf der Wochenkarte von Heute; das Mail-Wochenbrief-Format (Wochenbrief-Thread) bleibt unverändert.
- Wächter: `tests/hfv.test.js`, `tests/hfv-auswerten.test.js`, `tests/push-hfv.test.js`, `tests/body.test.js`, `tests/e2e/hfv-hinweis.spec.js`.

## Entscheide (eigene Datei `docs/decisions/hfv-hinweis.md`)
- 29.11.2026: HFV in den Vordergrund: Schwelle, Hinweis, Band, Vorschläge, Auswerten, Ideen (Noah «1a 2b 3a 4a 5a», «alle 4»)

## Stand im Plan (roadmap.md / vorhaben.md)
- HFV in den Vordergrund: alle Pakete (Hinweis, Band, Texte, Auswerten, Vorschläge, Mitteilung aufs Handy, Ideen) in diesem einen PR. Schwerer PR (`api/`): Backup vorher, Label «voll», nach dem Merge Vercel «packgen» READY abwarten.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: die HFV steht als erstes Feld in «Dein Körper heute», gross, mit einer kleinen Linie.
2. An einem Tag mit einer HFV über 80: unter dem Band steht die ruhige Zeile. «Heute nicht» legt sie weg, am nächsten Tag kommt sie wieder.
3. Auswerten › Verlauf: die Karte «Deine höchsten HFV-Tage» zeigt die höchsten Tage mit «Davor: …».
4. Push-Erinnerungen › Alltag: «Hohe HFV am Morgen» einschalten. Am nächsten Morgen kommt bei hoher HFV eine Mitteilung (auf dem Handy mit geschlossener App prüfen).
5. Form und Erholung › Was auffällt › «HFV-Hinweis auf Heute»: Grenze auf 100 stellen, die Zeile verschwindet; «Zurück auf die üblichen Werte».
