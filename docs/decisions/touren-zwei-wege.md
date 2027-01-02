# Touren beginnt mit zwei grossen Wegen

02.01.2027 · Noah «1-5a» 04:47 (Skizze «Tourenplanung: der ideale Ablauf», Frage 1a); Thread «Touren-Start mit zwei grossen Wegen bauen»

**Entscheid:** Die Seite Touren (`#/trips`) öffnet mit zwei grossen Wegen direkt unter dem Titel: «Neue Tour» (ich weiss, was ich will) und «Vorschläge» (zeig mir etwas). Das sind die ersten zwei der drei Türen der Skizze; die dritte («Ich habe schon etwas»: Link, GPX, Vorlage) bleibt im Fenster «Neue Tour» unter «Schneller starten» und «Mehr Wege ›».

**Umsetzung:** `src/lib/touren/ZweiWege.svelte`. Der Knopf «Neue Tour» behält seine Kennung `data-plan-new` und öffnet dasselbe Fenster (`openNew('list')`); «Vorschläge» ist ein Link auf `#/trips/vorschlaege` (den Bereich baut der Thread «Alle Tourenvorschläge unter ein Dach bringen»). Der Knopf «Neue Tour» im Kopf von «Geplant» fällt weg (ein Weg je Ziel, nichts doppelt). Auf einer Seite ohne Touren steht in der leeren Karte zusätzlich «Oder Vorschläge ansehen».

**Bewusst nicht geändert:** die stillen Links im Kopf («Rennen ›», «Unterwegs ›», «Route finden ›», «Tour aus komoot»). «Route finden ›» öffnet das Fenster mit deinen eigenen Routen und dem Import und ist darum nicht dasselbe wie «Vorschläge»; ob es in den Weg «Ich habe schon etwas» wandern soll, kommt als Frage an Noah.
