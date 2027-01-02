<script>
  /**
   * «Tempo» (Noah 01.01.2027 «1c», «a und b und c»): the window in which the person says how fast a treadmill workout ran. One speed for the whole time is one
   * field; «Add a section» splits the time into sections with their own minutes and speed (intervals, zone 2, over-under). The distance is speed × time and
   * replaces the guess of the watch; the result line says it at once. Nothing is written here: `onsave(segs)` hands [{ v }] (whole time) or [{ m, v }, …]
   * to the caller (flow/tempo.js `setTempo`), `onreset()` takes the speeds back.
   * name: the workout's name; min: the minutes that count; segs: the sections that stand now (or null); first: a speed to offer (from the note) or null.
   * Templates and the suggestion from the pulse (Noah «a und b und c», tempoabschnitte.js) fill the minutes of the sections with a level each (easy, steady, hard);
   * the person types one speed per level. curve: [[minute, bpm], …] of the part that counts (may be empty).
   */
  import { X, Plus, Trash2 } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { hoursMin } from '../charts/exact.js';
  import { t, num } from '../i18n.svelte.js';
  import { clipSegs, kmOfSegs, cleanSegs } from './healthfeel.js';
  import { rowsFor, paceOf } from './tempo.js';
  import { VORLAGEN, fromVorlage, fromPuls } from './tempoabschnitte.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import TempoVorlagen from './TempoVorlagen.svelte';
  import { TEMPOVORLAGEN_KEY, partsOfRows, fromEigene } from './tempovorlagen.js';
  import '../bikes/velo-dlg.css';

  let { name = '', min = 0, segs = null, first = null, curve = [], onsave, onreset, onclose } = $props();
  const total = $derived(Math.max(1, Math.round(min)));
  /* svelte-ignore state_referenced_locally */
  let rows = $state(segs ? rowsFor(segs, min) : [{ m: Math.max(1, Math.round(min)), v: first ?? '' }]);
  let dialog;

  $effect(() => {
    dialog.showModal();
  });

  const LV = { e: 'easy|level', m: 'steady|level', h: 'hard|level' };
  let levels = $state({ e: '', m: '', h: '' });
  const multi = $derived(rows.length > 1);
  const usedLevels = $derived(['e', 'm', 'h'].filter((l) => rows.some((r) => r.lv === l)));
  const puls = $derived(fromPuls(curve, Math.round(min)));
  /** Fills the sections of a template or of the pulse suggestion; the speeds already typed per level stay. */
  function fill(list) {
    if (!list?.length) return;
    rows = list.map((x) => ({ m: x.m, v: levels[x.lv] ?? '', lv: x.lv }));
  }
  // «Meine Vorlagen» (Noah «beides» 02.01.2027): the person's own sections with their speeds; the speeds of the levels come along
  const eigeneQ = liveQuery(async () => (await db.settings.get(TEMPOVORLAGEN_KEY))?.value ?? null);
  const putEigene = (value) => db.settings.put({ key: TEMPOVORLAGEN_KEY, value });
  function applyEigene(x) {
    const list = fromEigene(x, total);
    if (!list.length) return;
    const next = { e: '', m: '', h: '' };
    for (const p of x.parts) if (p.lv && !next[p.lv]) next[p.lv] = String(p.v);
    levels = next;
    rows = list.map((p) => ({ m: p.m, v: String(p.v), ...(p.lv ? { lv: p.lv } : {}) }));
  }
  const currentParts = () => (multi ? partsOfRows(rows.map((r) => ({ m: r.m, v: r.v, lv: r.lv }))) : null);
  function setLevel(lv, val) {
    levels = { ...levels, [lv]: val };
    rows = rows.map((r) => (r.lv === lv ? { ...r, v: val } : r));
  }
  const typed = $derived(multi ? rows.map((r) => ({ m: Number(r.m), v: Number(String(r.v).replace(',', '.')) })) : [{ v: Number(String(rows[0]?.v ?? '').replace(',', '.')) }]);
  const okSegs = $derived(cleanSegs(typed));
  const clipped = $derived(okSegs ? clipSegs(okSegs, total) : { parts: [], covered: 0 });
  const km = $derived(kmOfSegs(clipped.parts));
  const avg = $derived(clipped.covered > 0 ? Math.round((km / (clipped.covered / 60)) * 10) / 10 : null);
  const usedMin = $derived(multi ? rows.reduce((a, r) => a + (Math.round(Number(r.m)) || 0), 0) : total);

  function addRow() {
    if (!multi) {
      const a = Math.max(1, Math.ceil(total / 2));
      rows = [{ m: a, v: rows[0]?.v ?? '' }, { m: Math.max(1, total - a), v: '' }];
      return;
    }
    const left = Math.max(1, total - usedMin);
    rows = [...rows, { m: left, v: rows[rows.length - 1]?.v ?? '' }];
  }
  function removeRow(i) {
    rows = rows.filter((_, k) => k !== i);
    if (rows.length === 1) rows = [{ m: total, v: rows[0].v }];
  }
  async function save(e) {
    e?.preventDefault();
    if (!okSegs) return;
    await onsave?.(okSegs);
    dialog.close();
  }
  async function reset() {
    await onreset?.();
    dialog.close();
  }
</script>

