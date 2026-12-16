# Heute frei anordnen

Paket 1 von 3 · 14.12.2026 · Auftrag: Noah «1-5a» (Thread «Heute frei anordnen und aufräumen»)

## Was ist neu
- Am Ende von Heute steht der Knopf **«Heute anpassen»**. Das Fenster zeigt alles, was unter dem Gruss steht (Blöcke und Kacheln zusammen), in der Reihenfolge von Heute. Jede Zeile hat ▲ ▼, ein Auge zum Ausblenden und beim Antippen «Ganz nach oben» und «Ganz nach unten».
- Sobald du etwas änderst, gilt deine Reihenfolge: eine einzige Liste, ohne Bereiche und ohne die Falte «Mehr». Ohne Änderung sieht Heute aus wie bisher.
- Ausgeblendete Teile warten im Fenster unter «Ausgeblendet» und kommen mit «Zeigen» zurück. «Reihenfolge wie am Anfang» setzt alles zurück (mit Rückgängig).
- Die Reihenfolge steht in der Einstellung `homeOrder` (im Backup, im Abgleich zwischen Handy und Computer).

## Was fällt weg oder rutscht tiefer
- nichts in diesem PR. Wer ordnet, sieht keine Überschriften und keine Falte «Mehr» mehr: was unter «Mehr» stand (Körperwerte, Velos, Schnell öffnen, Entdecken), ist bei der ersten Änderung ausgeblendet und wartet im Fenster. Der alte Anpassen-Modus bleibt bis PR 2 unter «Weitere Einstellungen».

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter (Block 1): Heute selbst bekommt kein neues Element, nur den einen leisen Link am Ende; das Fenster erklärt sich mit einer Zeile und einem Hinweis, solange noch nichts gespeichert ist. Ohne Änderung bleibt Heute genau wie vorher.
- Feste Blöcke (Warnungen und Fragen der App: «App wartet», Strava-Fragen, Warnzeile, Km-Zeile) stehen nicht in der Liste und bleiben an ihrem Platz, damit nichts Wichtiges verschwinden kann.
- Am Computer stehen «Frage des Moments» und «Für heute» in der eigenen Reihenfolge untereinander statt nebeneinander.
- Neue Teile aus späteren Versionen stehen hinter ihrem bisherigen Vorgänger.
- Das Ziehen mit dem Finger fehlt noch; ▲ ▼ und «Ganz nach oben» tun dasselbe und gehen mit Tastatur und Screenreader.

## Entscheide (eigene Datei `docs/decisions/heute-anordnen.md`)
- 14.12.2026: Weg 1 (Liste im Fenster), eine Liste ohne Bereiche, Reihenfolge in der Datenbank, Aufräumen in PR 2, Kurzmenü ⋯ in PR 3 (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Heute: Reihenfolge frei; Aufräumen und Kurzmenü offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute, scrolle ans Ende und tippe «Heute anpassen».
2. Schiebe «Letzte Aktivität» mit ▼ eine Stelle nach unten, blende «Satz des Tages» mit dem Auge aus und tippe «Fertig»: Heute zeigt die neue Reihenfolge, ohne Überschriften.
3. Lade die Seite neu: die Reihenfolge ist geblieben. Öffne das Fenster wieder und tippe «Reihenfolge wie am Anfang»: Heute sieht aus wie vorher.
