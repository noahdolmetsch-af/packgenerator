# Brunnen-Suche fragt selbst nochmals

**Was sich ändert:** Hat die Brunnen-Suche für einen Teil der Tour keine Antwort bekommen, fragt sie beim nächsten Öffnen der Tour selbst nochmals (höchstens alle zehn Minuten), statt nur nach einem Tipp auf «Nochmals suchen».

**Befund (dritter Live-Test mit Noahs Daten, 21.12.2026, nach PR 2598):** Die Zeile sagte «Die App fragt beim nächsten Öffnen der Tour nochmals», die Karte las beim Öffnen aber nur den gespeicherten Stand.

**Was fällt weg:** nichts.

**Selbst entschieden:** Zehn Minuten Abstand, damit überlastete Dienste nicht bei jedem Besuch 19 Fragen bekommen. Eine vollständige Liste fragt weiterhin nie von selbst (Suche erst nach dem ersten Tipp). Seite erklärt sich selbst, nichts überladen, nichts schlechter.

**Prüfschritte:** siehe `src/lib/news/brunnen-nochmals-fragen.js`.
