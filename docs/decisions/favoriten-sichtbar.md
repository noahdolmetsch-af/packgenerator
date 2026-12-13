# Favoriten besser sichtbar: Oft gebraucht, Bereiche, Seitenleiste, Stern in der Kopfzeile

13.12.2026 · Auftrag: Noah «favoriten (in der app, allgemein) besser sichtbar machen … ich finde es noch nicht super» (07:03, mit Bildschirmfoto der Seite mit 34 Favoriten); Antwort «1-5a» (07:17) auf fünf Fragen (Thread «Lieblingsinhalte besser sichtbar machen»)

**Was das Bildschirmfoto zeigte:** 34 Zeilen, alle gleich aussehend (derselbe Stern, dasselbe ⋯), Seiten und einzelne Dinge gemischt, die Gruppen («Ohne Gruppe 14») kaum gepflegt, Favoriten nur als kleiner Unterpunkt unter Heute (am Handy im Menü) und der Vorschlag ganz unten. Der Stern funktioniert; das Wiederfinden war schwach.

**Entscheide:**
- **1a** Am Computer steht ein Block «Favoriten» mit den sechs meistgeöffneten unter den Orten der Seitenleiste; am Handy öffnet ein Stern neben der Suche ein Fenster mit denselben sechs und «Alle Favoriten (n) ›».
- **2a** Oben auf der Seite «Favoriten» stehen als Kacheln «Oft gebraucht» (sechs, nach der Nutzung dieses Geräts); darunter bleibt die ganze Liste.
- **3a** Die Chips sind die Bereiche der App (Touren, Woche …) mit dem Symbol des Ortes, nicht mehr nur eigene Gruppen; die eigenen Gruppen bleiben und stehen hinter dem Chip «Gruppen». Jede Zeile trägt das Symbol ihres Bereichs.
- **4a** Bei Dingen (eine Tour, die Packseite, ein Velo) ist die zweite Zeile eine lebendige Zeile («In 5 Tagen · 12 von 20 gepackt», «Kette in 80 km»); bei Seiten der Ort; eine eigene Notiz geht immer vor.
- **5a** Nach einem Stern sagt die Notiz wie bisher, was passiert ist, und hat jetzt den Knopf «Ansehen», der zur Seite Favoriten führt.

**Rechenstelle:** `src/lib/quick/sicht.js` (`topPins`, `areaOf`, `areaChips`). Rangfolge: Tage, an denen die Seite in den letzten 14 Tagen geöffnet wurde (`usage.js`), dann der Tag des letzten Tipps auf den Favoriten, dann die Reihenfolge der Liste. Mit weniger als drei genutzten Favoriten heisst es ehrlich «Zuletzt gemerkt» und es gilt die Reihenfolge der Liste (ein neuer Favorit zuerst).

**Selbst entschieden:**
- Keine neue Datenhaltung: die Nutzung steht schon in `quickLinks.used.<Gerät>`, die Liste in `quickLinks.all`. Nichts im Backup ändert sich.
- Die Seitenleiste zeigt so viele Zeilen, wie Platz ist (4 zuerst, höchstens 6); wird der Platz knapp (zum Beispiel ein Ort mit vielen Reitern), gehen zuerst Favoriten-Zeilen, nie ein Ort. Die Überschrift «Favoriten n» bleibt.
- Die Zeile «Favoriten» unter «Heute» in der Seitenleiste fällt weg: der neue Block ist der Weg zur Seite (die Überschrift ist der Link).
- Orte aus dem Routenbuch (Einkehr, Schlafen, Brunnen) kommen später als Gruppe «Orte» in dieselbe Liste, mit demselben Stern; der Routenbuch-Thread besitzt die Daten (`src/lib/orte/sterne.js`) und liefert sie erst nach seinem Zusammenführen. Diese Seite liest nur.
