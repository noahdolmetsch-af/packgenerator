# Weglassen sagt die Wahrheit

PR #<Nummer> · 18.12.2026 · Auftrag: Noah «wen ich dinge weglasse, bleiben sie trotzdem sichtbar» (Thread «Weggelassene Kleider aus Packliste entfernen»)

## Was ist neu
- Bei einer schon gefahrenen (abgeschlossenen oder bewerteten) Tour ist die Karte «Am Körper» nur zum Lesen: kein «Tauschen» und kein «Weglassen» mehr. Vorher sagte die App «… weggelassen, bleibt im Kleiderschrank», änderte aber nichts, weil die Liste einer gefahrenen Tour fest ist.
- Unter der Karte steht «Wieder öffnen»; danach lässt sich die Liste wieder ändern.
- `takeOff` und `swapWear` in `Pack.svelte` tun bei einer festen Tour nichts und melden nichts.

## Was fällt weg oder rutscht tiefer
- Bei einer gefahrenen Tour fällt «Tippen tauscht» auf «Am Körper» weg (es hat dort nie wirklich etwas geändert). Wer ändern will, öffnet die Tour wieder.

## Selbst entschieden
- Selbstprüfung: Die Seite erklärt sich selbst (die Karte ist wie die übrige Liste einer gefahrenen Tour nur zum Lesen, «Wieder öffnen» steht darunter); nichts ist überladen (eine stille Zeile); nichts ist schlechter geworden (das Tauschen auf Fest-Listen hat vorher nur eine falsche Meldung gebracht, beim Tauschen sogar die gefahrene Liste verändert).
- Weg gewählt: Karte nur lesen statt «Weglassen» bei fester Tour zu erlauben, weil alle anderen Zeilen einer gefahrenen Tour schon so arbeiten (TZ-2, «Fest nach der Fahrt»).
- Keine Daten geändert, keine Backup-Kopie nötig.
- Fertig-Regel: Seite, Absprung, Inhalt, Leerzustand und nächster Schritt bleiben wie bei «Am Körper»; `docs/app-stand.md` hat den Satz.
