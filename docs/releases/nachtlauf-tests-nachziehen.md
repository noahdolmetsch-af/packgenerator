# Nachtlauf 05.12.: Computer-Tests ziehen mit dem Mausmodus und den neuen Köpfen mit

PR 2052 · Auftrag: Bündler und Koordinator 05.12. (Nachtlauf `volle-pruefung` rot, Lauf 47470230417). Nichts Sichtbares geändert, nur Tests.

## Was ist neu
Es war der erste volle Lauf aller Teile seit dem Mausmodus (PR 2009). Eine Seite wird in einem PR nur von den Tests geprüft, die sie nennen; Tests anderer Bereiche, die eine Grösse oder einen Aufbau fest eingebaut hatten, blieben unbemerkt veraltet. Hier die Tests, die dem neuen Stand folgen (die App ist dort richtig, nicht der Test):
- **44 px am Computer:** Mit der Maus gilt `--tap` 36 px (Mausmodus, `docs/decisions/dichte-mausmodus.md`). Diese Tests verlangten fest 44 und fragen jetzt `tapMin(page)`: haken-auswertung, haken-hinweise, haken-verlauf-paket, rueckblick-design (`targets`), rundgang-home, poipanel, wochenziele, wetter-tasche, tabs, zeitleiste-sprachnotiz, doc-gruppen (`min-height` gleich `--tap`), impeccable2-material, tz2, uebergaenge, wochenkarte. Am Handy bleibt es 44.
- **look.spec.js:** Der Abstand `--sp-4` ist am Computer 14 px (am Handy 16); «Kompakt» muss weiter darunter liegen.
- **Vergangene Touren (v0490, sn4plus):** Die Tabelle hat seit PR 1990 eine Spalte «Mehr» (Löschen mit Rückgängig); die Listen der Spaltenköpfe kennen sie jetzt.
- **ideen-mehr.spec.js:** Seit «Kopf aus einem Guss» (PR 1988) hat ein Reiter keine eigene Pfadzeile; der Name steht einmal, im Titel (vorher: Pfadzeile und Titel). Geprüft bleibt: nie doppelt.
- **inspiration.spec.js:** Die Reiterleiste «Seiten von Touren» steht am Handy auf der Seite, am Computer in der Seitenleiste (dort schon geprüft); die Zeile gilt nur am Handy.
- **tp-freier-tag.spec.js:** Die Vorschläge des Wochenplans kommen einen Moment nach der Seite in die Tage; der Test wartet auf einen Tag mit freier Einheit statt einmal zu lesen.
- **testkopie.spec.js:** Die Testkopie startet sich nach dem Einspielen der Testdaten einmal selbst neu; eine Zählung genau in diesem Moment gilt als «noch nicht da» und der Test wartet weiter (`expect.poll`).
- Lokal geprüft gegen main b4c7d1349 (05.12. morgens): alle genannten Dateien am Computer und am Handy grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein Wert gelockert: wo der Mausmodus bewusst kleiner ist, gilt der Wert des Mausmodus (`--tap`), nicht eine Ausnahme.
- Nicht in diesem PR (echte App-Funde, gehen an die Besitzer): Leihliste, Handschuh-Modus am Computer, Begrüssung mit Namen, 320 px seitwärts auf Rennen und Woche; siehe die Notiz im Projektordner.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Tests.
