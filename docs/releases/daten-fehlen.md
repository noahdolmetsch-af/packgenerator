# Die App merkt, wenn Daten fehlen

PR · 18.12.2026 · Auftrag: Noah «1-4a» (Thread «Leere App am Handy dringend reparieren»), Anlass: Der ganze Speicher der App auf Noahs Handy war leer (kein Update schuld)

## Was ist neu
- **Startfenster «Deine Daten fehlen auf diesem Gerät»**: Hatte ein Gerät schon Daten (Marke `pg.hadData`, `src/lib/hadData.js`) und ist die Datenbank jetzt leer, führt das Fenster zu «Backup laden» statt zu Beispielen. Die gewählte Datei wartet in `src/lib/backupHandoff.js`; Ich › Daten und Backup liest sie wie eine gewählte Datei ein, zuerst mit Vorschau. «Ich nutze die App schon auf einem anderen Gerät», «Stattdessen neu beginnen» und «Später» (ein Tag) bleiben leise.
- **Zeile «Noch keine Sicherung ausserhalb der App»** (`z:folder`, `src/lib/home/zustand.js`) am Handy ohne Auto-Backup-Ordner, in Ich › «Wartet auf dich» und als ruhige Zeile auf Heute, mit «Ordner wählen».
- **Ich › Daten und Backup › «Ist alles in Ordnung?»**: eine Zeile in Worten zum dauerhaften Speicher; bei Grün der Hinweis, dass nur ein Backup ausserhalb der App vor gelöschten Website-Daten schützt, bei Rot die Anleitung für den Startbildschirm.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Marke ist ein Tag in `localStorage`, kein Eintrag in den Daten: sie muss genau das überleben, was sie bemerkt. Sie wird bei jedem Start mit Daten nachgeführt; ein Gerät, das vor diesem Update schon leer war, hat sie nicht und sieht das gewohnte Willkommen.
- «Später» ruht im Fall fehlender Daten nur einen Tag, damit das Problem nicht drei Tage unbemerkt bleibt.
- Die Zeile auf Heute erscheint nur, wenn kein Backup fällig ist (sonst sagt die rote Zeile «Zeit für ein Backup» schon dasselbe), und nur am Handy (Touch oder schmal); auf dem Computer bleibt es bei Ich.
- Selbst-erklärend geprüft: nichts über dem Inhalt, auf Heute weiterhin höchstens eine ruhige Zeile für App-Wartung, das Fenster zeigt im Notfall nur eine Hauptsache; nichts ist schlechter.
- Fertig-Regel: kein neues Feature in `features.js` (Seite, Absprung, «Gut zu wissen» bestehen schon); leere Zustände unverändert; app-stand.md ist angepasst.

## Entscheide (eigene Datei `docs/decisions/daten-fehlen-erkennen.md`)
- 18.12.2026: Noahs «1-4a»; der Abgleich als zweite Sicherung (3a) folgt nach der Prüfung der Datenmenge als eigener Vorschlag.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup: unter «Ist alles in Ordnung?» steht eine Zeile zum dauerhaften Speicher.
2. Am Handy ohne Auto-Backup-Ordner: Ich › «Wartet auf dich» zeigt «Noch keine Sicherung ausserhalb der App» mit «Ordner wählen».
3. Nur wenn Daten einmal fehlen (nicht absichtlich herbeiführen, ausser auf einer Testkopie `…/packgenerator/?test`): das Startfenster sagt «Deine Daten fehlen auf diesem Gerät»; «Backup laden» zeigt die Vorschau der Datei, ersetzt wird erst nach «Alle Daten ersetzen».
