# Ziele im Blick: wo du auf Kurs bist und wo etwas Gas passt

Auftrag: Noah «A und B und C» und «1c 2c 3b 4a 5a 6a 7c 8b» (Thread «Motivierendes Ziel-Dashboard»). Ein Thema, drei Stufen, lokal gebaut, ein PR.

## Was ist neu
- **Seite «Ziele»** (Woche › Training › Chip «Ziele», `#/flow/ziele`): oben der Satz («4 von 6 Zielen sind auf Kurs»), der Segmentbalken, der Satz zur Form des Tages («Heute passt: locker») und höchstens drei Angebote «Jetzt etwas Gas». Darunter alle Ziele nach Zeitraum: Heute, Diese Woche, Bis zum Termin, Dieses Jahr, Fast geschafft, Nebenbei.
- **Karte auf Heute** unter «Für heute»: derselbe Satz, der Balken, die Angebote und «Alle Ziele». Sie erscheint nur, wenn mindestens ein Ziel einen Zeitraum hat.
- **Fenster pro Ziel:** Tipp auf ein Ziel zeigt das Jahr Monat für Monat gegen den Plan, die Wochen gegen das Wochenziel oder die Tage einer Challenge, «Wenn es so weitergeht», nur bei zu langsamem Tempo das Angebot «Ziel realistisch?» und nach einem übertroffenen Jahresziel das Angebot eines höheren.
- **Muster** unten auf der Seite (höchstens drei, nur Beobachtung, je «Woher kommt die Zahl?») und der Link zum Wochenrückblick.
- **Aktivzonenminuten des Jahres von Fitbit laden:** fehlen Tage im Jahr, bietet «Dieses Jahr» einen Knopf; er holt die älteren Tage bei Fitbit (nur lesen) und trägt nur den Wert der Aktivzonenminuten in Tage ohne diesen Wert ein. Nie von selbst, nichts wird überschrieben.
- Alle Quellen zählen: Draussen, eigene Challenges, Wochenstunden, Trainingsplan, Wochenziele, Aktivitäten, Wege zum Ziel, nächstes Rennen, Jahresziele (Velo-km, Höhenmeter, Aktivzonenminuten), Meilensteine, Gemeinden.

## Was fällt weg oder rutscht tiefer
- nichts. Auf Heute kommt nur eine Karte dazu, nichts wird verdrängt; die Kurs-Zeilen der einzelnen Karten bleiben.

## Selbst entschieden
- siehe `docs/decisions/ziele-im-blick.md` (Chip statt fünftem Reiter, Platz der Karte, Rechenregeln, Muster).
- Fertig-Regel: Seite (`f.ziele`), Absprung («Passt hier» in «Meine Aktivitäten» und die Karte auf Heute), Inhalt («Gut zu wissen» in `wissen/koerper.js`), leerer Zustand mit nächstem Schritt, nächster Schritt (Link zu Challenges und Wochenrückblick), App-Stand (Zeile in `docs/app-stand.md`).

## Entscheide (für decisions)
- 05.12.2026: «Ziele im Blick» als Seite und Karte (Noah «1c 2c 3b 4a 5a 6a 7c 8b»); ersetzt für die Gesamtsicht den Entscheid vom 29.11.2026 «keine Seite Meine Ziele».

## Stand im Plan (roadmap.md / vorhaben.md)
- Stufen 1 bis 3 und das Nachladen der Aktivzonen (5a) fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: unter «Für heute» steht die Karte «n von m Zielen sind auf Kurs».
2. «Alle Ziele» öffnet die Seite; die Abschnitte stehen nach Zeitraum.
3. Tipp auf «Velo-km»: das Fenster zeigt das Jahr und «Wenn es so weitergeht».
