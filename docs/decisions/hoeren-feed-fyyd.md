# Podcasts: ältere Folgen aus dem Feed und fyyd

- **21.12.2026 22:10, Noah (Karten zu «mehr Folgen und mehr Quellen», `docs/decisions/hoeren-mehr-podcasts.md`):** Podcasts-Folgen «Dazu alle Folgen per RSS», Podcast-Quellen «Dazu fyyd (deutsch)».
- **Umsetzung (selbst entschieden):** eine neue Aktion im bestehenden Server `api/lake.js` (keine neue Funktion, Vercel erlaubt zwölf): `?action=feed&id=<Apple-Nummer>` liest den Feed, dessen Adresse der Server bei Apple holt; `?action=fyyd&q=…` und `?action=fyyd&id=…&page=…` fragen fyyd.de. Ohne Schlüssel, ohne Kosten, Tagesgrenzen und 6 Stunden Cache.
- **fyyd-Sendungen ohne Stern**, weil die Favoriten-Sendungen bei Apple nachgefragt werden.
