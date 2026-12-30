<script>
  /**
   * «Fragen ohne Antwort» auf der Seite «Fragen» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8, `docs/decisions/frag-daten-freier.md`):
   * the questions the assistant could not answer (offen.js, only on this device, never in the backup) are offered as one closed
   * line at the end of the page. A tap on a question asks it again in the assistant; the «…» of a question removes it (with Undo).
   * A question the app can answer later leaves the list by itself. Nothing shows while the list is empty.
   */
  import { t, tn } from '../i18n.svelte.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { loadOpen, saveOpen, dropOpen } from './offen.js';

  let openQs = $state(loadOpen());
  function drop(e) {
    const before = openQs;
    openQs = dropOpen(openQs, e.key);
    saveOpen(openQs);
    offerDone(t('Question removed'), () => ((openQs = before), saveOpen(before)));
  }
</script>

{#if openQs.length}
  <details class="of" data-fragen-offen>
    <KlappZeile>{tn(openQs.length, 'One question the app could not answer', '{n} questions the app could not answer')}</KlappZeile>
    <p class="hint">{t('They stay only on this device, not in the backup. Tap one to ask it again; when the app can answer it, it leaves this list by itself.')}</p>
    <ul>
      {#each openQs as e (e.key)}
        <li>
          <ItemMenu name={e.q} verbs={{ remove: () => drop(e) }}>
            <a class="q" href={`#/assistent?von=fragen&q=${encodeURIComponent(e.q)}`} data-fragen-offen-frage>«{e.q}»</a>
          </ItemMenu>
          {#if e.n > 1}<small>{t('asked {n} times', { n: e.n })}</small>{/if}
        </li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  .of {
    border-top: 1px solid var(--line);
  }
  .hint {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: var(--row);
    padding: 2px 0;
  }
  /* the question takes the row, the «…» sits at its right edge, aligned in every row */
  li :global(.im) {
    display: flex;
    width: 100%;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .q {
    flex: 1;
    min-width: 0;
    color: var(--ink);
    text-decoration: none;
    overflow-wrap: break-word;
  }
  .q:hover {
    text-decoration: underline;
  }
  small {
    color: var(--ink-3);
    white-space: nowrap;
  }
</style>
