# Schritt der Tour-Seitenleiste ist «aktueller Schritt»

08.12.2026 · Auftrag: Reparatur nach PR 2198 (Menü-Umbau); `nav.spec.js` fand «Preparing» als aktuelle Seite in der Seitenleiste.

- **Entscheid:** Der markierte Schritt in der Tour-Seitenleiste trägt `aria-current="step"`; `page` bleibt für den Ort und die Seite.
- **Grund:** Ein Schritt (Planen, Vorbereiten …) ist nicht der Ort, in dem man ist; Hilfsmittel und Tests lesen so «Touren» als aktuellen Ort, wie vorher.
