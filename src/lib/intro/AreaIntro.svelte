<script module>
  // one visit per opening of the page (a re-mount while the page loads is no new visit)
  const counted = new Set();
  let nav = 0;
  if (typeof window !== 'undefined') window.addEventListener('hashchange', () => nav++);
</script>

<script>
  /**
   * «Einstieg» of a place (Noah 15.10.2026 «1a 2a 3a 4a», mockups design/bereich-einstieg A1, A2).
   * Since «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2) it is no longer a card on the page: the content stands first and
   * help has one place, the «?» window (nav/HelpButton → intro/IntroSheet.svelte, or the HintCard when the page has one). This part
   * says which place the page is and counts the visit (the tour is offered in the window on the first two). Words and rules: lib/intro.js.
   * place: a key of INTROS (= the page key in pageinfo.js).
   */
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { INTRO_KEY, INTROS, visit } from '../intro.js';
  import { sayHere } from '../pageinfo/here.svelte.js';

  let { place } = $props();
  $effect(() => (INTROS[place] ? sayHere({ intro: place }) : undefined));
  $effect(() => {
    if (!INTROS[place] || counted.has(`${place}:${nav}`)) return;
    counted.add(`${place}:${nav}`);
    db.transaction('rw', db.settings, async () => {
      const next = visit((await db.settings.get(INTRO_KEY))?.value, place);
      if (next) await putSetting(db, INTRO_KEY, next);
    });
  });
</script>
