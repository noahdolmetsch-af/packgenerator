<script>
  /**
   * «Startpunkte schnell setzen» (Noah 01.12.2026 «2a»): the parts of a bike that have no start point, one after the other,
   * one tap each: «new, with the bike», «about a year ago» or «don't know» (sets nothing). A part can be corrected later in its
   * own start window. Nothing is forced: «Done» closes at any time, «Undo» takes the last answer back (in the window, because
   * the toast of the app hides behind a window).
   * keys: the parts without a start point when the window opened. onsave(key, entry) writes one start point and gives back
   * what to restore; onundo(prev) restores it. onfinish({ set, skipped, before }) comes when the window closes: `before` are the
   * parts as they were before the first answer, so the page can offer Undo for the whole run (the toast works once the window is shut).
   * The rules of an answer are in startrun.js.
   */
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  import { partName } from '../care.js';
  import { quickEntry } from './startrun.js';
  import { t, tn, num, dateOf } from '../i18n.svelte.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import '../ui/daumen.css'; // Save stays at the bottom edge of the window on a phone

  let { bike, keys = [], entries = [], today, onsave, onundo, onclose, onfinish = null } = $props();

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  let at = $state(0);
  let log = $state.raw([]); // { key, kind, prev }; raw: prev goes back into the database, a proxy cannot be stored
  let busy = $state(false);
  let note = $state('');

  const key = $derived(keys[at] ?? null);
  const part = $derived(key ? bike.parts.find((p) => p.key === key) : null);
  const finished = $derived(at >= keys.length);
  const setN = $derived(log.filter((x) => x.kind !== 'skip').length);
  const skipN = $derived(log.filter((x) => x.kind === 'skip').length);
  const asNew = $derived(key ? quickEntry('new', bike, entries, today) : null);
  const asYear = $derived(key ? quickEntry('year', bike, entries, today) : null);
  const KIND_WORD = { new: 'new, with the bike', year: 'about a year ago' };

  async function answer(kind) {
    if (busy || !key) return;
    busy = true;
    const was = key;
    const name = partName(part);
    try {
      const entry = quickEntry(kind, bike, entries, today);
      const prev = entry ? await onsave(was, entry) : null;
      log = [...log, { key: was, kind, prev }];
      note = entry ? t('{part}: start point set, {how}.', { part: name, how: t(KIND_WORD[kind]) }) : t('{part}: left as it is.', { part: name });
      at += 1;
    } finally {
      busy = false;
    }
  }

  async function undo() {
    if (busy || !log.length) return;
    busy = true;
    try {
      const last = log.at(-1);
      if (last.prev) await onundo(last.prev);
      log = log.slice(0, -1);
      at = Math.max(0, at - 1);
      note = t('Taken back: {part}.', { part: partName(bike.parts.find((p) => p.key === last.key)) });
    } finally {
      busy = false;
    }
  }
</script>

<dialog class="sheet srun vdlg" bind:this={dialog} use:backClose onclose={() => (onfinish?.({ set: setN, skipped: skipN, before: log.find((x) => x.prev)?.prev ?? null }), onclose?.())} aria-labelledby="srun-h" data-start-run>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="srun-h" class="title">{t('Set start points quickly')}</h2>
      <p class="vd-sub">{bike.name}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if !finished}
    <p class="step num" data-start-run-step>{t('Part {i} of {n}', { i: at + 1, n: keys.length })}</p>
    <p class="q"><b>{partName(part)}</b>{part?.model ? ` · ${part.model}` : ''}</p>
    <p class="quiet">{t('Since when is it on this bike? A rough answer is enough. Later you can change it in the part.')}</p>
    <div class="opts">
      <button type="button" class="opt" onclick={() => answer('new')} disabled={busy} data-start-new>
        <b>{t('New, with the bike')}</b>
        <small>{t('{date} · {km} km on the bike', { date: dateOf(asNew.date), km: num(asNew.km) })}</small>
      </button>
      <button type="button" class="opt" onclick={() => answer('year')} disabled={busy} data-start-year>
        <b>{t('About a year ago')}</b>
        <small>{t('{date} · {km} km on the bike', { date: dateOf(asYear.date), km: num(asYear.km) })}</small>
      </button>
      <button type="button" class="opt" onclick={() => answer('skip')} disabled={busy} data-start-skip>
        <b>{t("Don't know")}</b>
        <small>{t('Leaves it as it is, nothing is stored.')}</small>
      </button>
    </div>
  {:else}
    <p class="q" data-start-run-done><b>{t('All parts gone through.')}</b></p>
    <p class="quiet">{t('Set: {set}. Left as they are: {skipped}.', { set: setN, skipped: skipN })}</p>
  {/if}
  {#if note}<p class="note" role="status" data-start-run-note>{note}</p>{/if}

  <div class="vd-foot daumen-foot">
    <button type="button" class="btn" onclick={undo} disabled={busy || !log.length} data-start-undo>{t('Undo')}</button>
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done|sheet')}</button>
  </div>
</dialog>

<style>
  .srun {
    max-width: 520px;
  }
  .step {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .q {
    margin: 4px 0 4px;
    font-size: var(--fs-section);
    overflow-wrap: break-word;
  }
  .quiet {
    margin: 4px 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .opts {
    display: grid;
    gap: 8px;
  }
  .opt {
    display: grid;
    gap: 2px;
    min-height: 56px;
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
    color: var(--ink);
    text-align: left;
    font: inherit;
    cursor: pointer;
  }
  .opt:hover:not(:disabled) {
    background: var(--paper-2);
  }
  .opt:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .opt small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .note {
    margin: 12px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
