# Keine Fotos auf Heute

08.12.2026 · Auftrag: Noah «anstatt 1 (meist verzerrtes bild) sollen besser mehrere fotos nebeneinander. oder anderer vorschlag? sieht live echt schlecht aus. mobile und computer unterschiedlich», dann «keine fotos»

- **Befund:** Der Streifen auf Heute (`PhotoGreeting`, Paket P «Fotoalbum» 19.10.2026) schnitt ein Foto flach zu (150 px hoch, `object-fit: cover`), am Computer als breiter Streifen, am Handy anders; es sah live schlecht aus.
- **Entscheid:** Heute zeigt keine Fotos mehr (Option c). Der Baustein `Fotogruss` und `PhotoGreeting.svelte` sind weg; der Schalter «Foto auf Heute» (Ich › Was mir gut tut › Fotoalbum und im Fotoalbum selbst) und der Schalter «Auf Heute zeigen» im Foto-Fenster ebenso. Die Fotos bleiben im Fotoalbum und im Rückblick der Tour.
- **Daten:** unverändert. Die Felder `greet` an Albumfotos und die Einstellung `album` bleiben in der Datenbank und im Backup liegen, werden aber nicht mehr gelesen.
- **Verworfen:** mehrere Fotos nebeneinander und ein anderer Vorschlag (Noah «keine fotos»).
