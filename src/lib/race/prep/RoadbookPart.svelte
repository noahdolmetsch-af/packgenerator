<script>
  /**
   * Vorbereiten › Route and stops › Road book («Roadbook einlesen», Noah «a) Alles einlesen» 29.12.2026, La Gloria): the road book of the
   * organisers (PDF or text) becomes checkpoints with cut-off times, shops and fountains with opening hours and warnings with their km.
   * First you see what was found and tick what to take; then «Take over» (with Undo). The files stay on this device.
   */
  import { FileText, ClipboardPaste, Trash2 } from '@lucide/svelte';
  import RoadbookPlan from './RoadbookPlan.svelte';
  import { readRoadbook } from '../roadbook.js';
  import { planOf, applyPlan, dropRoadbook, isRb } from '../roadbookkeep.js';
  import { askDelete } from '../../ui/ask.js';
  import { offerDone } from '../../ui/rename.svelte.js';
  import { t, num, locale } from '../../i18n.svelte.js';

  let { ctx } = $props();
  let busy = $state(false);
  let msg = $state('');
  let paste = $state('');
  let rb = $state(null); // what was read
  let scale = $state(true);
  let sel = $state({}); // key → ticked
  let extra = $state({}); // key → km typed for an entry without km

  const route = $derived(ctx.route ?? null);
  const startDay = $derived(/^\d{4}-\d{2}-\d{2}$/.test(String(ctx.trip?.startDate ?? '')) ? ctx.trip.startDate : '');
  const plan = $derived(rb ? planOf(rb, { route, startDay, scale, extra }) : null);
  const kept = $derived(ctx.stored.roadbook ?? null);
  const when = (iso) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  const count = (a) => a.filter((x) => sel[x.key]).length;

  function tickAll(p) {
    const next = {};
    for (const x of [...p.checkpoints, ...p.places, ...p.warnings]) next[x.key] = true;
    sel = next;
  }

  async function textOf(file) {
    if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
      const { pdfText } = await import('../../notes/attach.js'); // pdf.js loads only now
      const url = URL.createObjectURL(file);
      try {
        return await pdfText(url, 40);
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    return await file.text();
  }

  function read(text) {
    msg = '';
    const found = readRoadbook(text);
    if (!found.checkpoints.length && !found.stops.length && !found.warnings.length && !found.open.length) {
      rb = null;
      msg = text.trim() ? t('Nothing like a road book found: its lines should begin with «km 55 …».') : t('No text could be read from this file (a scan?). Paste the text instead.');
      return;
    }
    rb = found;
    extra = {};
    tickAll(planOf(found, { route, startDay, scale: true }));
  }

  async function onFile(e) {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return;
    busy = true;
    try {
      read(await textOf(f));
    } catch (err) {
      console.error(err);
      msg = t('This file could not be read. Is it a PDF or a text file?');
    } finally {
      busy = false;
      input.value = '';
    }
  }

  async function take() {
    busy = true;
    try {
      const keys = new Set(Object.entries(sel).filter(([, v]) => v).map(([k]) => k));
      const undo = await applyPlan(ctx, plan, keys, rb.meta);
      if (!undo) return;
      offerDone(t('Road book taken over: {a} checkpoints, {b} places, {c} warnings.', { a: num(count(plan.checkpoints)), b: num(count(plan.places)), c: num(count(plan.warnings)) }), undo);
      rb = null;
      paste = '';
    } finally {
      busy = false;
    }
  }

  async function drop() {
    const answer = await askDelete({ title: t('Remove the road book entries?'), text: t('The checkpoints, places and warnings that came from the road book go. Everything you made yourself stays.') });
    if (answer !== 'delete') return;
    const undo = await dropRoadbook(ctx);
    offerDone(t('Road book entries removed.'), undo);
  }
  const taken = $derived((ctx.stored.checkpoints ?? []).filter(isRb).length + (ctx.stored.pois ?? []).filter(isRb).length);
</script>

<h3 class="rc-h2">{t('Road book')}</h3>
<div class="rb-pick" data-race-roadbook>
  <label class="btn" data-race-roadbook-file aria-disabled={!route?.km}>
    <FileText size={16} aria-hidden="true" />{busy ? t('Reading…') : t('Read a road book (PDF or text)')}
    <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" hidden onchange={onFile} disabled={busy || !route?.km} />
  </label>
  <details class="rb-paste">
    <summary><ClipboardPaste size={16} aria-hidden="true" />{t('Or paste the text')}</summary>
    <textarea rows="5" bind:value={paste} aria-label={t('Text of the road book')} data-race-roadbook-text></textarea>
    <button type="button" class="btn sm" onclick={() => read(paste)} disabled={!paste.trim() || !route?.km} data-race-roadbook-read>{t('Read the text')}</button>
  </details>
</div>
<p class="rc-note">{t('Checkpoints with cut-off times, shops and fountains with opening hours and warnings become part of this race. You see what was found first and tick what to take.')}</p>
{#if !route?.km}<p class="rc-note">{t('Load the route first: the places are put along it.')}</p>{/if}
{#if msg}<p class="rc-warn" role="alert" data-race-roadbook-msg>{msg}</p>{/if}

{#if plan}
  <RoadbookPlan {rb} {plan} {route} {busy} bind:scale bind:sel bind:extra {take} oncancel={() => (rb = null)} />
{:else if kept}
  <p class="rc-note" data-race-roadbook-kept>{t('Road book taken over on {when}: {a} checkpoints, {b} places, {c} warnings.', { when: when(kept.at), a: num(kept.checkpoints ?? 0), b: num(kept.places ?? 0), c: num(kept.warnings ?? 0) })}</p>
  {#if taken}
    <div class="rc-acts"><button type="button" class="btn sm del" onclick={drop} data-race-roadbook-del><Trash2 size={16} aria-hidden="true" />{t('Remove the road book entries')}</button></div>
  {/if}
{/if}

<style>
  .rb-pick { display: grid; gap: var(--sp-2); justify-items: start; }
  .rb-paste summary { display: inline-flex; align-items: center; gap: 6px; min-height: var(--tap); cursor: pointer; font-weight: 600; color: var(--accent); }
  .rb-paste textarea { display: block; width: 100%; margin: var(--sp-2) 0; font: inherit; padding: var(--sp-2); border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--paper); color: var(--ink); }
</style>
