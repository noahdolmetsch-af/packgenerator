<script>
  /**
   * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): «Replace with …» for a word of a suggestion tile: ideas to tap (the
   * person's own activities and the ideas for rest and fun) or an own word. The history moves along, the sheet says so.
   * Same window as ui/RenameSheet.svelte (from below on a phone, small on a computer, fixed head and foot, the middle scrolls).
   *
   * what: the word that goes; ideas: [words] to tap; hint: one sentence; onsave(word): saves, may return false to stay open
   * or a text to show as the error; onclose(): the sheet is closed.
   */
  import { tick } from 'svelte';
  import { X } from '@lucide/svelte';
  import { closeKeep } from './keeptyped.js';
  import { backClose } from './backclose.js';
  import { t } from '../i18n.svelte.js';
  import './daumen.css';

  let { what = '', ideas = [], hint = '', max = 40, onsave, onclose } = $props();
  let word = $state('');
  let error = $state('');
  let busy = false;
  let dialog;
  let input;

  $effect(() => {
    dialog.showModal();
    tick().then(() => input?.focus());
  });
  async function save(e) {
    e?.preventDefault();
    if (busy) return;
    const next = word.trim();
    if (!next) {
      error = t('Tap an idea or type a word.');
      input?.focus();
      return;
    }
    busy = true;
    try {
      const ok = await onsave?.(next);
      if (ok === false) return;
      if (typeof ok === 'string') return (error = ok);
      dialog.close();
    } finally {
      busy = false;
    }
  }
</script>

<dialog class="sheet from-below replace" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="rp-h" data-replace-sheet>
  <form onsubmit={save} novalidate>
    <div class="head">
      <h2 id="rp-h">{t('Replace «{what}» with …', { what })}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={() => closeKeep(dialog)}><X size={20} aria-hidden="true" /></button>
    </div>
    {#if ideas.length}
      <div class="ideas" role="group" aria-label={t('Ideas')}>
        {#each ideas as i (i)}
          <button type="button" class="rc" aria-pressed={word === i} onclick={() => ((word = i), (error = ''))}>{i}</button>
        {/each}
      </div>
    {/if}
    <div class="fld">
      <label class="lbl" for="rp-in">{t('Or your own word')}</label>
      <input id="rp-in" class="inp" bind:this={input} bind:value={word} enterkeyhint="done" autocomplete="off" maxlength={max} oninput={() => (error = '')} />
    </div>
    {#if error}<p class="err" role="alert">{error}</p>{:else if hint}<p class="hint">{hint}</p>{/if}
    <div class="foot daumen-foot">
      <button type="submit" class="btn hi">{t('Replace')}</button>
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Discard')}</button>
    </div>
  </form>
</dialog>

<style>
  .replace {
    width: min(480px, calc(100vw - 24px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 10px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--fs-section);
    font-weight: 700;
    overflow-wrap: break-word;
  }
  .ib {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -6px -6px 0 0;
    border: 0;
    border-radius: var(--radius);
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .ideas {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 12px;
  }
  .rc {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .rc[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .fld {
    display: grid;
    gap: 4px;
  }
  .fld .inp {
    width: 100%;
    min-height: var(--tap-m);
    font-size: var(--fs-sub);
  }
  .hint,
  .err {
    margin: 6px 0 0;
    font-size: var(--fs-small);
    line-height: 1.4;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .err {
    color: var(--bad);
  }
  .foot {
    display: flex;
    gap: 8px;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  @media (max-width: 719px) {
    .foot .btn.hi {
      flex: 1;
    }
  }
</style>
