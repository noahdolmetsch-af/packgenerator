# Als Stapel packen, Gewicht am Velo

PR #2510 · 19.12.2026 · Auftrag: Noah «1-5a» (Thread «User Experience mutiger und unkonventioneller machen»)

## Was ist neu
- Am Packtag (Touren › eine Tour › Vorbereiten) der Knopf «Als Stapel packen»: die offenen Teile als Kartenstapel. Nach rechts wischen in die Tasche, nach links bleibt es zu Hause (der Rückblick fragt danach), nach oben in eine andere Tasche. Knöpfe und Pfeiltasten tun dasselbe, Rückgängig oben holt die letzte Karte zurück.
- Das gezeichnete Velo am Packtag zeigt unter jeder Tasche ihr Gewicht (derselbe Text wie in ihrer Zeile darunter) und darunter den Anteil vorne und hinten.
- Ich › Darstellung hat die neue Gruppe «Zum Ausprobieren» mit beiden Schaltern (an).

## Was fällt weg oder rutscht tiefer
- nichts. Die Taschen, das Abhaken in der Liste und das Wischen einer Zeile nach rechts bleiben wie sie sind.

## Selbst entschieden
- Der Stapel steht am Packtag, nicht auf «Planen»: dort wird abgehakt, und «nach links» nimmt ein Teil von der Liste wie die bestehende Entfernen-Funktion (mit Rückgängig, der Rückblick fragt nach).
- Gewicht am Velo als Text der Taschenzeile (`kgOf`/`kgText` in `PackDay.svelte`), damit Bild und Zeile nie zwei Zahlen sagen; vorne/hinten aus `axleSplit` (die eine Stelle dieser Zahl, wie auf «Planen»).
- Prüfung selbsterklärend: der Stapel erklärt die drei Richtungen unter den Knöpfen in einem Satz; überladen: ein Knopf mehr in der Zeile über dem Velo, sonst nichts; schlechter: nichts, alles ausschaltbar.
- Fertig-Regel: Seite (`features.js` f.packstack, f.bikeweights mit Handbuch), Absprung (Knopf auf der Seite selbst), Gut zu wissen (`wissen/packen.js`), leerer Zustand (Stapel ohne offene Teile sagt «Alles ist drin.» und führt zurück), nächster Schritt («Fertig» zurück zu Taschen und Startcheck), App-Stand-Zeile.

## Entscheide (eigene Datei `docs/decisions/ux-mutiger.md`)
- 19.12.2026: Noah «1-5a»: Packen zuerst, jede Idee zuerst zum Ausprobieren mit Schalter, Sag's einfach ins Suchfeld, Heutebild ersetzt Zahlenzeile, Geschichte und «Immer so?» melden sich selbst.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Mutiger bedienen»: Schritt 1 von 5 (Packen). Danach «Sag's einfach» (nach dem Such-Umbau), Heutebild, Wochen-Geschichte, «Immer so?».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour am Packtag öffnen (Vorbereiten), «Als Stapel packen» antippen: eine Karte nach rechts, eine nach links wischen, oben Rückgängig: die zweite Karte kommt zurück.
2. Stapel schliessen: unter jeder Tasche am Velo steht ihr Gewicht wie in der Zeile darunter, vorne und hinten ergeben 100 %.
3. Ich › Darstellung › Zum Ausprobieren: «Als Stapel packen» aus, der Knopf am Packtag ist weg.
