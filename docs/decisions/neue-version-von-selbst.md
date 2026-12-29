# Die neueste Version lädt von selbst, an drei ruhigen Stellen

29.12.2026 · Auftrag: Noah (Thread «Neue Version immer automatisch laden»): «neuste Versionen sollen immer automatisch geladen werden (oftmals wird unter ich, Hilfe, Version erkannt dass neue Version gibt aber diese wird nicht automatisch geladen)».

Baut auf `neue-version-im-hintergrund.md` (27.11.2026) und `zurueck-stelle-neuladen.md` (30.11.2026) auf; die Regel «eine Seite in Benutzung wird nie neu geladen» bleibt.

- Ursache (aus dem Code, nicht auf Noahs Handy nachgestellt): Die neue Version wird gespeichert und wartet. Eingeschaltet wurde sie nur, wenn die App 2 Minuten aus dem Blick war, per Zeitgeber der versteckten Seite. Ein Handy friert diesen Zeitgeber ein, die Version kam also nie dran. Und die Zeile in Ich › Hilfe › Version sagte «die neue Version wird geladen …», fragte aber nur nach der Version, ohne sie einzuschalten.
- Entscheid: Drei ruhige Stellen, an denen nichts verloren geht: (1) beim Start mit einer gespeicherten neuen Version, (2) bei der Rückkehr nach einer Pause von mindestens 2 Minuten (mit der Uhr gemessen), solange in den ersten 20 Sekunden nichts angetippt wurde, (3) in Ich › Hilfe › Version, wo die Person die Version ansieht. Dort fällt sie notfalls auf «frisch aus dem Internet laden» zurück (einmal pro Version).
- Nicht geändert: nie während einer Aufzeichnung, nie unter einem zweiten sichtbaren Fenster, eine Seite in Benutzung wird nicht neu geladen. Die Pause von 2 Minuten bleibt (Frage an Noah, ob sie kürzer werden soll, steht im Release).
