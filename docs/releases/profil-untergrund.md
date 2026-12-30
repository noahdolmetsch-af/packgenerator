# Das Profil zeigt den Untergrund

**Was sich ändert (Noah 29.12.2026 «1a 2a 3a 4a 5a», hier 3; best practice wie komoot):**
- Unter dem Höhenprofil einer eigenen Tour (Planen › Strecke) liegt ein schmaler Streifen mit dem Untergrund: grau befestigt, orange Schotter oder Weg, grün Singletrail, leer wo die Karte keinen Weg kennt. Er folgt dem Zoom des Profils.
- Darunter steht eine Zeile: «Untergrund: 78 % befestigt · 22 % Schotter oder Weg» (Singletrail nur, wenn es welchen hat). Gezoomt heisst sie «Untergrund dieses Stücks». Kennt die Karte weniger als 90 % der Strecke, steht «bekannt für … % der Strecke» dabei.
- Die Wege werden in derselben Frage wie die Brunnen geholt, Stück für Stück (15 km), also ohne zusätzliche Fragen an die Kartendienste. Pro 100 m ein Buchstabe, gespeichert mit der Brunnenliste (`route/pois.js` `groundOf`, `pieceRanges`).
- Die Anteile rechnet nur noch eine Stelle: `groundParts` in `vorschlaege/osmtour.js`. Die Tourenvorschläge (`technikOf`) nutzen sie jetzt auch.

**Was fällt weg:** nichts.

**Selbst entschieden:**
- Eine Tour, deren Brunnen schon vorher gesucht wurden, fragt beim nächsten Öffnen einmal von selbst nochmals (nur online, höchstens alle 10 Minuten), damit der Streifen kommt. Danach steht die Antwort wie bisher auf dem Gerät.
- Das Band «längste Strecke ohne Brunnen» ist jetzt gestreift, damit es nicht mit dem orangen Schotter-Streifen direkt darunter verwechselt wird.
- Die Farben sind dieselben wie im Untergrund-Streifen der Tourenvorschläge.
- Die Seite erklärt sich selbst (die Zeile nennt die Farben), nichts ist überladen, nichts ist schlechter.

**Prüfschritte:** siehe `src/lib/news/profil-untergrund.js`.
