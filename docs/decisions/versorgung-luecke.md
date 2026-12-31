# Strecke ohne Versorgung: Wasser nötig gegen Flaschen

31.12.2026 · Auftrag: Noah «4d» (29.12.2026, «jetzt» am 31.12.2026; Thread «Verpflegung entlang der Rennstrecke zeigen»; Vorgeschichte in `docs/decisions/versorgung-tour-karte.md`)

- Noah «4d»: eine Lücke ohne Wasser, Laden oder Tankstelle soll mit «Wasser nötig» gegen die Flaschen genannt und im Höhenprofil gefärbt werden (Verpflegungsplan + Velo).
- Eine Rechnung für Karte und Profil: `supplyGaps` in `src/lib/orte/versorgung-luecke.js`; die Karte (`RoutePois.svelte`) sagt sie in Worten und gibt die Liste über `ongaps` an die Tour-Karte, die sie dem Profil (`ProfileStrip.svelte`, Prop `gaps`) gibt. So können beide nicht auseinanderlaufen (Regel «Neue Zahl nur an der gemeinsamen Stelle»).
- Auffüllorte: Brunnen (zählt immer), Läden und Tankstellen (zählen nicht, wenn sie bei der geplanten Ankunft zu sind; unbekannte Öffnungszeiten zählen). Restaurants und Cafés zählen nicht (Noahs Worte: Wasser, Laden, Tankstelle). Strecken ab `DRY_MIN_KM` = 15 km.
- Wasser nötig = Fahrzeit der Strecke (Tempo der Tour, Höhenmeter) mal Liter je Stunde des Verpflegungsplans (`waterLh`: kühl bis heiss, mehr bei steilem Anstieg; ohne Vorhersage wie dort etwa 20 °C). Flaschen = Zahl mal Liter des Verpflegungsplans, auch die eigenen Zahlen einer Tour. Stufen wie beim Live-«Nächstes Wasser»: reicht (Reserve ab einem Viertel), knapp, reicht nicht.
- Selbst entschieden: das Velo (Flaschenhalter) bestimmt die Flaschenzahl nicht; der Verpflegungsplan ist die eine Stelle dafür, und Flaschen gehen auch in Trikottaschen oder den Rucksack. Wenn Noah es anders will, ist es eine eigene Frage.
- Selbst entschieden: im Profil ist nur «reicht nicht» rot; die Karte nennt «knapp» im Text. Die Farbenzeile unter dem Profil erklärt die Bänder.
- Verworfen: die Warnung im Verpflegungsplan nochmals dazubauen (er warnt schon bei Flaschen, die zu klein sind, aus denselben Zahlen); eine eigene Seite für Lücken (Noahs Wahl war die bestehende Karte und das Profil).
