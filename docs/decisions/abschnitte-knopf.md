# Navigation verbessern: Knopf «Abschnitte» auf langen Seiten

07.12.2026 · Auftrag: Noah «1-5a» (Thread «Navigation der App verbessern»), Idee 5; die fünf Wahlen stehen in `docs/decisions/ich-chips-oben.md`

- **Gebaut:** Ein kleiner Knopf «Abschnitte ▾» erscheint, sobald man anderthalb Bildschirme gescrollt hat (Heute, Velos, Tour-Seite). Er öffnet ein Fenster mit den Teilen der Seite; ein Tipp springt hin, «Nach oben» steht fest in der Fusszeile. Eine gemeinsame Stelle: `src/lib/ui/Abschnitte.svelte`; jede Seite gibt nur ihre Liste (`sections`).
- **Warum nicht oben:** Content first (`CLAUDE.md`): beim Ankommen steht nichts Neues über dem Inhalt. Der Knopf ist fest unter der Kopfzeile rechts, nimmt keinen Platz in der Seite und trifft weder die Leiste unten noch «Nach oben» noch «Verbessern».
- **Tour-Seite:** Sie hat schon die Chipzeile «Auf dieser Seite»; der Knopf nimmt dieselben Sprungmarken (`jumps`) und denselben Sprung (`jump`), erscheint aber erst beim Scrollen, wenn die Chipzeile nicht mehr zu sehen ist.
- **Verworfen:** ein zweiter schwebender Kreis (zu viele Kreise am Handy); eine Sprungzeile oben auf Heute (Content first).
