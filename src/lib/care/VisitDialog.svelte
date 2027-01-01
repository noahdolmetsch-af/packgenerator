<script>
  import { askDelete, deleteWithUndo } from '../ui/ask.js'; // «Rückmeldungen» 19.10.2026: the app's own question, then 8 s «Undo»
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  /**
   * One workshop visit (Noah, 4.10.2026, answers 7a, 8a): what was done, what it cost, and the
   * receipt pages to open big. The km at the visit can be added later (the receipts have none);
   * with them the app can say what the bike costs per 1000 km.
   */
  import { db } from '../db.js';
  import { removeVisit, restoreVisit } from '../visitdb.js';
  import { PART, parseKm } from '../care.js';
  import { visitTotal } from '../workshop.js';
  import Lightbox from '../ui/Lightbox.svelte';
  import { drawnOn } from '../draw/ink.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import ItemMenu from '../ui/ItemMenu.svelte'; // «Jedes Ding hat ein ⋯»: «Remove visit» is the last entry of the menu
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { twinOf } from '../werkstatt/doppelt.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import RefundBox from '../werkstatt/RefundBox.svelte'; // Paket B part 3: a refund on the visit
  import ReceiptSplit from '../werkstatt/ReceiptSplit.svelte'; // Velo-Idee 71: split the receipt into jobs
  import { assigned } from '../werkstatt/split.js';
  import ReceiptText from '../werkstatt/ReceiptText.svelte'; // «Beleg als Text»: the receipt lines read from the photo
  import { sumCheck } from '../werkstatt/belegtext.js';
  import { kmOn } from '../kmbook.js';
  import { liveQuery } from 'dexie';

  let { visit, bike, onclose } = $props();
  let dialog;
  let page = $state(null);
  // Paket NE 1146: draw on a receipt page (e.g. circle a price); the record keeps the picture and the drawing
  // svelte-ignore state_referenced_locally
  let pics = $state({ list: visit.photos ?? [], inks: visit.inks });
  async function drawOnPage(cur, { old, src, ink }) {
    pics = drawnOn(pics.list, pics.inks, old, src, ink);
    await db.visits.update(visit.id, { photos: pics.list, inks: pics.inks });
  }
  let kmMsg = $state('');
  let splitting = $state(false);
  let texting = $state(false);
  // the note after «Take over» sits inside this window: a toast would lie under it (the window is on top of everything)
  let textNote = $state(null);
  async function undoText() {
    const n = textNote;
    textNote = null;
    await n?.undo();
  }
  // «Verschleiss»: a visit with no km cannot count for the parts; the km book knows the bike's km on that day (a suggestion, one tap)
  const kmQ = liveQuery(() => db.kmBook.toArray());
  // svelte-ignore state_referenced_locally
  const kmBook = $derived(visit.km == null && visit.bikeId ? kmOn($kmQ ?? [], visit.bikeId, visit.date) : null);
  const rcheck = $derived(visit.receipt ? sumCheck(visit.receipt) : null);
  const open = $derived((visit.parts ?? []).filter((l) => !assigned(l)).length);
  // «Werkstatt-Seite» (Noah «1a» 01.01.2027): the date the way the list writes it («28. Aug. 2026»), not 2026-08-28
  const dayText = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d ?? '') ? new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) : (d ?? ''));
  // «Sieht aus wie doppelt» (Noah «2a» 01.01.2027): another visit of the same bike, the same amount, a few days apart
  const allQ = liveQuery(() => db.visits.toArray());
  const twin = $derived(twinOf($allQ ?? [], visit));

  $effect(() => {
    dialog.showModal();
  });

  const ACTION = { check: 'checked', service: 'serviced', replace: 'replaced' };
  const chf = (n) => (n == null ? '' : n.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const lines = $derived([...(visit.parts ?? [])].sort((a, b) => (b.chf ?? 0) - (a.chf ?? 0)));

  async function saveKm(text) {
    const n = parseKm(text); // v0.30.1 (D1): "8'200", "8.200", "8 200"
    if (Number.isNaN(n)) return (kmMsg = t('Type the km as a whole number, e.g. 8200.'));
    kmMsg = '';
    await db.visits.update(visit.id, { km: n });
  }
  async function remove() {
    if ((await askDelete({ title: t('Remove the visit of {date}?', { date: dayText(visit.date) }), text: t('Its jobs leave the part history too. You can bring it back for 8 seconds afterwards.'), label: t('Remove') })) !== 'delete') return;
    const name = `${visit.shop}, ${dayText(visit.date)}`;
    const ok = await deleteWithUndo({
      // «Verschleiss»: the visit's point on the whole-bike counter goes with it (visitdb.js), Undo brings both back
      run: () => removeVisit(visit.id),
      undo: (snap) => restoreVisit(snap),
      text: t('"{name}" removed.', { name }),
      name,
    });
    if (ok) dialog.close();
  }
  /** «Ist richtig»: the two visits are two; the notice does not come back. */
  async function notDouble() {
    await db.visits.update(visit.id, { notDouble: true });
  }
  /** «Zusammenführen»: this visit goes, the fuller one stays (it gets the km and the shop when it lacks them); Undo brings both back. */
  async function merge() {
    const keep = twin;
    if (!keep) return;
    const patch = {};
    if (keep.km == null && visit.km != null) patch.km = visit.km;
    if (!keep.shop && visit.shop) patch.shop = visit.shop;
    const before = Object.fromEntries(Object.keys(patch).map((k) => [k, keep[k] ?? null]));
    const name = `${visit.shop}, ${dayText(visit.date)}`;
    const ok = await deleteWithUndo({
      run: async () => {
        const snap = await removeVisit(visit.id);
        if (Object.keys(patch).length) await db.visits.update(keep.id, patch);
        return snap;
      },
      undo: async (snap) => {
        await restoreVisit(snap);
        if (Object.keys(before).length) await db.visits.update(keep.id, before);
      },
      text: t('Merged with the visit of {date}.', { date: dayText(keep.date) }),
      name,
    });
    if (ok) dialog.close();
  }
</script>

<!-- Design-Refresh P7 (V10, Noah 12.10.2026 «v5-v10 freigabe»): the workshop visit as a window of the bike
     pages: «shop, date», «bike · workshop» below, ✕; the jobs in a soft panel; «Remove visit» left, «Close» right. -->
<dialog use:backClose class="sheet vdlg" bind:this={dialog} onclose={onclose} aria-labelledby="visit-h">
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="visit-h" class="title">{visit.shop}, {dayText(visit.date)}</h2>
      <p class="vd-sub">{bike?.name ?? ''} · {t('Workshop')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  {#if twin}
    <div class="dbl" data-visit-double>
      <p>{t('Looks like the visit of {date}: the same bike and the same amount.', { date: dayText(twin.date) })}</p>
      <p class="dbl-a"><button type="button" class="btn sm hi" onclick={merge} data-visit-merge>{t('Merge')}</button><button type="button" class="btn sm" onclick={notDouble} data-visit-notdouble>{t('It is right|double')}</button></p>
    </div>
  {/if}
  <p class="facts num">{visit.invoice ? `${t('Invoice {n}', { n: visit.invoice })} · ` : ''}<b>{visitTotal(visit) == null ? t('Cost unknown') : `CHF ${chf(visitTotal(visit))}`}</b></p>

  <label class="km">
    <span class="lbl">{t('km at the visit')}</span>
    <input class="inp num" type="text" inputmode="numeric" value={visit.km ?? ''} placeholder={t('not known')} onchange={(e) => saveKm(e.currentTarget.value)} />
  </label>
  {#if kmMsg}<p class="err" role="alert">{kmMsg}</p>{:else}<p class="hint">{t("From Strava or Garmin: the bike's total km on that day.")}</p>{/if}
  {#if kmBook != null}
    <p class="hint"><button type="button" class="link" onclick={() => saveKm(String(Math.round(kmBook)))} data-visit-kmbook>{t('Take over {km} km from the km book', { km: Math.round(kmBook).toLocaleString('de-CH') })}</button> · {t('the bike on {date}', { date: dayText(visit.date) })}</p>
  {/if}

  {#if pics.list.length}
    <h3>{t('Receipt')}</h3>
    <div class="pages">
      {#each pics.list as src, n (n)}
        <button type="button" class="pg" onclick={() => (page = n)} aria-label={t('Open receipt page {n}', { n: n + 1 })}><img {src} alt="" loading="lazy" /><span>{t('Page {n}', { n: n + 1 })}</span></button>
      {/each}
    </div>
  {/if}

  <h3>{t('What was done')}</h3>
  <ul class="jobs vd-panel">
    {#each lines as l, n (n)}
      <li>
        <span class="j"><b>{t(PART[l.part]?.name ?? 'Other')}</b> {ACTION[l.action] ? t(ACTION[l.action]) : ''}{#if l.model}<small>{l.model}</small>{/if}{#if l.what}<small>{l.what}</small>{/if}</span>
        <span class="num c">{chf(l.chf)}</span>
      </li>
    {/each}
  </ul>
  <!-- «Werkstatt-Seite» (Noah «5a» 01.01.2027): the same bill stood three times; the lines of the receipt and the split are closed lines -->
  <details class="fold" data-visit-fold="split">
    <KlappZeile>{t('Split the receipt')}{#if open}<small>{tn(open, '{n} line without a part', '{n} lines without a part')}</small>{/if}</KlappZeile>
    <p class="splitrow">
      <button type="button" class="btn sm" onclick={() => (splitting = true)} data-visit-split>{t('Split the receipt')}</button>
      <small>{t('Part, job and order per line')}</small>
    </p>
  </details>

  <details class="fold" data-visit-fold="text" open={!visit.receipt && !!visit.receiptDraft}>
    <KlappZeile>{t('Receipt as text')}{#if visit.receipt}<small>{tn(visit.receipt.rows.length, '{n} line', '{n} lines')}</small>{:else if visit.receiptDraft}<small>{t('check the lines')}</small>{/if}</KlappZeile>
    {#if visit.receipt}
      <p class="rtl" data-visit-receipt>
        <span>{tn(visit.receipt.rows.length, '{n} line', '{n} lines')}{visit.receipt.invoice ? ` · ${t('Invoice {n}', { n: visit.receipt.invoice })}` : ''}</span>
        <span class={rcheck.ok ? 'okc' : 'badc'} data-visit-receipt-sum>{rcheck.ok ? t('The lines add up to the total.') : t('The lines do not add up to the total yet.')}</span>
      </p>
      <ul class="jobs vd-panel" data-visit-receipt-rows>
        {#each visit.receipt.rows as r, n (n)}
          <li>
            <span class="j"><b>{r.text}</b>{#if r.details?.length}<small>{r.details.join(' · ')}</small>{/if}<small class="num">{r.qty} {r.unit}{r.price != null ? ` × ${chf(r.price)}` : ''}</small></span>
            <span class="num c">{chf(r.chf)}</span>
          </li>
        {/each}
      </ul>
      <p class="splitrow"><button type="button" class="btn sm" onclick={() => (texting = true)} data-visit-text>{t('Check and change the text')}</button></p>
    {:else if visit.receiptDraft}
      <p class="splitrow"><button type="button" class="btn sm hi" onclick={() => (texting = true)} data-visit-text>{t('Receipt read: check the lines')}</button><small>{tn(visit.receiptDraft.rows.length, '{n} line found', '{n} lines found')}</small></p>
    {:else}
      <p class="splitrow"><button type="button" class="btn sm" onclick={() => (texting = true)} data-visit-text>{pics.list.length ? t('Read the receipt') : t('Type the lines')}</button><small>{pics.list.length ? t('Reads the photo on this device. You check the lines first.') : t('Line by line, with quantity and price')}</small></p>
    {/if}
  </details>
  {#if textNote}
    <p class="rtl" role="status" data-visit-receipt-note><span>{textNote.text}</span><button type="button" class="link" onclick={undoText} data-visit-receipt-undo>{t('Undo')}</button></p>
  {/if}
  <RefundBox {visit} total={visitTotal(visit)} />

  <div class="foot vd-foot">
    <span class="rm"><ItemMenu sheet name={visit.shop || t('Workshop')} verbs={{ remove: { run: remove, explain: 'Remove this visit and its jobs from the part history' } }}><span></span></ItemMenu></span>
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Close')}</button>
  </div>
</dialog>

{#if splitting}
  <ReceiptSplit {visit} {bike} onclose={() => (splitting = false)} />
{/if}

{#if texting}
  <ReceiptText {visit} {bike} onclose={() => (texting = false)} onsaved={(n) => (textNote = n)} />
{/if}

{#if page != null}
  <Lightbox ondraw={drawOnPage} list={pics.list.map((src, n) => ({ src, inks: pics.inks, name: `${visit.invoice ?? visit.shop} · ${t('page {n}', { n: n + 1 })}`, sub: dayText(visit.date) }))} start={page} onclose={() => (page = null)} />
{/if}

<style>
  .fold {
    margin: 8px 0 0;
    border-top: 1px solid var(--line);
  }
  .dbl {
    margin: 0 0 10px;
    padding: 8px 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-card);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .dbl p {
    margin: 0;
  }
  .dbl-a {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px !important;
  }
  .splitrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: 10px 0 0;
  }
  .rtl {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 0 0 6px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .okc {
    color: var(--ok, var(--ink-2));
  }
  .badc {
    color: var(--bad);
  }
  .splitrow small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 4px 0 4px;
  }
  h3 {
    margin: 16px 0 6px;
    font-size: var(--fs-card);
  }
  .facts {
    margin: 0 0 10px;
    font-size: var(--fs-body);
  }
  .km {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .km .lbl {
    margin: 0;
  }
  .km .inp {
    width: 120px;
  }
  .hint {
    font-size: var(--fs-small);
    color: var(--ink-3);
    margin: 4px 0 0;
  }
  .err {
    color: var(--bad);
    font-size: var(--fs-small);
    margin: 4px 0 0;
  }
  .pages {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pg {
    display: flex;
    flex-direction: column;
    width: 92px;
    padding: 0;
    border: 1.5px solid var(--line);
    border-radius: 6px;
    background: var(--paper);
    font: 600 var(--fs-small) var(--font-body);
    color: var(--ink-2);
    cursor: pointer;
    overflow: hidden;
  }
  .pg img {
    width: 100%;
    height: 120px;
    object-fit: cover;
    object-position: top;
  }
  .pg span {
    padding: 2px 6px 4px;
  }
  .jobs {
    list-style: none;
    margin: 0;
    padding: 4px 16px;
  }
  .jobs li {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 0;
    font-size: var(--fs-small);
  }
  .jobs li + li {
    border-top: 1px solid var(--line);
  }
  .rm {
    margin-right: auto;
  }
  .j {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .j small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .c {
    flex: none;
  }
  .foot {
    display: flex;
    gap: 12px;
    align-items: center;
    margin: 12px 0 4px;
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
