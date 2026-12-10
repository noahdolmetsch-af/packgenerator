# Nachtlauf 09.12.: Tests und Ausprobieren-Zeilen passen wieder zu den Umbauten (PR 2222, 2224, 2235, 2175/2198)

Auftrag: Reparatur mit Vorrang (Nachtlauf 09.12., main 7d0a3d3, 11 rote Tests, Tests-Thread). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/ap29.spec.js`: Der Test tippt die erste Neuigkeit mit «Probier es aus». Seit PR 2235 hat die erste Zeile (Merken, langer Text) nur einen Hinweis `where:` und keine Adresse; sie öffnet keine Seite, und der Test wartete auf eine Seite, die nie kam. Er wählt jetzt die erste Zeile, die wirklich eine Seite, eine Funktion oder eine Aktion öffnet (`goOf` aus `newsgo-lib.js`).
- `src/lib/news/merken-langer-text.js`: die Zeile hat jetzt Adresse `#/calendar` und Schritt `[data-quick-line]` plus `where:` (deutscher Text ergänzt), damit sie auch beim Ausprobieren leuchtet.
- `src/lib/news/stand-alltag.js`: die zwei Zeilen zur Karte «Alltag» leuchteten ein Element, das es nur gibt, wenn eine Challenge läuft, die Einkaufsliste einen offenen Punkt hat oder ein Vertrag eine Frist hat (PR 2224 machte die Karte bedingt). Mit `where:` und deutschem Text.
- `tests/e2e/auf-kurs.spec.js:209`: Der gespeicherte Challenge-Name «Outdoors» erscheint seit PR 2222 in der Sprache der App («Draussen», `OutdoorCard`). Der Test erwartet diesen Namen.
- `tests/e2e/abenteuer.spec.js:143`: Am Computer steht in der Seitenleiste «Abenteuer» (das ist «Erlebt») mit den Unterpunkten «Als Nächstes» und «Träume» (PR 2175 und 2198); den Chip «Erlebt» gibt es dort nicht mehr. Der Test erwartet die vier Verweise am Handy und die drei der Seitenleiste am Computer.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests und zwei Texte von Neuigkeiten geändert, die App nicht.
- Beweise (lokal, Bau von main 7d0a3d3): ap29, auf-kurs und abenteuer grün am Handy und am Computer; Ausprobieren der beiden Neuigkeiten grün mit `NEWS_ONLY`.
- `schnell-oeffnen:9` ist PR 2238 (Reparatur schon offen). `sn6plus:129` (Computer) wackelt: grün allein und unter Last, einmal rot bei 4 Prozessen (Escape wirkt nur, wenn der Fokus in der Liste steht); bleibt unter Beobachtung, kein Eingriff.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Volllauf zeigt die genannten Tests grün.
