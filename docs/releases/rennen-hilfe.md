# Rennen-Seite ruhiger (P-5)

Auftrag: Noah 04.12.2026 «1a 2a 3a» auf den impeccable-Gesamttest, Punkt 5 (Bericht `notes/impeccable-gesamttest-2026-12-04/`). Stützt Klarheit und «Inhalt zuerst».

## Was ist neu
- Touren › Rennen (Handy und Computer): die zweite Hilfezeile «So geht's» ist weg. Ihr Text (was ein Rennen in der App ist, «Alles ist ein Vorschlag», woher die Daten kommen) steht im «?»-Fenster als «Gut zu wissen».
- «Dein Körper heute» steht unter dem Rennen ganz oben (nächstes Rennen), nicht mehr vor ihm. Das Rennen ist das Erste, was man nach den Reitern sieht.

## Was fällt weg oder rutscht tiefer
- Die Zeile «So geht's» ist nicht mehr auf der Seite, ihr Text ist im «?»-Fenster. Die Körper-Zeile rutscht unter das nächste Rennen.

## Selbst entschieden
- Der Text der Hilfezeile geht über den vorhandenen Weg `sayHere({ more })` in das «?»-Fenster (wie bei `Lead`), die drei Absätze stehen zusammen als «Gut zu wissen»; keine Änderung am gemeinsamen «?»-Fenster.
- Die Körper-Zeile bleibt ein eigener Baustein (`KoerperZeile`); «Kommende» bekommt nur einen Platz dafür (`afterHero`), keinen neuen Inhalt.
- Fertig-Regel: nichts Neues im Sinn einer Funktion, daher kein neuer Eintrag in `features.js`; Absprung, «Gut zu wissen» und Leerzustand bleiben wie sie sind.

## Entscheide (eigene Datei `docs/decisions/rennen-hilfe.md`)
- 04.12.2026: Eine Hilfezeile auf der Rennen-Seite, Körper-Zeile unter dem nächsten Rennen

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable-Gesamttest 04.12.: Paket P-5 fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen: unter dem Titel nur «Was du hier tun kannst».
2. Auf das «?» tippen: «Gut zu wissen» nennt, was ein Rennen in der App ist.
3. Hast du heute einen Körper-Wert, steht «Dein Körper heute» unter dem nächsten Rennen.
