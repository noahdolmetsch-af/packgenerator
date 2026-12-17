# Das Ziel in Tagen gegen den Plan, die Strecke gegen das Buch

14.12.2026 22:38 · Noah «1-5a» zu «Rennen-Seiten: Widersprüche und ein Vorschlag», Fragen 3a und 4a. Thread «Routenbuch für das Hope1000 erstellen».

- **3a:** Der Plan richtet sich nach dem Ziel (Tage der Tour). Braucht der Plan mehr Tage als das Ziel und hast du «Fahrstunden pro Tag höchstens» nicht selbst gesetzt, hebt `planFor` (`src/lib/race/strategy.js`) diesen Wert in Schritten von einer halben Stunde, bis das Ziel passt (höchstens 16 Std., Quelle «für dein Ziel»). Die Box «Start und Ziel» und «In kurz» im Plan sagen es in einem Satz; ab 12 Std. am Tag als Warnung. Schafft es der Plan auch mit 16 Std. nicht, bleiben deine Annahmen und der Satz nennt den Abstand. Eigene Werte werden nie verändert.
- Alle Reiter und «Live» rechnen den Plan an derselben Stelle (`planFor`); `ctx.fit` trägt das Ergebnis.
- **4a:** Ein Buch aus einer Datei, dessen Länge mehr als 1,5 % von der Strecke des Rennens abweicht, meldet das oben auf der Buchseite und führt zu «Vorbereiten», um dieselbe Strecke zu laden; danach passt alles. Ein selbst gebautes Buch fragt weiter «Buch neu bauen?».
- Keine Daten geändert (nichts gespeichert, nur gerechnet).
