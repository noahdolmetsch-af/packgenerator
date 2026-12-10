# Antworten überall nutzen (Teil 2: Touren und Heute)

PR folgt · 08.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» und «jetzt» (Thread «Wi gaht's + Datenanalyse»); Teil 1 (Auswerten) ist der vorige PR.

## Was ist neu
- **Touren:** Auf einer gespeicherten Tour steht neben «Stimmung und Energie» die Karte «Und danach?»: dein Akku und deine Stimmung am Tag nach der Tour (oder am zweiten Tag danach) neben «sonst meist …» (Mitte deiner Antworten in den 60 Tagen davor) und einem Wort: tiefer als üblich, wie üblich, höher als üblich. Das Zeichen «Aus deinen Antworten» öffnet die Antworten dahinter. Erst ab 8 Tagen mit Antwort vor der Tour und mit einer Antwort nach der Tour; nur in der Ansicht der ganzen Tour.
- **Heute:** In der Dankeszeile der «Frage des Moments» steht nach dem Antworten «Zählt in Form und Erholung · Wochenblick» (höchstens zwei Orte, je nach beantworteter Frage); ein Tipp öffnet «Was die App über dich weiss».

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Auf der Tour steht eine Karte mehr, nur wenn Antworten da sind; die Dankeszeile auf Heute bleibt eine Zeile (der neue Teil ist ein ruhiger Link im selben Absatz).

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: «Und danach?» erscheint nur mit Antwort und genug Vergleichstagen; ohne beides keine leere Karte. «Nach der Tour», nie «wegen der Tour».
- «Neu gelernt» nach dem Antworten (Noah «3a») ist in diesem PR nicht dabei: es braucht die Stimmt/Stimmt-nicht-Rückmeldung an einer zweiten Stelle und wäre auf Heute eine weitere Zeile (Handy-Dichte). Kommt, wenn Noah es nach dem Anschauen will.
- Abstand: ab 1 Punkt (Skala 1–10) gegen die Mitte der 60 Tage davor gilt ein Wert als tiefer oder höher.

## Entscheide
- Siehe `docs/decisions/antworten-ueberall.md` (Noah «1a 2a 3a 4a 5b», «jetzt»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne eine Tour von vor ein paar Tagen, zu der du am Tag danach Akku oder Stimmung beantwortet hast: «Und danach?» zeigt den Wert neben «sonst meist …».
2. Beantworte auf Heute die Frage des Moments: nach der letzten Antwort steht «Zählt in …»; ein Tipp öffnet «Was die App über dich weiss».
