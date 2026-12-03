<script>
  /**
   * «Auf Kurs?» (Noah 29.11.2026): the one quiet line that every goal card shows under its numbers. A small word («Auf Kurs», «Etwas dahinter», «Geschafft»),
   * then what is missing in one sentence, optionally a second smaller sentence and a link. It only looks and offers; it asks for nothing.
   * state: 'ok' | 'behind' | 'done' | 'plain' (plain: no verdict, only the sentence, e.g. the forecast of the municipalities).
   * Colours: calm green and amber, never red (the rules are in src/lib/kurs.js). The word is kept short so the line fits a phone at 390.
   */
  import { t } from '../i18n.svelte.js';

  let { state = 'ok', text = '', small = '', href = '', label = '', onlink = null, ...rest } = $props();
  const WORD = { ok: 'On course', behind: 'A little behind', done: 'Done' };
</script>

<div class="kz {state}" data-kurs={state} {...rest}>
  {#if state !== 'plain'}<span class="kz-pill"><i aria-hidden="true"></i>{t(WORD[state])}</span>{/if}
  <span class="tx">{text}{#if small}<small>{small}</small>{/if}</span>
  {#if label && href}<a class="lk" {href}>{label}</a>{:else if label && onlink}<button type="button" class="lk" onclick={onlink}>{label}</button>{/if}
</div>

<style>
  .kz {
    display: flex;
    flex: 1 1 100%;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 6px 10px;
    margin: 4px 0 0;
    padding: 10px 12px;
    border-radius: var(--radius-card);
    background: var(--paper-2);
    color: var(--ink);
    font-size: var(--fs-body);
    line-height: 1.4;
  }
  .kz-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    border: 1px solid currentColor;
    border-radius: var(--r-pill);
    font-size: var(--fs-small);
    font-weight: 700;
    white-space: nowrap;
  }
  .kz-pill i {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
  .ok .kz-pill,
  .done .kz-pill {
    color: var(--ok);
    background: var(--ok-soft);
  }
  .behind .kz-pill {
    color: var(--warn);
    background: var(--paper);
  }
  .tx {
    flex: 1 1 14rem;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .tx small {
    display: block;
    margin-top: 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lk {
    flex: 1 1 100%;
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
</style>
