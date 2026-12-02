# Zurück an dieselbe Stelle, Updates erst nach einer Pause

30.11.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «die app lädt für den nutzer sichtbar immer wieder neu. und beim navigieren zurück und nach vorne springt die seite nicht genau an die gleiche stelle wie vorher.»

Baut auf `docs/decisions/neue-version-im-hintergrund.md` (27.11.2026, «nie spürbar neu laden») auf.

## Zurück und Vor (nachgestellt, 390 × 844 mit der Testkopie)
- Ursache: Heute baut sich nach «Zurück» in Schritten auf (844 px, dann 3571, dann 6134 px, über rund eine Sekunde). `scrollmem.js` setzte die Stelle, sobald die Seite «lang genug» war, also schon im ersten Schritt. Die später eingefügten Blöcke landeten **über** dem Bildschirm, die Scroll-Verankerung des Browsers schob die Seite mit: von 1500 auf 3435 px, es stand ein ganz anderer Block im Bild («Speichern» statt «Gestern ansehen»). Am Computer (1440 × 800) baut sich Heute schneller auf, dort fiel es nicht auf.
- Entscheid: Die Stelle wird gehalten (jedes Bild neu gesetzt, die Verankerung des Browsers ist dabei aus), bis die Seite wieder so hoch ist wie beim Weggehen (die Höhe wird mit der Stelle gemerkt) und eine kurze Ruhe da ist. Längstens 3 Sekunden; ein Wisch, ein Rad oder eine Taste beendet es sofort. Eine Seite, die kürzer geworden ist, wartet 1,5 s Ruhe und geht dann an die tiefste mögliche Stelle.
- Zusätzlich: Viele Seiten schreiben ihre eigene Adresse um (`history.replaceState(null, …)`, Filter, Reiter, bereinigte Links) und verloren dabei die Markierung ihres Verlaufseintrags; ein späteres «Zurück» öffnete sie dann oben. Die Markierung bleibt jetzt erhalten.

## Neuladen (aus dem Code, nicht auf einem echten Gerät nachgestellt)
- Befund: Seit dem 27.11. lädt sich eine sichtbare Seite nie von selbst neu, aber die neue Version schaltete sich bei **jedem** Weggehen ein (Bildschirm aus, kurz in den Chat, anderer Tab). Bei einer neuen Version alle 15 Minuten (30.11.: 41 Merges an einem Tag) kam die App nach fast jedem kurzen Abstecher geladen zurück, mit geschlossenen Fenstern.
- Zweiter Weg: Ein Service-Worker bedient alle Fenster der App. Schaltete ihn ein verdecktes zweites Fenster (zweiter Tab, installierte App) ein, bekam ein **sichtbares** Fenster den neuen Worker unter den Füssen, behielt aber seinen alten Code, fand seine Teile nicht mehr (die alten Dateien sind auf dem Server weg) und lud sich vor den Augen frisch (`lazy.js`).
- Entscheid: (1) Die neue Version schaltet sich erst ein, wenn die App **2 Minuten** aus dem Blick war; kommt man vorher zurück, wird nichts geladen. (2) Der Service-Worker schaltet sich nur ein, wenn er **kein sichtbares Fenster** der App sieht (`public/update-sw.js`). Bis dahin läuft die App mit dem gespeicherten alten Stand weiter (er liegt voll im Offline-Speicher).
- Folge: Wer die App nur kurz verlässt, sieht nie ein Neuladen; die neue Version kommt bei der nächsten längeren Pause oder beim nächsten Start (ein ganz geschlossener Browser oder eine beendete App übernimmt sie von selbst).
- Nicht belegt: ob Noahs Handy die App zusätzlich wegen knappen Speichers aus dem Speicher wirft. Das lässt sich im Code nicht sehen; die Rückkehr an dieselbe Stelle fängt es ab.
