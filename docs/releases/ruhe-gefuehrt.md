# Ruhe-Tage: geführte Übungen aus Hören

PR #2551 · 20.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» (Thread «Meditation merkt, wann Ruhe guttut»), «3a»: «später geführte aus Hören»; Schritt 3, nach den Schritten 1 und 2 und dem Hören-Ausbau.

## Was ist neu
- An einem Ruhe-Tag kann die Karte «Für heute» neben deinen eigenen Vorlagen auch eine geführte Atem- oder Meditationsübung aus Hören nennen («Ruhig atmen», «Box-Atmung», «4-7-8», «Ankommen», «Body-Scan», «Abend»). Zu jedem Anlass passt eine davon nach den kurzen Vorlagen (zum Beispiel nach einer kurzen Nacht «Ruhig atmen», am Abend vor einer Tour «Abend»). «Andere Übung» zeigt sie.
- «Jetzt starten» öffnet die Übung in Hören (der Ton kommt erst nach deinem Tipp dort).
- Trägst du eine geführte Übung am Ende als Meditation ein, merkt sich die Sitzung, welche Übung es war. So lernt die App pro Übung, und die Frage am nächsten Morgen nennt sie beim Namen. Weil geführte Übungen keine Tiefe haben, zählt für sie die Antwort «Hat es geholfen?»: Bei 2 Antworten mit mindestens der Hälfte «Ja» gilt sie als gelernt.

## Was fällt weg oder rutscht tiefer
- nichts. Die eigenen Vorlagen und die drei kurzen bleiben vorne. Die geführten Übungen kommen danach, Dehnen gar nicht.

## Selbst entschieden
- Prüfregel: Die Seite erklärt sich selbst (dieselbe Karte, derselbe Knopf, nur ein anderes Ziel), nichts kommt dazu (kein neuer Block), nichts wird schlechter (ohne «Andere Übung» bleibt der erste Vorschlag wie bisher).
- Dehnen (Velo, Ski, Morgen) ist keine Ruhe-Übung und bleibt aussen vor.
- Das neue Feld `guided` an einer Sitzung aus Hören ist freiwillig: Alte Sitzungen bleiben, wie sie sind, und zählen weiter für die Art «Geführt».
- Der Satz in «Warum?» sagt jetzt auch, dass die App aus deiner Antwort am nächsten Morgen lernt.
- Fertig-Regel: keine neue Seite, keine neue Funktion in `features.js` (Ausbaustufe von «Für heute»).

## Entscheide (eigene Datei `docs/decisions/ruhe-gefuehrt.md`)
- Geführte Übungen in der Auswahl, ihr Platz pro Anlass, Lernen aus den Antworten.

## Stand im Plan
- «Meditation merkt, wann Ruhe guttut» ist damit fertig (Schritte 1 bis 3).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. An einem Ruhe-Tag Heute öffnen und «Andere Übung» tippen, bis «Ruhig atmen» kommt; «Jetzt starten» öffnet Hören › Übungen mit dieser Übung oben.
2. Die Übung bis zum Ende machen und «Als Meditation eintragen» tippen; am nächsten Morgen fragt die Karte «Gestern: «Ruhig atmen» … Hat es geholfen?».
