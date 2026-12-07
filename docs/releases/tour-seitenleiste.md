# Tour in der Seitenleiste, «Schritt n von 5»

PR 2186 · 07.12.2026 · Auftrag: Noah «1-5a» (06.12.2026 23:40), Navigation Punkt 1

### Was ist neu
- Am Computer zeigt die Seitenleiste in einer Tour unter «Touren» die Zeile «‹ Alle Touren», den Namen der Tour und ihre Schritte (Planen, Vorbereiten, Unterwegs, Danach, Auswertung). Der Schritt, auf dem man ist, ist markiert. Das Kopfband der Tour sagt der Seitenleiste, welche Tour und welcher Schritt gezeigt wird (`src/lib/trip/tourside.svelte.js`, `TripBand.svelte`, `SideBar.svelte`).
- Die Leiste unten sagt «Schritt 1 von 5» statt «von 4»: die Auswertung zählt als fünfter Schritt (`stepCount` in `src/lib/tabs.js`; auf den Tourseiten, den Zwischenseiten und der Seite «Tour beendet»). Eine Tour ohne Velo hat vier Schritte.
- Am Handy ändert sich nichts.

### Was fällt weg oder rutscht tiefer
- In einer Tour zeigt die Seitenleiste die neun Seiten von Touren nicht mehr; «‹ Alle Touren» führt dorthin zurück.

### Selbst entschieden
- Die Schrittleiste mit den fünf Kacheln, die Chipreihe und die Pfadzeile bleiben, wie im Entwurf gezeigt.
- Die Seite «Tour-Pfad» zählt weiter vier Phasen («Schritt 2 von 4 · Vorbereiten»); das ist ein anderes Zählen und eine eigene Entscheidung.
- Test `schritte.spec.js` erwartet «von 5» und prüft die Seitenleiste; kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/tour-seitenleiste.md`)
- 07.12.2026: Noah «1-5a» (Punkt 1 «a»).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer eine geplante Tour öffnen: Seitenleiste mit «Alle Touren», Tourname und Schritten, der erste markiert; unten «Schritt 1 von 5».
2. «Vorbereiten» antippen: die Packseite öffnet; «Alle Touren» antippen: die Seitenleiste zeigt die Seiten von Touren.
3. Am Handy: alles wie vorher.