{#snippet result()}
    <p class="res" data-tempo-result role="status">
      {#if okSegs && km > 0}
        <b>{t('Distance: {km} km', { km: num(km) })}</b>
        <span>{t('Ø {v} km/h, {p} per km', { v: num(avg), p: paceOf(avg) })}</span>
      {:else}
        <span>{t('Type the speed to see the distance.')}</span>
      {/if}
      {#if multi}
        <span class:warn={usedMin !== total} data-tempo-sum>{t('{a} of {b} minutes have a speed', { a: Math.min(usedMin, total), b: total })}</span>
        {#if usedMin > total}<span class="warn">{t('Minutes beyond the end of the workout are left out ({t}).', { t: hoursMin(total) })}</span>{/if}
      {/if}
    </p>
{/snippet}

<dialog class="sheet vdlg from-below ts" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="ts-h" data-tempo-sheet>
  <form onsubmit={save} novalidate>
    <div class="vd-head">
      <div class="vd-t">
        <p class="kick">{name}</p>
        <h2 id="ts-h">{t('Speed on the treadmill')}</h2>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>

    <p class="hint">{t('The watch only guesses the distance on a treadmill. Type the speed from the display: the distance is then speed times time.')}</p>

    <div class="tpl" data-tempo-vorlagen>
      <span class="flbl">{t('Template')}</span>
      {#each VORLAGEN as v (v.key)}
        <button type="button" class="btn sm" onclick={() => fill(fromVorlage(v.key, total))} data-tempo-vorlage={v.key}>{t(v.name)}</button>
      {/each}
      {#if puls}<button type="button" class="btn sm" onclick={() => fill(puls)} data-tempo-puls>{t('Sections from the heart rate')}</button>{/if}
    </div>

    <TempoVorlagen value={$eigeneQ} current={currentParts} onapply={applyEigene} onput={putEigene} />

    {#if multi && usedLevels.length}
      <div class="lvls" data-tempo-levels>
        {#each usedLevels as l (l)}
          <div class="fld">
            <label class="flbl" for={`ts-l${l}`}>{t(LV[l])} (km/h)</label>
            <input id={`ts-l${l}`} class="inp" type="text" inputmode="decimal" autocomplete="off" value={levels[l]} oninput={(e) => setLevel(l, e.currentTarget.value)} data-tempo-level={l} />
          </div>
        {/each}
      </div>
    {/if}

    {#if multi}{@render result()}{/if}

    {#if !multi}
      <div class="fld">
        <label class="flbl" for="ts-v0">{t('Speed (km/h)')}</label>
        <input id="ts-v0" class="inp" type="text" inputmode="decimal" autocomplete="off" placeholder="10.9" bind:value={rows[0].v} data-tempo-v="0" />
      </div>
    {:else}
      <ul class="segs" data-tempo-list>
        {#each rows as r, i (i)}
          <li class="seg" data-tempo-seg={i}>
            <div class="fld">
              <label class="flbl" for={`ts-m${i}`}>{t('Minutes')}</label>
              <input id={`ts-m${i}`} class="inp" type="number" inputmode="numeric" min="1" max="1440" step="1" bind:value={r.m} data-tempo-m={i} />
            </div>
            <div class="fld">
              <label class="flbl" for={`ts-v${i}`}>{t('Speed (km/h)')}{r.lv ? ` · ${t(LV[r.lv])}` : ''}</label>
              <input id={`ts-v${i}`} class="inp" type="text" inputmode="decimal" autocomplete="off" bind:value={r.v} data-tempo-v={i} />
            </div>
            <button type="button" class="btn sm del" aria-label={t('Remove this section')} onclick={() => removeRow(i)} data-tempo-del={i}><Trash2 size={16} aria-hidden="true" /></button>
          </li>
        {/each}
      </ul>
    {/if}

    {#if !multi}{@render result()}{/if}

    <p class="addrow"><button type="button" class="btn sm" onclick={addRow} data-tempo-add><Plus size={16} aria-hidden="true" />{t('Add a section')}</button></p>

    <p class="hint">{t('The distance of the watch is replaced. You can take it back at any time.')}</p>

    <div class="vd-foot">
      {#if segs && onreset}<button type="button" class="btn" onclick={reset} data-tempo-reset>{t('Use the distance of the watch')}</button>{/if}
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={!okSegs || !(km > 0)} data-tempo-save>{t('Save')}</button>
    </div>
  </form>
</dialog>

<style>
  .kick {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 700;
    color: var(--ink-3);
    overflow-wrap: break-word;
  }
  .hint {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .fld {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .fld input:not([type='range']) {
    width: 100%;
    box-sizing: border-box;
  }
  .tpl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    margin: 0 0 10px;
  }
  .lvls {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 8px;
    margin: 0 0 10px;
  }
  .segs {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .seg {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 8px;
    align-items: end;
  }
  .del {
    min-width: var(--tap-sq);
    min-height: var(--tap);
  }
  .addrow {
    margin: 8px 0;
  }
  .res {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin: 6px 0 8px;
    padding: 10px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .res b {
    font-size: var(--fs-body);
  }
  .res span {
    color: var(--ink-2);
  }
  .res .warn {
    color: var(--ink);
    font-weight: 600;
  }
</style>
