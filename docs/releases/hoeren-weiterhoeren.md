# Hören: weiter, wo du aufgehört hast (Reparatur)

20.12.2026 · Auftrag: Noah «hören muss sich merken, wo der nutzer zuletzt war. nach einem update möchte ich genau dort weiterhören, wo ich zuletzt war (bsp. "winnetou III von Karl May)» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»)

## Warum es verloren ging
- Die Stelle jeder Folge und jedes Kapitels wurde schon gemerkt (alle 10 Sekunden, bei Pause, beim Verlassen der Seite). Aber nach einem Neuladen stand der Player leer da: Man musste das Hörbuch selbst wieder suchen, und erst «Anhören» fand die Stelle.
- Und das Neuladen kam ausgerechnet beim Hören: Mit ausgeschaltetem Bildschirm gilt die App als «im Hintergrund», und dort schaltet sie eine neue Version nach 2 Minuten ein und lädt neu (`src/lib/swupdate.js`). Mitten im Hörbuch brach der Ton ab, und der Player war weg.

## Was ist neu
- Nach einem Update, einem Neuladen oder einem neuen Start steht das zuletzt Gehörte (Folge, Hörbuch-Kapitel, Sender) wieder in der Player-Karte auf Hören, angehalten an seiner Stelle, mit der Zeile «Hier hast du zuletzt aufgehört. «Abspielen» macht genau hier weiter.» «Abspielen» startet genau dort; die Leiste, 15 s zurück und 30 s vor verschieben die Stelle schon vor dem Abspielen. Ein Hörbuch-Kapitel findet sein nächstes Kapitel wieder.
- Auf anderen Seiten zeigt die kleine Leiste dasselbe, wenn es in den letzten 24 Stunden lief.
- Solange etwas spielt, lädt keine neue Version die Seite neu (wie bei einer aufgezeichneten Fahrt, `src/lib/holdreload.js`); die neue Version kommt im nächsten ruhigen Moment.
- Wer den Player mit ✕ schliesst, bekommt beim nächsten Start nichts zurück.

## Was fällt weg oder rutscht tiefer
- nichts. Die Player-Karte steht nach einem Start nur da, wenn vorher etwas lief und nicht geschlossen wurde.

## Selbst entschieden
- Gemerkt wird auf dem Gerät (localStorage `hoeren.last`, sofort geschrieben, weil die Datenbank vor dem Neuladen zu langsam war; nicht im Backup, wie die Stellen): nur Titel, Sendung, Klangadresse und beim Hörbuch Buch und Kapitel.
- Beim Zurückkommen wird nichts geladen und nichts spielt von selbst (Autoplay würde der Browser ohnehin verbieten); erst «Abspielen».
- Kleine Leiste nur 24 Stunden, damit nicht tagelang ein altes Kapitel auf jeder Seite steht; auf Hören kommt es immer zurück (bis 90 Tage, wie die Stellen).
- Selbsterklärend, nichts überladen, nichts schlechter: eine kurze Zeile in der Karte, die beim Abspielen verschwindet.

## Entscheide (eigene Datei `docs/decisions/hoeren-weiterhoeren.md`)
- 20.12.2026: Noahs Auftrag als Reparatur, hat Vorrang vor den Video-Vorschlägen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: als Nächstes ein Ort für alle Hören-Favoriten (Noah 20.12.2026), dann Video-Vorschläge, «Als Nächstes», Ruhe-Klänge.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Hörbücher: ein Kapitel abspielen, etwas vorspringen, «Pause».
2. App ganz schliessen und neu öffnen, Ich › Hören: Die Player-Karte steht da mit «Hier hast du zuletzt aufgehört»; «Abspielen» macht bei derselben Zeit weiter.
3. Abspielen, Bildschirm aus, einige Minuten weiterhören: Der Ton bricht nicht ab, auch wenn eine neue Version online ging.
