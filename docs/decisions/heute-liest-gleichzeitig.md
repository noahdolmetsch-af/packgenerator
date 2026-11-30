# Heute liest seine Speicher in einem Zug

30.11.2026 · Auftrag: Noah «Tempo-Pakete … fortfahren», «zuerst die Absprache mit dem Heute-Thread suchen» (Thread «App doppelt so schnell machen»)

- Auf Heute werden die `liveQuery`-Speicher, auf die `ready` wartet, nie mit `&&` hintereinander gelesen (`!!$a && !!$b`): ein Speicher wird erst abonniert, wenn er zum ersten Mal gelesen wird, und das `&&` verschiebt das hinter die Antwort des vorigen. Neu: `[$a, $b, …].every(Boolean)`.
- Absprache mit dem Thread «Heute in Bausteine aufteilen» (30.11. 19:21): `ready` aufteilen ist für ihn ok (genau der Zweck der Bausteine), wenn Reihenfolge und Lücken stabil bleiben (Platz vorab reservieren) und der Heute-Wächter sowie `home-0460.spec.js` weiter auf den fertigen Zustand warten; kein Umbau dort in Arbeit, auf main aufsetzen.
