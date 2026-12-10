# Vom Haken direkt zum Haken-Verlauf

PR #(folgt) · 09.12.2026 · Auftrag: Noah «Haken verlauf als link, nachdem man eine aktität abhehakt hat (optionaler absprung)», «b» (Chat 09.12.2026)

## Was ist neu
- Die Meldung nach dem Abhaken zeigt unter «Als Nächstes» zwei Links: «Was du geschafft hast» (wie bisher) und neu «Haken-Verlauf».
- `#/auswerten/woche?teil=verlauf` öffnet «Mehr dazu» und die Karte «Haken-Verlauf» und springt dorthin (am Handy wie am Computer).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Link steht in der bestehenden Zeile «Als Nächstes» der Meldung, nicht als neuer Block oder eigenes Fenster (Inhalt zuerst, nichts springt von selbst).
- Die Adresse nennt den Teil (`teil=verlauf`), damit auch andere Stellen später direkt zum Haken-Verlauf springen können.
- Prüfregel: Die Meldung erklärt sich selbst (zwei Links mit klaren Namen), sie ist nicht überladen (eine Zeile, am Handy höchstens zweizeilig), nichts ist schlechter geworden («Rückgängig» und «Was du geschafft hast» bleiben gleich).
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js`; der Absprung ist die Änderung selbst.

## Entscheide (eigene Datei `docs/decisions/haken-verlauf-nach-abhaken.md`)
- 09.12.2026: Link jetzt bauen, als Ausnahme zur Liste «nach dem 21.12.» (Noah «b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute eine Aktivität abhaken: Unten steht «Als Nächstes · Was du geschafft hast · Haken-Verlauf».
2. «Haken-Verlauf» antippen: Auswerten › Woche öffnet sich, die Karte «Haken-Verlauf» ist offen, die Seite steht dort, der heutige Tag hat den Punkt.
3. «Rückgängig» in der Meldung nimmt den Haken weiterhin zurück.
