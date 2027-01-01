# Rennsetups und Bestes Material (Thread «Bikepacking-Setups und beste Ausrüstung sammeln»)

Auslöser: Noah 01.01.2027 13:38 (Zürich 14:38): «was hat die app bereits an muster bikepacking packvorlagen», dazu viele YouTube-Videos mit Bikepacking-Rennsetups, die sinnvoll in die App sollen, und eine Sektion «best bikepacking gear» mit dem besten Teil pro Bereich samt Link (Schlafen, Kochen, Kleider, Taschen, Elektronik, Hygiene, Reparatur, Riding Gear).

Bestand: keine fertigen Bikepacking-Muster; Tourvorlagen (ganze gespeicherte Touren), das erfundene Muster-Rennen, «Vorbilder» in Mein Setup (Link, Jahr, Stern, Notizen, Gewicht) und Inspiration (eigene Links).

Noah «1a 2a 3a 4a 5a» (01.01.2027 13:47):

1. **a**: Neue Seite «Rennsetups» unter Vorlagen. Pro Video eine Karte mit der Liste pro Tasche und Bereich; «Als Vorlage übernehmen» macht daraus eine Tourvorlage. Die App kann Videos nicht auslesen: der Link wird gespeichert, die Teile schreibt Noah beim Schauen auf.
2. **a**: Eigener Chip «Bestes Material» unter Vorlagen: eine Karte pro Teil mit Name, Link, Gewicht, Preis, Notiz.
3. **a**: Noahs acht Bereiche als feste Sicht auf die 15 Kategorien von Material (Riding Gear = Fahrkleider und Schuhe, Kleider = Kleider für Pause, Nacht, Regen und Kälte, Lichter zu Elektronik).
4. **a**: «Hab ich» (legt das Teil ins Material, mit Gewicht, Preis und Link in der Notiz) und «Will ich» (auf die Wunschliste); die Karte liest ihren Stand immer aus Material. Bei einer Vorlage zeigt die App, was Noah schon hat und was fehlt.
5. **a**: Leer starten, mit einer erfundenen Beispielkarte («Beispiel», löschbar, kommt nicht wieder).

## Wie es gebaut ist (Selbst entschieden)

- **Eine Quelle für Setups:** Ein Rennsetup ist ein «Vorbild» von Mein Setup (Einstellung `rigLinks`) mit dem neuen Feld `teile`. Nichts steht zweimal: was in Mein Setup hinzukommt, steht in Rennsetups und umgekehrt (Regel «Jede Sache nur einmal»). Kein neuer Datenbank-Tisch, jedes Backup trägt es.
- **Bestes Material** liegt in der Einstellung `bestesMaterial` (Backup inklusive); das Teil in Material bleibt, wenn die Karte gelöscht wird (es gehört Noah).
- «Als Vorlage übernehmen» nimmt nur die Teile, die Noah mit gleichem Namen in Material hat (kein Baustein, kein Standard); «Fehlendes auf die Wunschliste» legt den Rest dorthin. Beides mit «Rückgängig».
- Das Setup-Fenster ist das Fenster von «Link hinzufügen» in Mein Setup (ein Fenster für dieselbe Sache); es lässt auch «Rennen» als Art zu, dann wandert der Eintrag nach Mein Setup › Rennen.
- Jedes Ding hat das ⋯ (Ändern, Kopieren, Verschieben, Löschen mit Rückgängig).
