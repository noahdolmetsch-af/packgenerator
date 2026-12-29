# Ein Helm wird nur gegen einen Helm getauscht

PR folgt · 29.12.2026 · Auftrag: Noah «impeccable für kleider … und das dazugehörige packen von kleidern auf einer tour» (Thread «Kleider packen mit impeccable testen»)

## Was ist neu
- «Helm tauschen» (Packliste › Am Körper) bot «Chäppli Decathlon schwarz dick» an, weil die App Helm und Kappe als dasselbe Teil für «Kopf · Aussen» ansah. Jetzt bietet `swapChoices` (`src/lib/swap.js`) für einen Helm nur Helme an und für eine Kappe oder einen Buff nie einen Helm. Ein Helm ist ein Name mit «Helm» oder «Helmet», auch Velohelm und Skihelm (`isHelmet`, `src/lib/wardrobe.js`); eine «Unterhelmkappe» ist keiner.
- Befund aus dem Impeccable-Test Kleider vom 29.12.2026 (Bericht `notes/impeccable-kleider-2026-12-29/bericht.md`, F3).

## Was fällt weg oder rutscht tiefer
- nichts. Die Anprobe (`wardrobe-tryon.js`) wählt die Teile für die Zwiebel selbst und ist nicht berührt.

## Selbst entschieden
- Reparatur ohne Frage (Noah 21.12.2026 «4a»: Reparaturen ohne Frage, Sicherheit). Es steht nichts Neues auf der Seite; die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/helm-nur-gegen-helm.md`)
- 29.12.2026: Ein Helm ist Sicherheitsausrüstung und wird nur gegen einen Helm getauscht.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung
