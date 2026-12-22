<script>
  import { PartyPopper, Sun, ChevronRight } from '@lucide/svelte';
  import { tn, t, num } from '../../i18n.svelte.js';
  import TripState from '../../ui/TripState.svelte';
  import { openTrip } from '../../nav.js';
  import NachtragHint from '../../flow/NachtragHint.svelte';
  import TemplateOffer from '../../debrief/TemplateOffer.svelte';
  import WesentlichHint from '../WesentlichHint.svelte';
  import ImpulseHint from '../ImpulseHint.svelte';
  import FrageTour from '../../trip/FrageTour.svelte';
  import { heute } from './kontext.js';
  import { UP_ROOM } from '../../immerso/zaehlen.js'; // the same number decides where «Immer so?» has room

  const h = heute();
  let { line = false } = $props();
  const UP_N = UP_ROOM;
  let allRows = $state(false);
  let openHints = $state({}); // a row's longer explanation («More»), by the row's key
  const act = h.act;
  const backingUp = $derived(h.backingUp);
  const calmRows = $derived(h.calmRows);
  const cheers = $derived(h.cheers);
  const cleanAsk = $derived(h.cleanAsk);
  const cleanTests = h.cleanTests;
  const medQ = $derived(h.medQ);
  const nachtragActs = $derived(h.nachtragActs);
  const night = $derived(h.night);
  const notice = $derived(h.notice);
  const now = $derived(h.now);
  const on = h.on;
  const quick = $derived(h.quick);
  const ready = $derived(h.ready);
  const tests = $derived(h.tests);
  const today = $derived(h.today);
  const trips = $derived(h.trips);
  const undoNotice = h.undoNotice;
  const undoQuick = h.undoQuick;
  const upRows = $derived(h.upRows);
  const upShown = $derived(allRows ? upRows : upRows.slice(0, UP_N));
  const wx = $derived(h.wx);
</script>

{#snippet upRow(r, line = false)}
    <li class="row {r.tone}" data-row={r.key.split(':')[0]}>
      {#if r.tone === 'party'}<PartyPopper size={20} aria-hidden="true" />{:else if r.ic}<span class="rico" aria-hidden="true"><r.ic size={18} /></span>{:else}<span class="dot" aria-hidden="true"></span>{/if}
      {#if r.key === 'tests' && cleanAsk}
        <span class="tx">{tn(tests.length, 'Archive {n} test trip? It stays in your data, Today leaves it out.', 'Archive {n} test trips? They stay in your data, Today leaves them out.')}</span>
        <span class="ra"><button type="button" class="btn sm" onclick={cleanTests}>{t('Archive')}</button><button type="button" class="lkb" onclick={h.cancelClean}>{t('Cancel')}</button></span>
      {:else}
        <span class="tx" title={line && !allRows ? r.text : undefined}>{#if r.st}<span class="tsw"><TripState state={r.st} /></span>{/if}{line && !allRows ? (r.short ?? r.text) : r.text}{#if r.hint}
          <button type="button" class="lkb hintbtn" aria-expanded={!!openHints[r.key]} onclick={() => (openHints[r.key] = !openHints[r.key])}>{t('More')}</button>
          {#if openHints[r.key]}<span class="rhint" data-row-hint>{r.hint}</span>{/if}
        {/if}</span>
        {#if r.frage}
          <!-- «Bist du gefahren?»: the same buttons, suggestion and Undo as on the trip's page -->
          <div class="frg"><FrageTour trip={r.frage} onanswered={h.say} /></div>
        {:else if r.act2?.run}
          <!-- TZ-2: two answers («Ja · Nicht gefahren», «Rückblick · Alles gut») stay together on one line -->
          <span class="ra"><button type="button" class="btn sm" onclick={() => act(r)}>{r.act.label}</button><button type="button" class={r.act2.quiet ? 'lkb' : 'btn sm'} onclick={r.act2.run}>{r.act2.label}</button></span>
        {:else}
        {#if r.act}
          {#if r.act.href}<a class="lk" href={r.act.href} onclick={() => act(r)}>{r.act.label}</a>
          {:else if r.act.care}<button type="button" class="btn sm" onclick={() => act(r)}>{r.act.label}</button>
          {:else}<button type="button" class="btn sm" disabled={r.act.busy && backingUp} onclick={() => act(r)}>{r.act.label}</button>{/if}
        {/if}
        {#if r.act2}<a class="lk" href={r.act2.href} onclick={() => r.act2.trip && openTrip(r.act2.trip)}>{r.act2.label}</a>{/if}
        {/if}
        {#if r.later}<button type="button" class="lkb" onclick={r.later}>{t('later')}</button>{/if}
      {/if}
    </li>
{/snippet}
<div class="impw" class:line data-section="today">
  {#if ready && $medQ}<div class="nhw"><NachtragHint {today} log={$medQ.log} acts={nachtragActs} /></div>{/if}
  {#if cheers.length}
    <section class="cheers" aria-label={t('Well done')} data-cheers>
      <ul>
        {#each cheers as r (r.key)}<li data-row={r.key.split(':')[0]}><PartyPopper size={16} aria-hidden="true" /><span>{r.text}</span></li>{/each}
      </ul>
    </section>
  {/if}
  <section class="imp" class:ln={line} class:open={line && allRows} aria-labelledby="imp-h">
    <div class="ih"><span class="ico" aria-hidden="true"><Sun size={16} /></span><h2 id="imp-h">{t('Up now')}</h2>{#if upRows.length}<span class="cnt num" aria-hidden="true">{upRows.length}</span>{/if}</div>
    {#if notice}<p class="notice" role="status"><span>{notice.text}</span>{#if notice.undo}<button type="button" class="btn sm" onclick={undoNotice}>{t('Undo')}</button>{/if}</p>{/if}
    {#if quick}
      <div class="notice" role="status"><span>{t('Saved: {trip}.', { trip: quick.trip.title })}</span>{#if quick.undo}<button type="button" class="btn sm" onclick={undoQuick}>{t('Undo')}</button>{/if}</div>
      {#if quick.offer}<TemplateOffer trip={quick.trip} name={quick.offer} />{/if}
    {/if}
    {#if upRows.length}
      <ul>
        {#each line ? (allRows ? upRows : upRows.slice(0, 2)) : upShown as r (r.key)}
          {@render upRow(r, line)}
        {/each}
      </ul>
      {#if upRows.length > (line ? 2 : UP_N)}<button type="button" class="lkb more" aria-expanded={allRows} onclick={() => (allRows = !allRows)}>{allRows ? t('Show fewer') : t('Show all {n}', { n: upRows.length })}{#if line && !allRows}<ChevronRight size={16} aria-hidden="true" />{/if}</button>{/if}
    {:else if ready}
      <p class="calm">{t('Nothing urgent. Enjoy the day.')}</p>
    {/if}
    {#if calmRows.length}
      <details class="good" data-good>
        <summary class="lrow"><span class="m t">{t('Good to know')} <span class="num">· {calmRows.length}</span></span><ChevronRight class="chev" size={16} aria-hidden="true" /></summary>
        <ul>
          {#each calmRows as r (r.key)}{@render upRow(r, false)}{/each}
        </ul>
      </details>
    {/if}
    {#if ready}<button type="button" class="lkb rowsbtn" onclick={h.openRowsSheet} data-rows-open>{t('Choose rows')}</button>{/if}
    {#if ready && !night}<div class="impl"><WesentlichHint {today} /></div>{/if}
    {#if ready && !line && !night}<div class="impl"><ImpulseHint {today} {now} dry={wx?.dry ?? null} /></div>{/if}
  </section>
</div>

<style>
  .lk,
  .lkb {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    text-decoration-thickness: 1.5px;
    cursor: pointer;
  }
  /* «Jetzt dran»: the long explanation of a row waits behind «More» (Noah 05.11.2026 «2a») */
  .hintbtn {
    min-height: 32px;
    margin-left: var(--sp-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .rhint {
    display: block;
    margin-top: var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  /* v0.125.0 TZ-1: the state pill on its own line above the text of a row in «Heute wichtig» */
  .tsw {
    display: flex;
    margin-bottom: 2px;
  }
  /* the tile is a column: the «Well done» line on top, the card fills the rest (height 100% on the card
     made it overflow by the height of that line onto the next tile, phone 0.165.0) */
  .impw {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .imp {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    box-sizing: border-box;
    min-width: 0;
    padding: 14px 18px 8px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  /* v0.101.0 Design-Refresh P2 (H1): the tile head, an icon in a grey square, the name, the count */
  .ih {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
  }
  .ih h2 {
    flex: 1;
    margin: 0;
    font: 600 var(--fs-card)/1.3 var(--font-body);
  }
  .ico {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .cnt {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .imp ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    min-height: var(--row-m);
    padding: 4px 0;
    border-bottom: 1px solid var(--line);
  }
  .row:last-child {
    border-bottom: 0;
  }
  .row .tx {
    flex: 1 1 200px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .row .dot {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--ink-3);
  }
  .row.bad .dot {
    background: var(--bad);
  }
  .row.warn .dot {
    background: var(--warn);
  }
  .row.eve .dot {
    background: var(--accent);
  }
  .row.quiet {
    color: var(--ink-2);
    font-size: 15px;
  }
  .row.quiet .dot {
    background: transparent;
    border: 1.5px solid var(--line-strong);
  }
  .cheers ul {
    display: grid;
    gap: 2px;
    margin: 0 0 var(--sp-2);
    padding: 0;
    list-style: none;
  }
  .cheers li {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    color: var(--ink-2);
    font-size: var(--fs-body);
    line-height: 1.4;
  }
  .cheers li :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--accent);
  }
  .row.party {
    margin: 4px 0;
    padding: 6px 12px;
    border: 0;
    border-radius: 12px;
    background: var(--accent-soft);
  }
  .row.party :global(svg) {
    color: var(--accent);
    flex: none;
  }
  /* «Bist du gefahren?»: on a computer beside the words, on a phone under them, the buttons in one row (FrageTour.svelte) */
  .frg {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }
  @media (max-width: 700px) {
    .frg {
      flex: 1 1 100%;
    }
  }
  .ra {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .row .btn.sm {
    min-height: var(--tap);
    border-radius: 22px;
    padding-inline: 14px;
  }
  .more {
    align-self: flex-start;
    color: var(--ink-2);
    font-size: 14px;
  }
  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    margin: 4px 0 6px;
    padding: 6px 10px;
    border-radius: 10px;
    background: var(--accent-soft);
    font-weight: 500;
  }
  .notice span {
    min-width: 0;
    overflow-wrap: break-word;
  }
  /* «Gut zu wissen» (Noah 05.11.2026 «3a»): the calm hints, folded under «Up now» */
  .good {
    margin-top: var(--sp-2);
    border-top: 1px solid var(--line);
  }
  /* the shared row «summary.lrow» brings the arrow; the card already pads the sides */
  .good summary {
    min-height: var(--tap);
    padding-inline: 0;
    color: var(--ink-2);
    font-size: var(--fs-body);
  }
  .good summary:hover {
    background: none;
  }
  .good summary .t {
    font-weight: 400;
  }
  .rowsbtn {
    min-height: var(--tap);
    margin-top: var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .calm {
    margin: 8px 0;
    color: var(--ink-2);
  }
  /* 0.155.0 HN4 2a: «Important today» as one line under the day card; «Show all» opens the list below */
  .imp.ln {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 18px;
    padding: 6px 16px;
  }
  .imp.ln .ih {
    padding: 0;
    border: 0;
  }
  .imp.ln .ih h2 {
    flex: none;
  }
  .imp.ln ul {
    display: flex;
    flex: 1 1 320px;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 18px;
    min-width: 0;
  }
  .imp.ln .row {
    flex-wrap: nowrap;
    gap: 8px;
    min-height: var(--tap);
    max-width: 100%;
    padding: 0;
    border: 0;
    font-size: var(--fs-small);
  }
  .imp.ln .row .tx {
    flex: 0 1 auto;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .imp.ln .row.party {
    margin: 0;
    padding: 0 10px;
  }
  .imp.ln .row .btn.sm {
    min-height: var(--tap);
    padding-inline: 12px;
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .imp.ln .more {
    align-self: center;
    margin-left: auto;
    gap: 2px;
    color: var(--accent);
    font-weight: 600;
    white-space: nowrap;
  }
  .imp.ln .notice,
  .imp.ln .calm {
    flex-basis: 100%;
  }
  .imp.ln .calm {
    flex-basis: auto;
    margin: 0;
    font-size: var(--fs-small);
  }
  .imp.ln.open ul {
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
  }
  .imp.ln.open .row {
    flex-wrap: wrap;
    border-bottom: 1px solid var(--line);
  }
  .imp.ln.open .row .tx {
    flex: 1 1 200px;
    white-space: normal;
  }
  @media (max-width: 719px) {
    .imp.ln {
      padding: 6px 12px;
    }
    .imp.ln .row {
      flex-wrap: wrap;
      padding: 4px 0;
    }
    .imp.ln .row .tx {
      flex: 1 1 140px;
      white-space: normal;
    }
    .imp.ln .more {
      margin-left: 0;
    }
  }
  /* «Heute neu» A «Ein Blick» (Noah 20.10.2026 «1A»): the row icons of «Up now» (the personal sentence is the block Satz) */
  .imp {
    scroll-margin-top: 72px;
  }
  .rico {
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--hi-soft);
    color: var(--hi);
  }
  .row.now .tx {
    font-weight: 600;
  }
  .nhw:not(:empty) {
    margin-bottom: 10px;
  }
  .impl {
    margin-top: auto;
    padding: 10px 0 6px;
  }
  .impl :global(.ih) {
    border: 0;
    box-shadow: none;
    padding: 0;
    background: transparent;
  }
</style>
