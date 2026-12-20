# Hören: Video-Vorschläge von YouTube

- **20.12.2026, Noah «ja youtube schlüssel und mehr ideen hören»:** Video-Vorschläge mit einem eigenen, kostenlosen YouTube-Schlüssel. Der Schlüssel liegt nur in Vercel «packgen» (`YOUTUBE_API_KEY`), nie im Repo oder Chat; Google-Projekt ohne Zahlungskonto (nichts darf Geld kosten).
- **20.12.2026, «1a danach b … 3a»:** zuerst «Für die Fahrt» und «Offline hören», danach die Videos (b); Videos im Reiter Videos, an der Tour und bei der Velopflege (3a).
- Umsetzung: `api/_lib/youtube.js`, `api/lake.js?action=youtube` (12-Funktionen-Grenze von Vercel), `src/lib/hoeren/yt-api.js`, `ytthemen.js`, `YtVorschlag.svelte`, Reiter `VideoTab.svelte`.
