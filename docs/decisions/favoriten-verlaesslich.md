# Favoriten verlässlich: eine Liste, neuer Favorit zuoberst

06.12.2026 · Auftrag: Noah «favoriten besser. ich hätte erwartet, dass wenn ich irgendwo ein stern setzte, dies dann zuoberst bei den favoriten erscheint» (10:35, mit sechs Bildschirmfotos); Antworten «1a 2a 3a 4a 5a» (10:45) auf fünf Fragen (Thread «Lieblingsinhalte besser sichtbar machen»)

**Was die Fotos zeigten (Ursachen):**
1. Ein neuer Stern kam immer ans **Ende der ersten Gruppe** («Vor der Tour», bei Noah 16 Einträge); Heute zeigt nur die ersten sechs, also sah man den neuen Favoriten dort nie.
2. Die fünf Startgruppen («Vor der Tour», «Unterwegs» …) passten nicht mehr zu den Favoriten; leere Gruppen standen gross da.
3. Der Stern oben auf der Seite (Funktions-Pin) und «Zuletzt geöffnet» (prüfte nur gemerkte Ansichten) sagten Verschiedenes: gefüllter Stern und daneben «+ Merken».
4. Handy und Computer hatten **getrennte Listen** (`quickLinks.phone`, `quickLinks.computer`), nur der Knopf «Favoriten von dem Handy übernehmen» verband sie.

**Entscheide:**
- **1a** Ein neuer Favorit steht **zuoberst**, auf der Seite, auf Heute und im Fenster «Alle». Die Liste ist in der Reihenfolge der Einträge; eine Gruppe ändert sie nicht. Von Hand ordnen geht weiter (Pfeile, Ziehen).
- **2a** **Eine Liste «Alle»**, die Gruppen sind Filter-Chips; leere Gruppen sind nicht sichtbar. Alle bestehenden Gruppen bleiben, es wird kein Favorit verschoben; «Gruppen ordnen» öffnet Umbenennen, Löschen (mit der Frage, wohin die Favoriten gehen), Ordnen und «Neue Gruppe» (Regel «Gruppen überall»). Ein neuer Favorit steht in keiner Gruppe.
- **3a** **Eine gemeinsame Liste für Handy und Computer** (Datenänderung, Noah gab sie ausdrücklich frei): neue Einstellung `quickLinks.all`. Solange sie fehlt, werden die beiden alten Listen als eine gelesen (zuerst Computer, dann Handy, jede Funktion und Ansicht nur einmal, jede Gruppe nach ihrer Nummer); `shareQuick` schreibt sie einmal. Die alten Einträge werden **nicht gelöscht oder verändert** (ein Backup einer älteren Version enthält nur sie und lässt sich weiter einspielen). Getestet mit der Kopie von Noahs Backup vom 06.12.2026 08:16 (nur Zahlen, nie ins Repo): 30 Favoriten am Computer und 15 am Handy werden 33 (die Schnittmenge einmal), keiner geht verloren. «Zuletzt geöffnet» und «Oft genutzt» bleiben **pro Gerät** (sie zählen, was dieses Gerät öffnet).
- **4a** Höchstens **ein leiser Vorschlag** («Merken» für eine oft geöffnete Seite, sonst «Entfernen» für einen lange ungeöffneten Favoriten) steht unter der Liste, keine Karten darüber. «Zuletzt geöffnet» prüft dasselbe wie der Stern.
- **5a** Die leise zweite Zeile ist die Notiz, sonst der **Ort in der App** («Training › Ziele»), gelesen aus derselben Karte wie die Pfadzeile (`wegText`), nicht der Bereich des Katalogs («Heute abhaken»).

**Selbst entschieden:**
- Bestehende Favoriten bleiben in ihrer Reihenfolge (die Reihenfolge der Einträge); nur neue stehen zuoberst. Wer «Ziele im Blick» schon gesetzt hat, schiebt es mit den Pfeilen nach oben.
- Beim Streit zweier Geräte um die eine Liste gilt wie bei jeder Einstellung die neuere Änderung (die andere Fassung wartet 30 Tage im stillen Verlauf); eine eigene Zusammenführungsregel gibt es nicht, weil eine «vereinigende» Regel einen entfernten Favoriten zurückbringen würde.
