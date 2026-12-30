<script>
  import { activeBikes } from '../bikeretire.js';
  import { lastBikeChoice } from '../lastchoice.js';
  import { backClose } from '../ui/backclose.js';
  import { localDay } from '../localday.js';
  /**
   * "New" (v0.19.6, start page answers 4a and 8a): every way to create something, in one place.
   * Desktop: the orange "New" in the top bar; phone: the + in the middle of the bottom bar.
   * v0.30.0 (Noah, finding 2): "Plan a trip" opens the "New trip" window straight away with the
   * standard set; the area, a template or a copy of the last trip are chosen in that window.
   * v0.125.0 A-J1 (mockup, Noah «aj-aj5 ok», answer 1a): «Workshop visit» opens the real visit window
   * (BikeQuickDialog 'visit', km and last workshop filled in), no note any more. After saving: the bike's
   * «Workshop & receipts» with «Workshop visit saved. · Undo».
   * Eigene Listen (Noah 14.10.2026 «1a und b», «3a 5a»): «Merken» first, with a to-do and a new list (PL1), and
   * the quick field on top: type first, the app suggests To-do, Liste or Notiz (merken/quick.js), one tap each.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { sortBikes } from '../bikes.js';
  import { newTrip, addItem, quickRide, wantBike } from '../nav.js';
  import { t, num } from '../i18n.svelte.js';
  import { parseKm } from '../care.js';
  import TypoZeile from '../typo/TypoZeile.svelte';
  import { saveReadingAsked } from '../care/kmgapask.js'; // Velo-Idee 72
  import { startBike } from '../problems.js';
  import { bikesHash } from '../bikes.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { removeVisit } from '../visitdb.js';
  import {  Route, Bike, Activity, Backpack, Package, Plus, TriangleAlert, Receipt, StickyNote, X, ListTodo, ListChecks, ScanLine, Siren, Sunrise, Moon , CircleCheck, NotebookPen, Lightbulb, Dices, Scale, Wrench } from '@lucide/svelte';
  import { suggestKind, listFrom } from '../merken/quick.js';

  let { mode = $bindable(null), onnote } = $props();
  let visitOpen = $state(false);
  let amveloOpen = $state(false); // «Am Velo gemacht» (Noah 29.12.2026): what you did on a bike; its window loads on first use
  let amveloJob = $state(null); // a job chosen before (openNew('amvelo:chain'), the tile on Heute)
  let surpriseOpen = $state(false); // Einzelidee Heute 2: the surprise round (its window loads on first use)
  let todoOpen = $state(false);
  let listOpen = $state(false);
  let quick = $state('');
  let todoText = $state('');
  let listStart = $state({ name: '', points: [] });
  const kind = $derived(suggestKind(quick));
  function take(k = kind) {
    const tx = quick.trim();
    if (!k) return;
    quick = '';
    if (k === 'todo') run(() => ((todoText = tx), (todoOpen = true)));
    else if (k === 'list') run(() => ((listStart = listFrom(tx)), (listOpen = true)));
    else run(() => onnote(tx));
  }
  const QUICK = [
    ['todo', 'To-do'],
    ['list', 'List'],
    ['note', 'Note|group'],
  ];
  function todoSaved(r) {
    if (r?.undo) offerDone(t('Saved in Calendar › Remember.'), r.undo);
  }
  function listMade(r) {
    if (!r?.list) return;
    location.hash = `#/calendar/list/${r.list.id}`;
    offerDone(t('List «{name}» created.', { name: r.list.name }), r.undo);
  }
  const lastBike = lastBikeChoice; // P3b 4a
  function visitSaved({ bikeId, id }) {
    location.hash = bikesHash({ tab: 'shop', bike: bikeId });
    offerDone(t('Workshop visit saved.'), id ? () => removeVisit(id) : null); // «Verschleiss»: also its point on the counter
  }

  const bikesQ = liveQuery(() => db.bikes.toArray());
  const bikes = $derived(sortBikes(activeBikes($bikesQ ?? [])));

  let dialog = $state();
  $effect(() => {
    if (mode === 'visit') return void ((mode = null), (visitOpen = true)); // openNew('visit')
    if (typeof mode === 'string' && mode.startsWith('amvelo')) {
      amveloJob = mode.split(':')[1] ?? null; // openNew('amvelo') or openNew('amvelo:chain')
      return void ((mode = null), (amveloOpen = true));
    }
    if (mode && dialog && !dialog.open) dialog.showModal();
    if (!mode && dialog?.open) dialog.close();
  });
  const close = () => (mode = null);
  const run = (fn) => {
    close();
    fn();
  };

  // km for a bike
  let bikeId = $state('');
  let km = $state('');
  let kmLeft = $state(false); // Tippfehler-Frage (Noah 22.11.2026 «1-5 a»): the quiet line shows after the field was left
  let kmMsg = $state('');
  const kmBike = $derived(bikes.find((b) => b.id === bikeId) ?? bikes[0] ?? null);
  async function saveKm(event) {
    event.preventDefault();
    const n = parseKm(km); // v0.30.1 (D1): "2'287", "2.287", "2 287"
    if (!kmBike || n == null || Number.isNaN(n)) return (kmMsg = t('Type the km as a whole number, e.g. 12400.'));
    // v0.68.0: a new entry in the ride ledger, nothing overwritten; Velo-Idee 72: a jump asks first
    const how = await saveReadingAsked(db, kmBike, n, { date: localDay() });
    if (how === 'again') return (kmMsg = t('Nothing saved. Type the km again.'));
    kmMsg = t('{bike}: {km} km saved.', { bike: kmBike.name, km: num(n) });
    km = '';
    kmLeft = false;
    setTimeout(close, 900);
  }
</script>

<dialog class="sheet new" bind:this={dialog} use:backClose onclose={() => ((mode = null), (kmMsg = ''))} aria-labelledby="new-h">
  <div class="top vd-head">
    <div>
      <h2 id="new-h" class="title">{mode === 'km' ? t('Log km') : mode === 'problem' ? t('Problem with a bike') : t('New')}</h2>
      {#if mode !== 'km' && mode !== 'problem'}<p class="lead">{t('What would you like to add?')}</p>{/if}
    </div>
    <button type="button" class="x" onclick={close} aria-label={t('Close')}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if mode === 'problem'}
    {#await import('./ProblemForm.svelte') then { default: ProblemForm }}<ProblemForm {bikes} ondone={close} />{/await}
  {:else if mode === 'km'}
    <form class="km" onsubmit={saveKm}>
      <label><span class="lbl">{t('Bike')}</span>
        <select class="sel" value={kmBike?.id ?? ''} onchange={(e) => (bikeId = e.currentTarget.value)}>
          {#each bikes as b (b.id)}<option value={b.id}>{b.name}{b.km != null ? ` · ${t('now {km} km', { km: num(b.km) })}` : ''}</option>{/each}
        </select>
      </label>
      <label><span class="lbl">{t('km on the counter')}</span>
        <!-- svelte-ignore a11y_autofocus -->
        <input class="inp num" type="text" inputmode="decimal" enterkeyhint="done" bind:value={km} placeholder={kmBike?.km != null ? String(kmBike.km) : t('e.g. 2400')} onblur={() => (kmLeft = true)} autofocus />
      </label>
      <TypoZeile kind="counterKm" text={String(parseKm(km) ?? '')} last={kmBike?.km ?? null} shown={kmLeft} onuse={(v) => (km = String(v))} />
      <button type="submit" class="btn hi">{t('Save km')}</button>
      {#if kmMsg}<p class="msg" role="status">{kmMsg}</p>{/if}
      <p class="small">{t('Or import your rides in Debrief: the km of a trip are added to its bike.')}</p>
    </form>
  {:else}
    <!-- Nutzersicht 4 (Noah 23.11.2026 «1-5a»): «Plan a trip» and «Quick start» first, then To-do, List, Checks -->
    <!-- v0.101.0 Design-Refresh P2 (H7): the same 9 ways, in groups by area, «Plan a trip» on top -->
    <h3 class="ngrp">{t('Trips|place')}</h3>
    <ul class="opts">
      <li class="wide"><button type="button" class="opt hi" onclick={() => run(() => newTrip('standard'))}><span class="ic" aria-hidden="true"><Route size={20} /></span><span class="tx"><b>{t('Plan a trip')}</b><span>{t('Name, date, sport and packing list')}</span></span></button></li>
      <li><button type="button" class="opt" onclick={() => run(quickRide)}><span class="ic" aria-hidden="true"><Bike size={20} /></span><span class="tx"><b>{t('Quick start')}</b><span>{t('today, 2.5 h, the bike ridden last')}</span></span></button></li>
      <!-- Nutzersicht 4 / Häufiges nach vorn (Noah 23.11.2026 «5a»): weighing the bags is one tap from every page -->
      <li><a class="opt" href="#/pack?weigh" onclick={close} data-new-weigh><span class="ic" aria-hidden="true"><Scale size={20} /></span><span class="tx"><b>{t('Weigh bags')}</b><span>{t('On the start day: each packed bag on the scale')}</span></span></a></li>
      <li><button type="button" class="opt" onclick={() => run(() => (surpriseOpen = true))} data-new-surprise><span class="ic" aria-hidden="true"><Dices size={20} /></span><span class="tx"><b>{t('Surprise round')}</b><span>{t('Adventure and time: a round you do not know yet')}</span></span></button></li>
      <li><a class="opt" href="#/debrief/ride" onclick={close}><span class="ic" aria-hidden="true"><Activity size={20} /></span><span class="tx"><b>{t('Upload ride')}</b><span>{t('GPX: pauses, planned vs real, learnings')}</span></span></a></li>
      <li><a class="opt" href="#/pack/templates" onclick={close}><span class="ic" aria-hidden="true"><Backpack size={20} /></span><span class="tx"><b>{t('Template')}</b><span>{t('From the open trip, in Templates')}</span></span></a></li>
    </ul>
    <!-- PL1 (Noah «5a»): «Merken» first -->
    <h3 class="ngrp">{t('Remember')}</h3>
    <ul class="opts">
      <li><button type="button" class="opt" onclick={() => run(() => ((todoText = ''), (todoOpen = true)))}><span class="ic" aria-hidden="true"><ListTodo size={20} /></span><span class="tx"><b>{t('To-do')}</b><span>{t('With a date and a reminder if you like')}</span></span></button></li>
      <li><button type="button" class="opt" onclick={() => run(() => ((listStart = { name: '', points: [] }), (listOpen = true)))}><span class="ic" aria-hidden="true"><ListChecks size={20} /></span><span class="tx"><b>{t('List')}</b><span>{t('Any list, to tick or as notes')}</span></span></button></li>
    </ul>
    <!-- «Alles finden 2» (new proposal): the daily checks at any hour, not only from their tile on Heute -->
    <h3 class="ngrp">{t('Check|group')}</h3>
    <ul class="opts">
      <li><a class="opt" href="#/check/morning" onclick={close} data-new-check="morning"><span class="ic" aria-hidden="true"><Sunrise size={20} /></span><span class="tx"><b>{t('Morning check')}</b><span>{t('Sleep, energy, mood')}</span></span></a></li>
      <li><a class="opt" href="#/check/evening" onclick={close} data-new-check="evening"><span class="ic" aria-hidden="true"><Moon size={20} /></span><span class="tx"><b>{t('Evening check')}</b><span>{t('How the day was')}</span></span></a></li>
    </ul>
    <h3 class="ngrp">{t('Gear|place')}</h3>
    <ul class="opts">
      <li><button type="button" class="opt" onclick={() => run(addItem)}><span class="ic" aria-hidden="true"><Package size={20} /></span><span class="tx"><b>{t('Gear item')}</b><span>{t('Name, weight, bag')}</span></span></button></li>
    </ul>
    <h3 class="ngrp">{t('Bikes|place')}</h3>
    <ul class="opts">
      <!-- v0.125.0 A-J1: the visit first (the real window, no note), then the problem, then the km -->
      {#if bikes.length}<li><button type="button" class="opt" onclick={() => run(() => ((amveloJob = null), (amveloOpen = true)))} data-new-amvelo><span class="ic" aria-hidden="true"><Wrench size={20} /></span><span class="tx"><b>{t('Done on the bike')}</b><span>{t('Chain lubed, washed, sealant, tyres')}</span></span></button></li>{/if}
      {#if bikes.length}<li><button type="button" class="opt" onclick={() => run(() => (visitOpen = true))}><span class="ic" aria-hidden="true"><Receipt size={20} /></span><span class="tx"><b>{t('Workshop visit')}</b><span>{t('Opens the visit, km already filled in')}</span></span></button></li>{/if}
      <!-- v0.45.2 (Noah on the bike): several problems with one bike at once, into Bike care -->
      {#if bikes.length}<li><button type="button" class="opt" onclick={() => (mode = 'problem')}><span class="ic" aria-hidden="true"><TriangleAlert size={20} /></span><span class="tx"><b>{t('Problem with a bike')}</b><span>{t('Air, saddle, battery: one per line')}</span></span></button></li>{/if}
      <li><button type="button" class="opt" onclick={() => (mode = 'km')}><span class="ic" aria-hidden="true"><Plus size={20} /></span><span class="tx"><b>{t('Log km')}</b><span>{t('What the counter says')}</span></span></button></li>
      <!-- Klick-Rundgang H19 (Noah «1a»): a new bike from the + menu too -->
      <li><button type="button" class="opt" onclick={() => run(() => (wantBike(), (location.hash = '#/bikes')))} data-new-bike><span class="ic" aria-hidden="true"><Bike size={20} /></span><span class="tx"><b>{t('Add bike')}</b><span>{t('Name, kind and km')}</span></span></button></li>
    </ul>
    <!-- Klick-Rundgang H19 (Noah «1a»): Aktiv and the diary from the + menu -->
    <h3 class="ngrp">{t('Active|place')}</h3>
    <ul class="opts">
      <li><a class="opt" href="#/flow" onclick={close} data-new-tick><span class="ic" aria-hidden="true"><CircleCheck size={20} /></span><span class="tx"><b>{t('Tick an activity')}</b><span>{t('Opens Aktiv with your tiles')}</span></span></a></li>
      <li><a class="opt" href="#/tagebuch?neu" onclick={close} data-new-diary><span class="ic" aria-hidden="true"><NotebookPen size={20} /></span><span class="tx"><b>{t('Diary entry')}</b><span>{t('Today, with the time; write or dictate')}</span></span></a></li>
    </ul>
    <h3 class="ngrp">{t('Note|group')}</h3>
    <ul class="opts">
      <li><button type="button" class="opt" onclick={() => run(() => onnote(''))}><span class="ic" aria-hidden="true"><StickyNote size={20} /></span><span class="tx"><b>{t('Note + photo')}</b><span>{t('"What was missing", "This is broken"')}</span></span></button></li>
      <!-- Sitemap 24.11.2026 (Noah «Logbuch nach vorne»): write down what is missing from the + menu; opens the empty entry -->
      <li><a class="opt" href="#/me/logbuch?neu" onclick={close} data-new-log><span class="ic" aria-hidden="true"><NotebookPen size={20} /></span><span class="tx"><b>{t('Write down an improvement')}</b><span>{t('What bothers you or is missing in the app')}</span></span></a></li>
      <!-- Dokumente-PDF (Noah 15.10.2026): photograph a document, it becomes a PDF in Ich › Dokumente -->
      <li><a class="opt" href="#/inspiration" onclick={close} data-new-insp><span class="ic" aria-hidden="true"><Lightbulb size={20} /></span><span class="tx"><b>{t('Inspiration link')}</b><span>{t('A rig, a route, a video: paste the link')}</span></span></a></li>
      <li><a class="opt" href="#/me/docs/scan" onclick={close}><span class="ic" aria-hidden="true"><ScanLine size={20} /></span><span class="tx"><b>{t('Photograph document')}</b><span>{t('Becomes a PDF in «Imported PDFs»')}</span></span></a></li>
    </ul>
    <!-- Nutzersicht 4: the quick field and the emergency at the bottom (the emergency stays red, now small) -->
    <!-- PL1 (Noah «3a»): the quick field, the app suggests what it is -->
    <form class="quick" onsubmit={(e) => (e.preventDefault(), take())}>
      <input class="inp" bind:value={quick} maxlength="160" enterkeyhint="done" placeholder={t('Type what you want to keep …')} aria-label={t('Quick field')} />
      {#if kind}
        <div class="qk" role="group" aria-label={t('What is it?')}>
          {#each QUICK as [k, label] (k)}<button type="button" class="qchip" aria-pressed={kind === k} onclick={() => take(k)}>{t(label)}{#if kind === k}{' · '}{t('suggested')}{/if}</button>{/each}
        </div>
      {/if}
    </form>
    <!-- «Alles finden 2» (Noah 22.10.2026 «1a», new proposal): the emergency was 5 taps deep (Touren › Skitouren ›
         Berg und Notfall); here it is one tap from every page -->
    <a class="sos" href="#/mountain/sos" onclick={close} data-new-sos><Siren size={20} aria-hidden="true" /><span><b>{t('Emergency: show my location')}</b><small>{t('Rega 1414 and 112, also offline')}</small></span></a>
  {/if}
</dialog>
{#if amveloOpen}{#await import('../amvelo/AmVeloSheet.svelte') then { default: AmVeloSheet }}<AmVeloSheet job={amveloJob} onclose={() => (amveloOpen = false)} />{/await}{/if}
{#if surpriseOpen}{#await import('../ueberraschung/SurpriseSheet.svelte') then m}<m.default onclose={() => (surpriseOpen = false)} />{:catch}{/await}{/if}
{#if todoOpen}{#await import('../merken/TodoSheet.svelte') then { default: TodoSheet }}<TodoSheet text={todoText} onclose={() => (todoOpen = false)} ondone={todoSaved} />{/await}{/if}
{#if listOpen}{#await import('../merken/ListSheet.svelte') then { default: ListSheet }}<ListSheet start={listStart.name} points={listStart.points} onclose={() => (listOpen = false)} ondone={listMade} />{/await}{/if}
{#if visitOpen}
  {#await import('../hubs/BikeQuickDialog.svelte') then { default: BikeQuickDialog }}<BikeQuickDialog kind="visit" {bikes} bikeId={startBike(bikes, { last: lastBike() })} cameraFirst onsaved={visitSaved} onclose={() => (visitOpen = false)} />{/await}
{/if}

<style>
  .sos {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
    margin: 12px 0 4px;
    padding: 6px 12px;
    border: 1.5px solid var(--bad);
    border-radius: 12px;
    font-size: var(--fs-small);
    color: var(--bad);
    text-decoration: none;
  }
  .sos span {
    display: grid;
    gap: 2px;
  }
  .sos small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .quick {
    display: grid;
    gap: 8px;
    margin: 12px 0 4px;
  }
  .qk {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .qchip {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1.5px solid var(--line);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .qchip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .new {
    width: min(760px, calc(100vw - 24px));
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 8px;
  }
  .top h2 {
    margin: 0;
  }
  .lead {
    margin: 2px 0 0;
    color: var(--ink-2);
  }
  .x {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink);
    cursor: pointer;
  }
  .x:hover {
    background: var(--paper-2);
  }
  /* v0.101.0 Design-Refresh P2 (H7): small group heads, the ways as cards with an icon */
  .ngrp {
    margin: 14px 0 6px;
    color: var(--ink-2);
    font: 600 var(--fs-tiny)/1.4 var(--font-body);
  }
  .opts {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  @media (min-width: 560px) {
    .opts {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .opts .wide {
      grid-column: 1 / -1;
    }
  }
  .opt {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 100%;
    min-height: 64px;
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    box-sizing: border-box;
  }
  .opt:hover,
  .opt:focus-visible {
    border-color: var(--ink-3);
    background: var(--paper-2);
  }
  .opt.hi {
    border-color: transparent;
    background: var(--hi-soft);
  }
  .ic {
    display: grid;
    flex: none;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 8px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .opt.hi .ic {
    background: var(--hi);
    color: var(--hi-ink);
  }
  .tx {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .tx b {
    font-weight: 600;
    overflow-wrap: break-word;
    hyphens: auto; /* «Überraschungsrunde» in a narrow card breaks at a syllable with a hyphen, not mid-letter */
  }
  .tx span {
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .km {
    display: grid;
    gap: 12px;
  }
  .km label {
    display: grid;
    gap: 4px;
  }
  .km .btn {
    justify-self: start;
  }
  .msg {
    margin: 0;
    color: var(--ink);
    font-weight: 600;
  }
  .small {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
</style>
