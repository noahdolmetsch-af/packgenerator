<script module>
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { CARDS_KEY, openMapOf } from './kartenzeile.js';

  // two taps at once (a spot that opens every folded card) must not overwrite each other's choice: one write after the other
  let chain = Promise.resolve();

  /** Open or fold a card by its id from outside (a jump chip, an address that names its part). One write after the other. */
  export function setCardOpen(id, on) {
    chain = chain.then(async () => {
      const cur = openMapOf((await db.settings.get(CARDS_KEY))?.value);
      cur[id] = on;
      await putSetting(db, CARDS_KEY, cur);
    }).catch(() => {});
    return chain;
  }

  /** Open cards for this visit only (an address that names a part): returns a function that puts the cards back as they were
   *  (a card that had no choice of its own gets none again). Nothing stays open after the person leaves the page. */
  export async function openCardsForVisit(ids) {
    const before = {};
    await chain;
    const cur = openMapOf((await db.settings.get(CARDS_KEY))?.value);
    for (const id of ids) before[id] = Object.prototype.hasOwnProperty.call(cur, id) ? cur[id] : undefined;
    for (const id of ids) await setCardOpen(id, true);
    return () => {
      chain = chain.then(async () => {
        const now = openMapOf((await db.settings.get(CARDS_KEY))?.value);
        for (const id of ids) {
          if (before[id] === undefined) delete now[id];
          else now[id] = before[id];
        }
        await putSetting(db, CARDS_KEY, now);
      }).catch(() => {});
      return chain;
    };
  }
</script>

<script>
  /**
   * Durchklick Etappe 2, Frage 1a (Noah 05.11.2026): wraps a card that may start as one line on a phone («Belongs to …»,
   * «All here»). Folded: a framed line with the card's name and «Open the card». Open: the card and, on the pages that start
   * folded, a quiet «Fold the card». The choice is kept per card id in the settings. Rules: kartenzeile.js.
   */
  import { liveQuery } from 'dexie';
  import { ChevronDown, ChevronUp } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import { START_FOLDED, cardFolded } from './kartenzeile.js';

  // always: the card starts as one line on every screen («Alles hier» at the end of a page, Hilfen neu 1b), not only on a phone
  // hint: a quiet second line under the name; keep: the line also shows on a phone held sideways (a page whose cards are all folded needs it)
  // keepMounted: the card stays in the page while it is folded (hidden, not removed), for a card whose parts the page needs even when it is closed (a timetable or a place to sleep that «Plan the tour» reads)
  // arrow: the folded line shows an arrow instead of the word «Open the card» (the word stays for a screen reader); for a page whose folds carry a long hint line
  let { id, label = '', hint = '', count = 0, always = false, keep = false, keepMounted = false, arrow = false, children } = $props();
  const mapQ = liveQuery(async () => openMapOf((await db.settings.get(CARDS_KEY))?.value));
  const first = $derived(START_FOLDED.includes(id));
  // the browser tests set __pgCardsOpen (tests/e2e/clock.js) so that a spec that does not look at the cards finds them open as before
  const onPhone = $derived(phone.matches && !globalThis.__pgCardsOpen);
  const asLine = $derived(always ? !globalThis.__pgCardsOpen : onPhone);
  const folded = $derived($mapQ ? cardFolded($mapQ, id, asLine) : false);

  const setOpen = (on) => setCardOpen(id, on);
</script>

{#if $mapQ}
  {#if folded}
    <button type="button" class="cf-line" class:keep class:arrow onclick={() => setOpen(true)} data-card-line={id}>
      <span class="cf-name"><span class="cf-lab">{label}{#if count}{" "}<span class="num">{count}</span>{/if}</span>{#if hint}<small class="cf-hint">{hint}</small>{/if}</span><span class="cf-open" class:cf-sr={arrow}>{t('Open the card')}</span><ChevronDown size={16} aria-hidden="true" />
    </button>
  {/if}
  {#if keepMounted}
    <div hidden={folded}>{@render children()}</div>
  {:else if !folded}
    {@render children()}
  {/if}
  {#if !folded && first && asLine}
    <button type="button" class="cf-fold" onclick={() => setOpen(false)} data-card-fold={id}><ChevronUp size={16} aria-hidden="true" />{t('Fold the card')}</button>
  {/if}
{/if}

<style>
  .cf-line,
  .cf-fold {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  /* the folded line looks like the one of «What you can do here»: framed and with a word, so it is not taken for a leftover */
  .cf-line {
    width: 100%;
    min-width: 0; /* behind the title the line sits in the title block (a flex item): it must not widen it */
    max-width: 100%;
    contain: inline-size; /* its text (nowrap) is not counted when the title block is sized */
    margin: 0 0 8px;
    padding: 0 12px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .cf-name {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cf-line.arrow .cf-name {
    padding-inline-end: 8px;
  }
  .cf-lab {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* a quiet second line: what the card is about, so the closed line still says something (Auswerten › Woche) */
  .cf-hint {
    /* the second line wraps instead of being cut off at a narrow phone (Notentest 06.12.2026: 239 px in 230) */
    white-space: normal;
    overflow-wrap: break-word;
    color: var(--ink-3, var(--ink-2));
    font: 400 var(--fs-small) var(--font-body);
  }
  .cf-open {
    color: var(--hi);
    white-space: nowrap;
  }
  /* the word for a screen reader only (the arrow beside it says «open» to the eye) */
  .cf-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
  .cf-fold {
    margin: -6px 0 6px;
  }
  /* A phone held sideways keeps its few lines for the page (like «What you can do here»). */
  @media (orientation: landscape) and (max-height: 500px) {
    .cf-line:not(.keep) {
      display: none;
    }
  }
  button:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
</style>
