# Szenarien, Paket 2: Energie je Tempo

17.12.2026 · Noah 17.12. 06:18 («Gross: Szenarien vergleichen»), Fortsetzung von `docs/decisions/szenarien-tempo.md`.

- In der Tabelle «Drei Tempi nebeneinander» kommen zwei Zeilen dazu: «Du verbrauchst (kcal)» und «Du isst (kcal)» (kcal für das ganze Rennen, gerundet), gerechnet mit der einen Energie-Regel (`energyFor` in `src/lib/energie.js`) über die Fahrstunden des jeweiligen Tempos, mit deinem Gewicht und deinen Werten unter Verpflegung.
- Gewicht: Das Schlafzeug hängt nicht vom Tempo ab, sondern von der Art zu schlafen. Es steht schon nebeneinander unter «Hotel, Misch oder Zelt?». Darum keine eigene Gewichtszeile je Tempo; ein Satz unter der Tabelle sagt das.
- Schlaf steht seit Paket 1 in der Tabelle (Schlaf gesamt).
- Nichts gespeichert, keine neue Datenform.
