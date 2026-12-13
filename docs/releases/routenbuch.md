# Routenbuch im Rennen

Auftrag: Noah «jetzt in die App» und Karte «Ja, aber ohne Biwak» (12.12.2026), Thread «Routenbuch für das Hope1000 erstellen»

## Was ist neu
- Jedes Rennen hat den Reiter **«Routenbuch»** (nach «Strecke»): `src/lib/race/Routenbuch.svelte`, Logik `src/lib/race/routenbuch-lib.js`.
- **Wo bin ich?** Kilometer eintippen (oder −10/−1/+1/+10, Schieber): die nächsten 5 Essens-Stopps, 3 Wasserstellen und 3 Betten mit «+x km», Umweg hin und zurück, Öffnungszeit zur geplanten Ankunft (bei Essen) und Telefon (bei Betten); eine Warnung, wenn der nächste Stopp mehr als 10 km entfernt ist.
- **Zu müde? Komfort-Hotels:** die nächsten 4 Hotels der Stufen Luxus-Verdacht und Komfort (Sterne, Spa-Hinweis, Webseite, Telefon); fehlen welche in 40 km, füllen einfachere Betten auf.
- **Versorgung auf einen Blick:** Anteil der Strecke, auf dem der nächste Stopp in 10 km liegt (Essen, Wasser, Betten), Komfort-Hotels (3 in 50 km) und die längsten Strecken ohne Essen, Wasser und Komfort-Hotel.
- Orte laden geht wie in «Strecke» (ein Tipp, dieselbe Liste). `poisFrom` behält jetzt bei Hotels die Sterne (`stars`) und einen Spa-Hinweis (`spa`) aus OpenStreetMap; die Orte dazu einmal neu laden.
- Ein eigener Ort (aus der POI-Datei des Veranstalters) behält Sterne und Spa-Hinweis des gleichen Hotels aus OpenStreetMap (`mergePois` in `more.js`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Kein neuer Speicher: das Routenbuch liest die gemeinsame Orte-Liste des Rennens (Regel «Orte an der Strecke»); darum keine Datenänderung und kein Backup-Format.
- Hotels mit mehr als 3 km Umweg zeigt «Zu müde?» nicht (ein Umweg von über 6 km hin und zurück hilft keinem müden Fahrer).
- Der Reiter steht nach «Strecke», weil er dieselben Orte zeigt; am Handy liegt er im waagrechten Wischen der Reiter wie die anderen.
- Keine Bilder in «Was ist neu» (`ohneBild`): der Reiter liegt im einzelnen Rennen.
- Prüfregel (Block 1): erklärt sich die Seite selbst (jede Box hat ihr ⓘ mit «Was», «Wozu», «Woher»), nichts überladen (vier Boxen, keine Hilfe vor dem Inhalt), nichts schlechter (die bestehenden Reiter bleiben unverändert).

## Entscheide (eigene Datei `docs/decisions/routenbuch.md`)
- 12.12.2026: Routenbuch als Reiter im Rennen, Paket 1 ohne Biwak (Noah «Ja, aber ohne Biwak»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen öffnen › Reiter «Routenbuch»: Stand und «Orte von OpenStreetMap laden» stehen da (am Handy im Wischen der Reiter).
2. Orte laden, dann bei «Wo bin ich?» einen Kilometer eintippen: Essen, Wasser, Betten folgen mit «+x km».
3. «Zu müde? Komfort-Hotels» und «Versorgung auf einen Blick» zeigen Hotels und Prozentzahlen.
