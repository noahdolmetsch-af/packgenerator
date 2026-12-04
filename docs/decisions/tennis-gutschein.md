# Tennis-Gutschein per Link (Variante B)

26.11.2026 und 03.12.2026 · Auftrag: Noah «Vision: … Gutschein erstellen für eine Tennisstunde … Variante B» (26.11.), «jetzt» (03.12.2026) (Thread «Tennis-Gutscheine erstellen und einlösen»)

- **Variante B gilt:** Die Person löst ein und schickt Wunschtag und Tageszeit; Noah bucht den Platz und antwortet. Variante A (die Person wählt eine schon gebuchte Zeit) kommt erst, wenn B im Alltag läuft.
- **Der Code gehört in die App, nicht in die Tennis-Seite:** Die Seite tennisnoah ist statisch und kann nichts speichern; ein Gutschein muss aber eingelöst und danach gesperrt werden. Darum nutzt er den bestehenden Buchungs-Server (`api/booking.js`) und die Buchungsseite `/buchen/`.
- **Der Link ist nicht erratbar:** `buchen/#g-<langer Zufallscode>`; der Server speichert nur den Hash, ein Gutschein ist einmal einlösbar (Sperre mit `SET NX`), falsche Codes werden pro Stunde gezählt und gebremst.
- **Frühestens 14 Tage:** Noah braucht etwa zwei Wochen für den Platz; der Wunschtag liegt zwischen heute + 14 und heute + 120 Tagen, höchstens zwei Wünsche, je mit Vormittag, Nachmittag oder Abend.
- **Kein Betrag, kein Bezahlen:** ob verschenkt oder verkauft, regelt Noah ausserhalb der App.
- **Der alte «Gutschein» im Kundenblatt bleibt** (Betrag oder Stunden); er ist etwas anderes und wird nicht angefasst. Der neue trägt dasselbe Wort (Noahs Wort); die Frage nach «Guthaben» für den alten geht in den Wochenbrief.
- **Datenschutz:** Name und Kontakt der Person liegen nur im Speicher (Upstash), nie im Repo; Eingelöstes wird 60 Tage nach der Stunde vergessen; «Löschen» entfernt sie sofort vom Server.
- **Verworfen:** Gutschein in der Tennis-Repo (statisch, kein Speicher); Gutschein als normale Wunschanfrage (14-Tage-Grenze und «einmal einlösbar» passen nicht); Domain kaufen (nicht angefasst, nur mit Noahs ausdrücklichem Ja).
