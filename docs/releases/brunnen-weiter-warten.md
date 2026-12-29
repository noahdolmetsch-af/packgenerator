# Brunnen-Suche gibt weniger Stücke der Strecke auf

**Was sich ändert:** `askOverpass` (in `route/pois.js`) fragt in bis zu drei Runden. Haben alle offenen Dienste mit «busy» geantwortet und hat einer eine kurze Wartezeit genannt (bis `SHORT_MS`, 30 s), wartet die App diese ab und fragt den Dienst, der zuerst wieder frei ist. Nennt kein Dienst eine kurze Wartezeit, bleibt alles wie bisher: Das Stück zählt als ohne Antwort.

**Befund (Live-Test 29.12.2026 mit Noahs Daten, Live 0.1976, Antworten nachgespielt, jede zweite «wait 10 seconds»):** 8 von 19 Stücken auf La Gloria blieben ohne Antwort (123 von 291 km). Der Grund: Die noch offenen Dienste sagten ebenfalls «warte», und die App gab das Stück auf, obwohl ein Dienst nach wenigen Sekunden wieder frei war.

**Was fällt weg:** nichts. Es gibt keine sichtbare Änderung, nur weniger Lücken.

**Selbst entschieden:** Das ist eine Reparatur innerhalb von Noahs Auftrag «nochmals testen». Höchstens drei Runden pro Stück, und jede Frage kommt erst nach der Wartezeit, die der Dienst genannt hat.

**Prüfschritte:** siehe `src/lib/news/brunnen-weiter-warten.js`.
