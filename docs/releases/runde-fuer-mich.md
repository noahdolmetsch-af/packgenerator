# Runde für mich

PR folgt · 14.12.2026 · Auftrag: Noah «1 alles jetzt, 2a 3a 4b 5a» (Thread «Drei 100-km-Gravelrunden ab Zollikon planen»)

## Was ist neu
- Neues Fenster «Runde für mich»: Länge (40 bis 120 km), Hügel, Tag und Start wählen, ein Tipp baut bis zu sechs Schleifen ab Zuhause und zeigt die drei besten, die sich unterscheiden.
- Jede Karte: Länge, Höhenmeter, höchster Punkt, Feld- und Waldwege gegen Asphalt, Waldanteil (von selbst gezählt, ungefähr), Licht und Wetter des Tages, Orte zum Einkehren und Brunnen.
- «Als Tour planen» und «GPX für den Edge» (auf Wunsch mit den Orten als Wegpunkten).
- Zugang: Chip «Rund ab Zuhause» unter Tourenvorschläge und zweiter Weg im Fenster «Überraschungsrunde».
- Ist brouter.de beschäftigt, wartet die App und versucht es wieder; sonst Reserve-Router, sonst Runden aus eigenen Touren.

## Was fällt weg oder rutscht tiefer
- nichts. Das Fenster «Überraschungsrunde» hat oben zwei Schalter (Überraschung, Runde für mich); der alte Weg bleibt unverändert.

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Das Fenster erklärt sich mit vier Fragen und einem Knopf; Tourenvorschläge bekommt nur eine ruhige Zeile mit einem Chip unter dem Einleitungssatz, über den Inhalt kommt nichts.
- Der Antworttext «thread-priority-watchdog» heisst jetzt auch im Live-Umweg «beschäftigt» statt «kein Weg».
- Reserve-Profil Valhalla «Mountain» statt «Cross».
- Länge am Anfang 60 km; Gipfel als Ziele nicht gebaut (geometrische Schleifen).

## Entscheide (eigene Datei `docs/decisions/runde-fuer-mich.md`)
- 14.12.2026: Noahs Antworten 1 alles jetzt, 2a, 3a, 4b, 5a und die technischen Entscheide (Router, Reserve, Wald, Datenschutz).

## Stand im Plan (roadmap.md / vorhaben.md)
- Runden selbst bauen: Kern, Oberfläche, Waldanteil, Licht, Wetter, Einkehr, GPX gebaut. Offen als spätere Pakete: Gipfel und Aussichtspunkte als Ziele.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge: unter dem Einleitungssatz den Chip «Rund ab Zuhause» antippen.
2. 60 km und «Morgen» wählen, «Runden bauen» antippen und ein bis zwei Minuten warten («Runde 1 von 6…»).
3. Auf den Karten prüfen: Länge, Höhenmeter, Wege, Waldanteil («wird gezählt…» wird eine Zahl), Sonnenuntergang, Orte zum Einkehren.
4. «GPX für den Edge» speichert eine Datei; «Als Tour planen» öffnet eine Tour mit der Runde.
