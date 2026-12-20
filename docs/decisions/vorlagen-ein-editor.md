# Eine Seite für die Vorlage: Bausteine dort ändern, Sportart mitgespeichert

19.12.2026 · Noah «Ja, so umsetzen» und «Ja, Sportart mitspeichern» (Thread «Packvorlagen einfach auffindbar machen»); Vorschlag nach dem Klicktest mit seinen Daten (Claude Doc).

- **Ein Editor:** «Neue Vorlage» (`TemplateNew.svelte`) fragt Name und Sportart und öffnet `TemplateEdit.svelte`. Der 3-Schritte-Assistent fällt weg (er stellte dieselben Fragen wie die Seite einer Vorlage).
- **Sportart:** `tpl.sport` (freiwillig, Sportart-Schlüssel aus `sports.js`) neben `tpl.domain` (Bereich, packt weiter daraus). Ältere Vorlagen haben keins und zeigen ihren Bereich. `templateFrom` nimmt `sportOf(trip)` mit, `bestTemplate` bevorzugt die Vorlage der Sportart (+3). Auswahl und Namen: `src/lib/tpl/kinds.js`.
- **Bausteine in der Vorlage:** Umbenennen, Teile ändern, Löschen und neu machen mit den Funktionen von `gear/assign.js` und den Fenstern der Seite «Bausteine» (`RenameSheet`, `GroupDeleteSheet`); Standard lässt sich nicht löschen. Verworfen: eigene Kopie der Bausteine für die Vorlage (die Bausteine gelten überall, die Seite sagt es).
- **Weitere Bausteine:** ab 9 nicht gewählten Bausteinen liegen sie unter «Weitere Bausteine» (zugeklappt); `tests/e2e/sn-c.spec.js` und `templates.spec.js` öffnen diese Zeile zuerst (Noah-Ja, Tipp-Regel: ein Tipp mehr nur für das Dazunehmen).
- **Nicht jetzt:** Taschen-Setup und Vorlage zusammenführen (nur mit Ja und Backup-Kopie).
