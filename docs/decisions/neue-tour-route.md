# Neue Tour: Route unter der Sportart

- 05.12.2026, Noah: «neue skitour intelligenter … wir haben routenvorschläge von sac etc in der app. dies sollten wir dem nutzer besser verfügbar machen beim planen einer tour» und «analysiere für skitour und für fahrrad (mtb routenvorschläge von schweizmobil etc)». Danach «1a 2a 3a 4a 5a» auf den Entwurf:
  1. **1a** Der Block «Route» steht direkt unter «Sportart»; die Zeile «Mit einer Route beginnen?» oben fällt weg, «Was hast du vor?» rutscht darunter.
  2. **2a** Drei Vorschläge mit Gründen, dazu «weitere zeigen», «Meine Routen» (Reiter) und «Alle Vorschläge mit Filtern ›».
  3. **3a** «Diese Route nehmen» füllt Name, Tag, Tage und Route ins Fenster; die Tour macht weiterhin «Tour erstellen».
  4. **4a** Routen je Sportart: Cross Country = viel Singletrail, Gravel = ungeteert, Downhill = Abfahrt oder fast nur bergab, Bikepacking = mehrere Tage, Fahrrad = alle.
  5. **5a** Derselbe Block und dieselbe Bedienung für alle Sportarten (`src/lib/routen/RouteBlock.svelte`); bei Skitouren liefert der Skitouren-Thread die SAC-Zeilen.
- Umgesetzt für die Velo-Sportarten (`VeloRouten.svelte`, `sportroutes.js`). Gemeinsames Laden der Daten in `laden.js` (auch «Route finden»).
