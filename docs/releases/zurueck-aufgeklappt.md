# Zurück bringt aufgeklappte Teile zurück

06.12.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)

## Was ist neu
- Hast du auf einer Seite einen Teil aufgeklappt (zum Beispiel «Mehr» auf Ich), öffnest eine andere Seite und gehst zurück, ist der Teil wieder aufgeklappt, nicht zugeklappt (`src/lib/nav/uimem.js`).
- Ein neuer Link vorwärts zeigt die Seite weiterhin wie neu gebaut.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Es zählen nur Teile im Inhalt der Seite, keine Menüs und Fenster: ein Menü, das eine Seite geöffnet hat, soll nicht wieder aufspringen.
- Gemerkt wird nur auf diesem Gerät und nur für die laufende Sitzung (Sitzungsspeicher), nicht im Backup.
- Reiter und Filter in der Adresse kamen schon zurück; Filter, die nur im Zustand einer Seite liegen, sind nicht allgemein gemerkt (geht Seite für Seite).
- Selbstprüfung (Vision): erklärt sich selbst (der Teil ist so, wie man ihn liess), nichts überladen (keine neue Anzeige), nichts schlechter (ein Tipp auf den Teil klappt ihn weiter nach Wunsch auf und zu).
- Nichts Sichtbares gebaut, nur der Zustand nach «Zurück»: keine Bilder.

## Entscheide
- 06.12.2026: aufgeklappte Teile pro Seite mitmerken (`docs/decisions/zurueck-aufgeklappt.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte
1. Auf Ich unten «Mehr» aufklappen, «Was ist neu» öffnen, «Zurück»: «Mehr» ist noch offen.
2. Dieselbe Seite über das Menü neu öffnen: «Mehr» ist wieder zu.
