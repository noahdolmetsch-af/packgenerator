# Weiterhören auf Heute

31.12.2026 · Auftrag: Noah «a» (Thread «Hören-Bereich mit impeccable testen»), Antwort auf die Frage «Was als Nächstes?».

- **Entscheid:** Auf Heute steht eine ruhige Zeile «Weiterhören» mit Titel, Sendung (bei einem Buch der Buchtitel), «Noch 30 min» und einem runden Play-/Pause-Knopf. Sie steht oben im Grussband (Baustein `HoerenWeiterBlock`, nach der Frage des Moments, vor «Letzte Aktivität»), nicht bei «Weiter, wo du warst», das bei vollem Heute erst weit unten steht. Keine neue Kachel.
- **Wann:** nur bei einer angefangenen Folge oder einem Kapitel, zuletzt in den letzten 14 Tagen gehört, nicht zu Ende gehört. Sender und Klänge haben keine Stelle und kommen nicht vor. Läuft etwas im Player, zeigt die Zeile das (mit Pause).
- **Heute nicht mehr:** blendet die Zeile für diesen Tag und dieses Gerät aus (gleiche Art wie bei «Weiter, wo du warst», eigener Schlüssel im Gerät).
- **Jede Sache nur einmal:** Solange die Zeile auf Heute steht, bleibt die kleine Player-Leiste dort weg; auf allen anderen Seiten bleibt sie wie bisher (24 Stunden).
- **Verworfen:** eigene Kachel oben auf Heute (Content first), Zeile auch für Sender (keine Stelle zum Weitermachen).
- **Neben «Heute hören»:** Die Zeile «Heute hören» (`HoerenZeile`) schlägt eine neue Folge vor, «Weiterhören» setzt die angefangene fort; beide bleiben, sie haben verschiedene Aufgaben.
