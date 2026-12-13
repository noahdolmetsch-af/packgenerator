# Ladebild hängt, laufende Sitzung sagt es

13.12.2026 · Auftrag: Noah (Thread «Meditation mit YouTube-Playlist ausbauen»), Reparatur vor den neuen Wünschen.

- Ursache des grauen Bildes: die App wurde beim Wechsel zu Claude und zurück im Hintergrund neu geladen (neue Version, `swupdate.js` schaltet sie nach 2 Minuten im Hintergrund ein) oder vom Handy beendet; das Laden blieb hängen, und das graue Startbild (`#boot`) wird erst nach dem Zeichnen der App entfernt. Von Hand neu laden half, die laufende Sitzung blieb erhalten (Zeit steckt im Gerät, `flow.timer`).
- Entscheid (Thread, Kleinigkeit): ein Wächter am Ende von `index.html`: bleibt `#boot` 10 Sekunden im Blick stehen, lädt die Seite einmal neu, danach frisch (App-Kopie weg, wie «Neu laden»), danach nicht mehr (höchstens zwei Versuche in drei Minuten, `sessionStorage` `pg.bootWatch`). Verborgene Zeit zählt nicht.
- Auf der Meditationsseite sagt eine laufende Sitzung «läuft gerade» (Kopf) und «läuft seit 06:56» (unter dem Knopf) statt «heute noch offen» und der letzten Sitzung von gestern.
