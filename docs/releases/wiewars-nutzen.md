# Deine Antworten auf «Wie war's?» geben etwas zurück

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1c 2a 3b 4a 5a» (Thread «Wie war's?-Antworten sinnvoll nutzen»)

## Was ist neu
- **Aktiv, Karte «Wie war's?»:** Nach «leicht», «gut» oder «hart» steht unter dem Wort ein Satz («Die 2. harte Einheit diese Woche.») und das letzte Mal derselben Sportart mit seinem Wort («Letztes Mal, gleiche Sportart (Do., 17.12.): «gut».»). Der Text unter der Karte sagt, wo die Antwort zählt, und verweist auf «Wohin deine Antworten fliessen».
- **Seite eines Trainings, «Wie anstrengend war es?»:** eine ruhige Zeile «Härter als sonst: bei Ø Puls 128 sagst du sonst «gut».» (oder «Leichter als sonst», «Wie sonst»), gemessen nur an deinen eigenen Antworten.
- **Auswerten › Woche, «Wie du dich gefühlt hast»:** unter den drei Werten die Wörter des Zeitraums («n leicht, n gut, n hart») und bis zu drei Einheiten, bei denen Wort und Puls oder Leistung nicht zusammenpassen.
- **Heute, «Dein Körper heute»:** eine ruhige Zeile «Diese Woche (Montag bis heute) hast du n Einheiten «hart» genannt.» ab drei, mit «Ansehen» und «Heute nicht», ohne Vorschlag.
- **Ich › Was die App über dich weiss:** eine Karte «Wie war's? nach dem Training» in «Wohin deine Antworten fliessen».
- Die Wörter zu Trainings der Uhr (Laufband, Tennis) zählen in all dem wie die zu Strava; der Satz «Fahrten nach kürzeren Nächten» nimmt auch Rad-Trainings der Uhr.

## Was fällt weg oder rutscht tiefer
- Der Kartentext «Nur auf diesem Gerät» (stimmte nicht) und derselbe Satz unter «Wie anstrengend war es?» fallen weg; beide sagen jetzt, dass die Antwort mit Abgleich und Sicherung reist.

## Selbst entschieden
- Prüfregel (Regel 1): Erklärt sich die Seite selbst? Ja, jede Zeile sagt, womit sie rechnet («sonst», «Montag bis heute»). Überladen? Nein: auf Heute keine neue Karte, nur die letzte der ruhigen Zeilen, die erst ab drei harten Einheiten erscheint und mit «Heute nicht» weggeht; die übrigen Zeilen erscheinen erst nach einer Antwort oder nach genug eigenen Antworten. Schlechter geworden? Nein, nichts wurde verschoben.
- Schwellen: «hart» ab drei in der Woche; «Gefühl gegen Messwert» braucht 8 andere Einheiten derselben Sportart und ähnlicher Länge (halb bis doppelt so lang), zwei Wörter mit je 3, und deine Wörter müssen dem Messwert folgen, sonst steht nichts da (lieber keine Zeile als ein Zufall). Mit Leistung, wenn genug andere Einheiten Leistung haben, sonst mit Puls.
- Keine neue Seite und keine neue Funktion in `features.js`: Die Zeilen sitzen an Orten, die es schon gibt (Karte «Wie war's?», Training, Auswerten › Woche, «Dein Körper heute», «Wohin deine Antworten fliessen»). Darum kein neuer Eintrag bei «Passt hier», «Gut zu wissen» oder im Zahlen-Wächter: jede Zahl rechnet die eine Stelle `wiewars.js`, die Tests (`tests/wiewars.test.js`) vergleichen sie mit einer Handrechnung.
- Nicht gebaut: der Plan-Vergleich der Trainingspläne für Trainings der Uhr (sie sind dort keine Aktivitäten; eigenes Paket) und ein Muster-Satz über alle Sportarten (Gefühl lässt sich zwischen Sportarten nicht vergleichen).
- Keine Datenänderung: es wird nichts Neues gespeichert, alles wird aus den vorhandenen Antworten gerechnet.

## Entscheide (eigene Datei `docs/decisions/wiewars-nutzen.md`)
- 23.12.2026: Noah «1c 2a 3b 4a 5a», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv öffnen, in der Karte «Wie war's?» eine Einheit mit «hart» beantworten: Unter dem Wort steht, die wievielte harte Einheit der Woche es ist (ab der zweiten) und wie das letzte Mal derselben Sportart war.
2. Ein Training mit Antwort öffnen: unter «Wie anstrengend war es?» steht, sobald genug eigene Antworten da sind, «Härter als sonst …» oder «Wie sonst …».
3. Auswerten › Woche, «Wie du dich gefühlt hast» aufklappen: «n leicht, n gut, n hart» steht unter den Werten.
4. Heute: ab drei «harten» Einheiten der Woche steht in «Dein Körper heute» die Zeile «Diese Woche … hart genannt», «Heute nicht» blendet sie für den Tag aus.
