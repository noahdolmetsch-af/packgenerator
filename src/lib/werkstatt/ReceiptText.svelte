<script>
  /**
   * «Beleg als Text» (Noah 01.12.2026 «1a 2a 3a 4a 5b»): the window of one workshop visit that shows the receipt
   * as text. Without text yet it reads the photo pages on this device and shows what it found as a SUGGESTION:
   * every line with its quantity and price, the total, and whether the lines add up to the total. A line that does
   * not fit is marked. Nothing is saved before «Take over»; after it a toast offers Undo. A text already saved can
   * be changed here, line by line, or removed (with Undo). The rules are in belegtext.js, the reader in belegread.js.
   */
  import { onMount } from 'svelte';
  import { X, Plus, Trash2, Check, TriangleAlert, Receipt } from '@lucide/svelte';
  import { db } from '../db.js';
  import { backClose } from '../ui/backclose.js';
  import { t, tn, dateOf } from '../i18n.svelte.js';
  import { JOB_PARTS } from '../workshop.js';
  import { partName } from '../care.js';
  import Lightbox from '../ui/Lightbox.svelte';
  import { readReceiptPhotos } from './belegread.js';
  import { blankRow, expected, rowFits, sumCheck, jobsFromReceipt, money, withPartWords } from './belegtext.js';
  import '../bikes/velo-dlg.css';

  let { visit, bike, onclose, onsaved } = $props();
  let dialog;
  /** 'reading' | 'ready' | 'failed' */
  // svelte-ignore state_referenced_locally
  let phase = $state(visit.receipt || visit.receiptDraft ? 'ready' : visit.photos?.length ? 'reading' : 'ready');
  // svelte-ignore state_referenced_locally
  let rec = $state(clone(visit.receipt ?? visit.receiptDraft ?? { source: 'hand', invoice: visit.invoice ?? null, date: visit.date, order: null, total: typeof visit.totalChf === 'number' ? visit.totalChf : null, rows: [] }));
  let step = $state({ n: 0, all: 0 });
  let page = $state(null);
  const stored = !!visit.receipt;
  const pics = $derived(visit.photos ?? []);
  const chk = $derived(sumCheck(rec));
  // svelte-ignore state_referenced_locally
  let setTotal = $state(true);
  // svelte-ignore state_referenced_locally
  let makeJobs = $state(!(visit.parts ?? []).length);
  const amountDiffers = $derived(typeof rec.total === 'number' && rec.total !== visit.totalChf);
  const names = withPartWords(JOB_PARTS.filter((p) => p.key !== 'other').map((p) => ({ key: p.key, words: [p.name, t(p.name), partName({ key: p.key })] })));
  const fx = (n) => (n == null || n === '' ? '' : Number(n).toFixed(2));
  const chf = (n) => (n == null ? '–' : Number(n).toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

  function clone(r) {
    return JSON.parse(JSON.stringify(r));
  }
  $effect(() => {
    dialog.showModal();
  });
  onMount(async () => {
    if (phase !== 'reading') return;
    const out = await readReceiptPhotos($state.snapshot(pics), { onstep: (n, all) => (step = { n, all }) });
    if (!out.receipt) {
      phase = 'failed';
      return;
    }
    rec = { ...out.receipt, invoice: out.receipt.invoice ?? visit.invoice ?? null };
    phase = 'ready';
    // kept as a draft: closing the window does not throw the reading away
    if (out.receipt.rows.length) await db.visits.update(visit.id, { receiptDraft: clone(rec) });
  });

  const addRow = () => (rec.rows = [...rec.rows, blankRow()]);
  const dropRow = (i) => (rec.rows = rec.rows.filter((_, n) => n !== i));
  function setNum(row, key, text) {
    const s = String(text).trim();
    if (s === '') return void (row[key] = null);
    const v = money(s);
    if (v != null) row[key] = v;
  }
  function setQty(row, text) {
    const n = Number(String(text).replace(',', '.'));
    if (Number.isFinite(n) && n >= 0) row.qty = n;
  }
  const setDetails = (row, text) => (row.details = String(text).split('\n').map((s) => s.trim()).filter(Boolean));

  async function save() {
    const rows = $state.snapshot(rec.rows).filter((r) => r.text.trim() || r.chf != null);
    const out = { ...$state.snapshot(rec), rows, source: rec.source === 'hand' && pics.length ? 'foto' : rec.source };
    const before = { receipt: visit.receipt, receiptDraft: visit.receiptDraft, parts: visit.parts, totalChf: visit.totalChf, invoice: visit.invoice };
    const patch = { receipt: out, receiptDraft: undefined };
    if (setTotal && amountDiffers) patch.totalChf = out.total;
    if (!visit.invoice && out.invoice) patch.invoice = out.invoice;
    if (makeJobs && !(visit.parts ?? []).length && rows.length) patch.parts = jobsFromReceipt(out, names);
    await db.visits.update(visit.id, patch);
    onsaved?.({ text: t('Receipt of {date} saved as text.', { date: dateOf(visit.date) }), undo: () => db.visits.update(visit.id, before) });
    dialog.close();
  }
  async function removeText() {
    const before = { receipt: visit.receipt, receiptDraft: visit.receiptDraft };
    await db.visits.update(visit.id, { receipt: undefined, receiptDraft: undefined });
    onsaved?.({ text: t('Receipt text removed.'), undo: () => db.visits.update(visit.id, before) });
    dialog.close();
  }
</script>

<dialog use:backClose class="sheet vdlg rtext" bind:this={dialog} {onclose} aria-labelledby="rt-h" data-receipt-text>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="rt-h">{t('Receipt as text')}</h2>
      <p class="vd-sub">{visit.shop}, {dateOf(visit.date)} · {bike?.name ?? ''}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if phase === 'reading'}
    <p class="lead" aria-live="polite" data-receipt-reading>{step.all ? t('Page {n} of {all} is being read…', { n: step.n, all: step.all }) : t('The reader is starting…')}</p>
    <p class="hint">{t('The text is read on this device, nothing is sent away. The first time the reader loads once (about 15 MB); the next ones are quick.')}</p>
  {:else}
    {#if phase === 'failed'}
      <p class="warn" role="status" data-receipt-failed><TriangleAlert size={16} aria-hidden="true" />{t('The receipt could not be read. The first time the app needs the internet for about 15 MB. You can type the lines by hand.')}</p>
    {:else if !stored}
      <p class="lead">{t('The app suggests, you confirm or change. Nothing is saved before «Take over».')}</p>
    {/if}

    <div class="cols" class:one={!pics.length}>
      {#if pics.length}
        <section aria-labelledby="rt-pg">
          <h3 id="rt-pg"><Receipt size={16} aria-hidden="true" />{t('Receipt')}</h3>
          <div class="pages">
            {#each pics as src, n (n)}
              <button type="button" class="pg" onclick={() => (page = n)} aria-label={t('Open receipt page {n}', { n: n + 1 })}><img {src} alt="" loading="lazy" /></button>
            {/each}
          </div>
        </section>
      {/if}
      <section aria-labelledby="rt-lines">
        <h3 id="rt-lines">{t('Lines|receipt')}</h3>
        <div class="head">
          <label class="fld"><span class="rlbl">{t('Invoice number')}</span><input class="inp" bind:value={rec.invoice} data-rt-invoice /></label>
          <label class="fld"><span class="rlbl">{t('Total')}</span><input class="inp num chf" type="text" inputmode="decimal" value={fx(rec.total)} onchange={(e) => setNum(rec, 'total', e.currentTarget.value)} data-rt-total /></label>
        </div>
        <p class={chk.ok ? 'ok' : 'warn'} role="status" data-rt-sum data-rt-sum-ok={chk.ok}>
          {#if chk.ok}<Check size={16} aria-hidden="true" />{t('The lines add up to the total.')}
          {:else if chk.total == null}<TriangleAlert size={16} aria-hidden="true" />{t('No total found. Type it from the receipt.')}
          {:else}<TriangleAlert size={16} aria-hidden="true" />{t('The lines add up to CHF {sum}, the total says CHF {total}. Check the marked lines.', { sum: chf(chk.sum), total: chf(chk.total) })}{/if}
        </p>
        <ol class="lines">
          {#each rec.rows as r, i (i)}
            <li class="line" class:bad={!rowFits(r)} data-rt-row={i} data-rt-fits={rowFits(r)}>
              <div class="top">
                <input class="inp what" aria-label={t('Line {n}', { n: i + 1 })} bind:value={r.text} placeholder={t('e.g. Chain 11-speed')} data-rt-text />
                <input class="inp num chf" type="text" inputmode="decimal" aria-label={t('CHF of line {n}', { n: i + 1 })} value={fx(r.chf)} onchange={(e) => setNum(r, 'chf', e.currentTarget.value)} data-rt-chf />
              </div>
              <div class="mid">
                <label class="mini"><span>{t('Quantity|receipt')}</span><input class="inp num q" type="text" inputmode="decimal" value={r.qty ?? ''} onchange={(e) => setQty(r, e.currentTarget.value)} aria-label={t('Quantity of line {n}', { n: i + 1 })} /> <b>{r.unit}</b></label>
                <label class="mini"><span>{r.unit === 'Min' ? t('Price per hour') : t('Price')}</span><input class="inp num chf" type="text" inputmode="decimal" value={fx(r.price)} onchange={(e) => setNum(r, 'price', e.currentTarget.value)} aria-label={t('Price of line {n}', { n: i + 1 })} /></label>
                <button type="button" class="lnk" onclick={() => dropRow(i)} aria-label={t('Remove line {n}', { n: i + 1 })} data-rt-drop><Trash2 size={14} aria-hidden="true" />{t('Remove')}</button>
              </div>
              {#if !rowFits(r)}<p class="warn" data-rt-bad><TriangleAlert size={14} aria-hidden="true" />{t('Quantity × price gives CHF {chf}, the line says CHF {line}.', { chf: chf(expected(r)), line: chf(r.chf) })}</p>{/if}
              {#if r.details?.length}
                <details class="det">
                  <summary>{tn(r.details.length, '{n} point', '{n} points')}</summary>
                  <textarea class="inp" rows="3" value={r.details.join('\n')} onchange={(e) => setDetails(r, e.currentTarget.value)} aria-label={t('Points of line {n}', { n: i + 1 })}></textarea>
                </details>
              {/if}
            </li>
          {:else}
            <li class="hint">{t('No lines yet. Add one per line of the receipt.')}</li>
          {/each}
        </ol>
        <button type="button" class="btn sm" onclick={addRow} data-rt-add><Plus size={14} aria-hidden="true" />{t('Line|receipt')}</button>
      </section>
    </div>

    {#if rec.rows.length && (amountDiffers || !(visit.parts ?? []).length)}
      <section class="after vd-panel" aria-labelledby="rt-after">
        <h3 id="rt-after">{t('What happens then')}</h3>
        {#if amountDiffers}
          <label class="opt"><input type="checkbox" bind:checked={setTotal} data-rt-settotal /> <span>{t('Set the amount of the visit to CHF {chf}', { chf: chf(rec.total) })}{visit.totalChf != null ? ` (${t('now')} ${chf(visit.totalChf)})` : ''}</span></label>
        {/if}
        {#if !(visit.parts ?? []).length}
          <label class="opt"><input type="checkbox" bind:checked={makeJobs} data-rt-jobs /> <span>{t('One job per line for the parts. You give each its part in «Split the receipt».')}</span></label>
        {/if}
      </section>
    {/if}
  {/if}

  <div class="vd-foot">
    {#if stored}<button type="button" class="link rm" onclick={removeText} data-rt-remove>{t('Remove the text')}</button>{/if}
    <button type="button" class="btn" onclick={() => dialog.close()}>{phase === 'reading' ? t('Cancel') : t('Later')}</button>
    {#if phase !== 'reading'}<button type="button" class="btn hi" onclick={save} data-rt-save>{t('Take over')}</button>{/if}
  </div>
</dialog>

{#if page != null}
  <Lightbox list={pics.map((src, n) => ({ src, name: `${visit.shop} · ${t('page {n}', { n: n + 1 })}`, sub: visit.date }))} start={page} onclose={() => (page = null)} />
{/if}

<style>
  dialog.sheet.vdlg.rtext {
    width: min(1040px, calc(100vw - 24px));
  }
  .lead,
  .hint {
    margin: 4px 0 10px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  h3 {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 6px;
    font-size: var(--fs-card);
  }
  .cols {
    display: grid;
    grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
    gap: 16px;
    align-items: start;
  }
  .cols.one {
    grid-template-columns: minmax(0, 1fr);
  }
  @media (max-width: 760px) {
    .cols {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .pages {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .pg {
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
    overflow: hidden;
    cursor: zoom-in;
    width: 100%;
  }
  .pg img {
    display: block;
    width: 100%;
    max-height: 420px;
    object-fit: contain;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    margin: 0 0 8px;
  }
  .fld {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .fld .inp {
    width: 150px;
  }
  .rlbl,
  .mini span {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ok,
  .warn {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 4px 0 10px;
    font-size: var(--fs-small);
  }
  .ok {
    color: var(--ok, var(--ink-2));
  }
  .warn {
    color: var(--bad);
  }
  .lines {
    list-style: none;
    margin: 0 0 10px;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .line {
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
  }
  .line.bad {
    border-color: var(--bad);
  }
  .top {
    display: flex;
    gap: 8px;
  }
  .what {
    flex: 1;
    min-width: 0;
  }
  .chf {
    width: 96px;
    text-align: right;
  }
  .q {
    width: 64px;
    text-align: right;
  }
  .mid {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    margin-top: 6px;
  }
  .mini {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    border: 0;
    background: none;
    padding: 4px 2px;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink-2);
    text-decoration: underline;
    cursor: pointer;
  }
  .det {
    margin-top: 6px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .det textarea {
    width: 100%;
    margin-top: 4px;
  }
  .after {
    margin-top: 14px;
  }
  .opt {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 6px 0;
    font-size: var(--fs-small);
  }
  .rm {
    margin-right: auto;
  }
  .link {
    border: 0;
    background: none;
    padding: 0;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
