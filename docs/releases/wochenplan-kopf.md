# Wochenplan: Jahreszeit und Rückgängig in der Zielkarte

PR NNNN · 06.12.2026 · Auftrag: Noah «2a» (06.12.2026 21:07)

### Was ist neu
- Auf `#/flow/wochenplan` stehen «Winter / Sommer» und «Rückgängig» jetzt in der Karte «Ziel pro Woche» (`src/pages/flow/Wochenplan.svelte`). Über den Karten bleibt nur die Wahl «Ziel und Einheiten | Standardwoche». Der Hinweis zur Beispielwoche der anderen Jahreszeit steht dort mit.

### Was fällt weg oder rutscht tiefer
- Die Zeile mit «Winter | Sommer» und «Rückgängig» über den Karten fällt weg. «Rückgängig» nimmt weiterhin auch Änderungen an der Standardwoche zurück; die Taste steht in der Zielkarte unter der Standardwoche.

### Selbst entschieden
- «Rückgängig» sitzt rechts neben dem Kartentitel, «Winter | Sommer» darunter, damit die Karte auch am Handy in einer Spalte bleibt.
- Die Statuszeile (`data-wp-msg`) bleibt, wo sie ist.

### Entscheide (eigene Datei `docs/decisions/wochenplan-kopf.md`)
- 06.12.2026: Noah «2a».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Woche › Training › Wochenplan: über den Karten nur «Ziel und Einheiten | Standardwoche»; in der Karte «Ziel pro Woche» oben «Rückgängig» und «Winter | Sommer».
2. Ziel um eine Stunde ändern, in der Karte «Rückgängig» tippen: Stunden zurück. «Sommer» wählen: Hinweis zur Beispielwoche in der Karte.
