# Eine halb gelieferte Nacht löst keinen Ruhetag aus

17.12.2026 · Noah (Bilder 07:06 und 07:08): Fitbit zeigt 6 h 35 (22:50–05:47); die App zeigte um 06:08 erst 2.9 h und sperrte mit «Ruhetag» alle Touren. «Eine unvollständige Nacht darf keinen Ruhetag auslösen und Touren nicht sperren.»

- Ursache: Fitbit liefert eine Nacht am Morgen manchmal erst zum Teil; die App rechnete mit der halben Nacht (zusammen mit einem tiefen HFV-Wert gab das «Ruhetag»).
- Entscheid (selbst, Kleinigkeit, `src/lib/schlaf-vorlaeufig.js`): der Schlaf von heute zählt vor 11 Uhr nicht, solange er unter 5 h liegt. Das gilt an den drei Stellen, die daraus etwas ableiten (`recoveryParts` in `form.js`, `recoveryHint`, `bereit.js`). Gezeigt wird er immer, mit dem Satz «Die Nacht ist vielleicht noch nicht ganz da».
- Preis: eine wirklich sehr kurze Nacht wird bis 11 Uhr nicht als Grund für einen ruhigen Tag gezählt. Die App schlägt nur vor, nichts wird gesperrt; ab 11 Uhr zählt sie wie jede andere. Grenzen (5 h, 11 Uhr) stehen als Konstanten und sind leicht zu ändern.
