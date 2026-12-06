# Heute: ruhiger am Handy und nachts

Auftrag: Noah «1-5a» 05.12.2026 (impeccable-Test der Seite Heute mit seinen Daten; Fragen 2a, 4a, 5a). Gebündelt mit den anderen Heute-Paketen (Frage dünn, Abhaken oben, «Nicht jetzt») nach der Regel «ein PR pro Ort».

## Was ist neu
- Die Chips unter dem Gruss («Heute fahren», «Tour planen», «Velo schrauben» …) sind am Handy eine einzige Wischreihe statt drei Reihen; Datum, Wetter und das nächste Rennen stehen in einer gemeinsamen Zeile. «Heute abhaken» rückt damit weiter nach oben (bei Noahs Daten von ca. 625 auf ca. 450 px).
- Nachts (22 bis 5 Uhr) erscheinen die Tageskarte, «Gewicht diese Woche?» und «Heute baden oder Sauna?» erst am Morgen. «Heute abhaken», Meditation und Schlaf bleiben. Beim Anpassen von Heute stehen sie weiter in der Liste.
- Bei 320 px: die Seite ist nicht mehr 8 px zu breit (Kachel «Nächster Meilenstein»: kleinere Kachel-Überschrift auf sehr schmalen Handys), und die Challenge-Karte bricht ihren Text nicht mehr in Spalten.

## Was fällt weg oder rutscht tiefer
- Die Chips stehen nicht mehr alle auf einen Blick, sondern in einer Wischreihe (der Anfang ist sichtbar, der Rand blendet aus).
- Nachts fehlen die drei genannten Karten bis zum Morgen.

## Selbst entschieden
- Die Wischreihe gilt bis 719 px Breite (Handy und schmales Fenster), nicht am Computer.
- Das Rennen steht in der Zeile des Datums (kein eigener Absatz mehr); der Mundart-Satz steht darunter.
- Nicht in diesem Paket: gleiche Haken nur an einer Stelle (Punkt 1a) und die Karte «Dein Gestern» nur mit Werten (3a, samt abgeschnittenem Text in den Gestern-Kacheln): das gehört dem Thread «Für heute».

## Entscheide (eigene Datei `docs/decisions/heute-handy-ruhiger.md`)
- 05.12.2026: Wischreihe, Nachtruhe 22 bis 5 Uhr, 320 px richten (Noah «1-5a», 2a, 4a, 5a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute am Handy: die Chips in einer Reihe, seitwärts wischen zeigt die anderen.
2. Heute nach 22 Uhr: keine Tageskarte, kein «Gewicht diese Woche?», kein «Heute baden oder Sauna?».
3. Heute bei 320 px Breite: kein seitliches Scrollen.
