# Die Werkstatt-Seite, zweite Runde

PR #<Nummer> · 01.01.2027 · Auftrag: Noah «1 a b c 2a 3a 4c 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»); dieses Paket: 2 bis 5. Die drei Ideen von Frage 1 («Meine Werkstatt», «Was kommt als Nächstes», «Serviceheft») folgen als eigene PRs.

## Was ist neu
- **2a:** Mit gewähltem Velo gibt es eine Auftragskarte; «Auftrag als Blatt» (das Velo-Blatt) und «Abhol-Check» stehen als kleine Links darunter (`LinkRow`), nicht mehr als zwei weitere Karten.
- **3a:** Über den Besuchen sagt eine Zeile «Bei n von m Besuchen fehlt das Belegfoto» mit «Nachtragen» (öffnet den neuesten Besuch ohne Foto); die Zeilen wiederholen «ohne Beleg» nicht mehr (das Symbol links hat den Hinweis als Titel). Eine Rückerstattung, die noch nicht kam, steht als «Rückerstattung offen» an ihrem Besuch (Handy und Computer).
- **4c:** Rechte Spalte ab 1000 px: «Kosten <Jahr> nach Velo» (mit Summe) und «Rückerstattungen, die noch ausstehen» (Tipp öffnet den Besuch). Eine Rechenstelle für die Jahreskosten (`src/lib/werkstatt/kosten.js`, liest auch die Kopfzeile der Seite); am 1. Januar zeigt sie das Vorjahr.
- **5a:** Im Auftragsfenster stehen die Arbeiten mit Preis zuerst; «kein Preis auf deinen Quittungen» steht nicht mehr viermal, die Zeile «n ohne Preis» oben sagt es einmal.

## Was fällt weg oder rutscht tiefer
- Die zweite Karte mit «Werkstatt-Auftrag» und «Abhol-Check» (jetzt zwei kleine Links unter dem Auftrag).
- «ohne Beleg» in jeder Besuchszeile (jetzt eine Zeile oben).
- «kein Preis auf deinen Quittungen» bei jeder Arbeit im Auftragsfenster.

## Selbst entschieden
- Selbsterklär-Prüfung: die Seite beginnt unverändert mit dem Auftrag und den Besuchen; die rechte Spalte ist nur am Computer, am Handy steht die Summe in der Kopfzeile und die offene Rückerstattung am Besuch; nichts wird schlechter.
- Das Blatt heisst im Link «Auftrag als Blatt» (es ist das druckbare Velo-Blatt, nicht die Karte); der Blatt-Name «Werkstatt-Auftrag» im Menü bleibt (Tests, Velopflege-Thread).
- Ausgemusterte Velos stehen in «Kosten nach Velo», wenn sie im Jahr Besuche hatten (das Geld wurde ausgegeben).

## Entscheide (eigene Datei `docs/decisions/werkstatt-seite-2.md`)
- 01.01.2027: Noah «1 a b c 2a 3a 4c 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Klarheit und Auffindbarkeit, Leitfaden).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen, ein Velo wählen: eine Auftragskarte, darunter «Auftrag als Blatt» und «Abhol-Check».
2. Über der Liste steht, bei wie vielen Besuchen das Belegfoto fehlt; «Nachtragen» öffnet einen Besuch.
3. Am Computer: rechts «Kosten nach Velo»; hast du eine offene Rückerstattung notiert, steht sie rechts und an ihrem Besuch.
