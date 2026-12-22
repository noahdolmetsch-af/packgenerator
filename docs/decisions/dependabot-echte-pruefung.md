# Dependabot-Update geht erst nach der echten Prüfung online

- 22.12.2026, Noah «Dependapot verbessern» (Antwort auf die Frage des Koordinators, Variante a «Das Update geht erst online, wenn die echten Tests grün sind»; Ausgangslage: Dependabot-PR 2631 hob Playwright auf 1.66.1 und kam 18 Sekunden nach dem Anlegen in main, main war rot).
- Ursache: Dependabot setzt gleich nach dem Anlegen Etiketten. Jedes Etikett startet einen «labeled»-Lauf von `deploy.yml`, dessen Jobs `build` und `e2e (desktop)` mit Absicht übersprungen sind. Ein übersprungener Check zählt für das Ruleset «main» als erfüllt, und `gh pr merge --auto` mergte sofort.
- Entscheid: `.github/workflows/dependabot-automerge.yml` mergt nicht mehr mit `--auto`, sondern fragt die Check-Läufe des Kopf-Commits ab. `build` und `e2e (desktop)` brauchen je einen Lauf mit «success» (übersprungen zählt nicht); ein roter echter Lauf stoppt, der PR bleibt offen. Erst dann `gh pr merge --merge` und `deploy.yml` auf main. `e2e (phone)` wird nicht verlangt (Dependabot-PRs haben kein Etikett «ok», wie bisher).
- Verworfen: Auto-Merge ganz ausschalten (b), so lassen (c).
