<script>
  import { readLite } from '../actlite.js';
  /**
   * Paket K #280 «Bereit für heute?» + #206 «Hör-Tipp pro Tourart»: a calm card on the tour morning
   * (Unterwegs) and on every planned tour (Packen). From the night (Fitbit) and the last rides one line,
   * e.g. «eher kürzer», with the signs behind it; observation only. Below, your podcast or playlist for
   * this kind of tour, one tap away; add, rename and delete your own links (bereit.js).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { addDays, NORMAL_DAYS } from '../health.js';
  import { domainOf } from '../domains.js';
  import { kindText } from '../sports.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { startsTomorrow } from './morgen.js';
  import Morgen from './Morgen.svelte';
  import { HFV_KEY, cleanHfv, hfvLimit as hfvLimitOf } from '../home/hfv.js';
  import HoerenFolge from './HoerenFolge.svelte';
  import FuerDieFahrt from '../hoeren/FuerDieFahrt.svelte';
  import TourBuch from '../hoeren/TourBuch.svelte'; // «Hörbuch für die Tour» (Noah 21.12.2026, idea 1 «1b»): one audiobook for this tour
  import { rideMinutes } from '../hoeren/fahrt.js';
  import { tourDayText } from '../hoeren/tourbuch-text.js';
  import { hoursOf as rideHoursOf } from '../situation.js';
  import YtVorschlag from '../hoeren/YtVorschlag.svelte'; // «Video-Vorschläge» (Noah 20.12.2026 «3a»): videos for this kind of tour
  import { tourTerm } from '../hoeren/ytthemen.js'; // «Für die Fahrt» (Noah 20.12.2026 «1a»): the riding time filled with things to listen to
  import { linkTarget } from '../hoeren/tour.js';
  import { readiness, kmByDay, LEVEL_TEXT, SHORT_TEXT, LISTEN_KEY, tipsOf, tipsFor, addTip, renameTip, dropTip } from './bereit.js';
  import { HeartPulse, Headphones, ExternalLink, Plus, Pencil, Trash2, Check, ChevronRight } from '@lucide/svelte';
  import './unterwegs.css';

  // fold (Unterwegs, Noah 24.11.2026 «1-5a»): one line «Bereit für heute? Alles im üblichen Bereich. Mehr ›»; the signs and the
  // listening tip open with «Mehr». On the evening before (Morgen) the card stays open, it asks something.
  let { trip, title = '', fold = false } = $props();
  const today = localDay();
  const from = (() => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 40);
    return d.toISOString().slice(0, 10);
  })();
  // 12 months of Fitbit days: «your usual» of the signs is the middle of 12 months, the same number as on Heute and Auswerten (Runde 6)
  const healthQ = liveQuery(() => db.healthDays.where('date').aboveOrEqual(addDays(today, -NORMAL_DAYS)).sortBy('date'));
  const actQ = liveQuery(() => readLite(db, (T) => T.where('day').aboveOrEqual(from).toArray()));
  const ridesQ = liveQuery(() => db.rides.toArray());
  const tipsQ = liveQuery(() => db.settings.get(LISTEN_KEY));
  const hfvQ = liveQuery(() => db.settings.get(HFV_KEY));
  // the limit of the HFV hint (Noah 29.11.2026 «4a»): a night over it makes «ok» a «well recovered»
  const hfvLimit = $derived(cleanHfv($hfvQ?.value).on ? hfvLimitOf({ health: $healthQ ?? [], today, settings: $hfvQ?.value }) : null);

  const r = $derived(readiness({ health: $healthQ ?? [], km: kmByDay($actQ ?? [], ($ridesQ ?? []).filter((x) => (x.date ?? '') >= from)), today, hfvLimit }));
  const domain = $derived(domainOf(trip));
  // Paket 4 «Bereit für morgen?»: on the evening before, the card asks about tomorrow and adds hints
  const tomorrow = $derived(startsTomorrow(trip, today));
  const all = $derived(tipsOf($tipsQ?.value));
  const tips = $derived(tipsFor(all, domain));
  const folded = $derived(fold && !tomorrow);
  const save = (list) => db.settings.put({ key: LISTEN_KEY, value: list });

  let adding = $state(false);
  let name = $state('');
  let url = $state('');
  let msg = $state('');
  let editing = $state(null);
  let editName = $state('');
  async function add(e) {
    e.preventDefault();
    const list = addTip(all, { domain, name, url });
    if (!list) return (msg = t('Paste a web address that starts with https://'));
    await save(list);
    name = url = msg = '';
    adding = false;
  }
  async function rename(e, id) {
    e.preventDefault();
    await save(renameTip(all, id, editName));
    editing = null;
  }
  async function drop(x) {
    if ((await askDelete({ title: t('Delete this listening tip?'), text: t('You can bring it back for 8 seconds afterwards.') })) !== 'delete') return;
    const before = all;
    await deleteWithUndo({ run: () => save(dropTip(before, x.id)), undo: () => save(before), text: t('"{name}" deleted.', { name: x.name }), name: x.name });
  }
</script>

{#snippet listenPart()}
  <div class="listen">
    <h3 class="uw-h3"><Headphones size={20} aria-hidden="true" /> {t('Listening tip for {kind}', { kind: kindText(trip, t) })}</h3>
    {#if tips.length}
      <ul class="tl">
        {#each tips as x (x.id)}
          <li>
            {#if editing === x.id}
              <form class="uw-row" onsubmit={(e) => rename(e, x.id)}>
                <input class="inp grow" bind:value={editName} aria-label={t('Name')} />
                <button type="submit" class="btn sm"><Check size={16} aria-hidden="true" />{t('Save')}</button>
              </form>
            {:else}
              <a class="btn uw-listen" href={x.url} target="_blank" rel="noopener noreferrer"><Headphones size={20} aria-hidden="true" /><span>{x.name}</span>{#if linkTarget(x.url)}<small class="host">{linkTarget(x.url)}</small>{/if}<ExternalLink size={14} aria-hidden="true" /><span class="sr">{t('(opens elsewhere)')}</span></a>
              <button type="button" class="tp-icon-btn" aria-label={t('Rename {name}', { name: x.name })} onclick={() => ((editing = x.id), (editName = x.name))}><Pencil size={16} aria-hidden="true" /></button>
              <button type="button" class="tp-icon-btn" aria-label={t('Delete {name}', { name: x.name })} onclick={() => drop(x)}><Trash2 size={16} aria-hidden="true" /></button>
            {/if}
          </li>
        {/each}
      </ul>
    {:else if !adding}
      <p class="tp-small tp-muted">{t('Your podcast or playlist for this kind of tour, one tap before you ride.')}</p>
    {/if}
    <HoerenFolge {domain} kind={kindText(trip, t)} />
    <FuerDieFahrt {trip} {domain} />
    <TourBuch {trip} rideMin={rideMinutes(rideHoursOf(trip))} day={tourDayText(trip.startDate, today)} />
    <YtVorschlag term={tourTerm(domain).term} label={t('Videos: {what}', { what: t(tourTerm(domain).name) })} place="tour" />
    {#if adding}
      <form class="addf" onsubmit={add}>
        <input class="inp" bind:value={name} placeholder={t('Name, e.g. Morning playlist')} aria-label={t('Name')} />
        <input class="inp" bind:value={url} type="url" inputmode="url" placeholder="https://open.spotify.com/…" aria-label={t('Link')} />
        {#if linkTarget(url)}<p class="tp-small tp-muted" data-listen-target>{t('The tip opens in {where}', { where: linkTarget(url) })}</p>{/if}
        <div class="uw-row"><button type="submit" class="btn ink" disabled={!url.trim()}>{t('Add')}</button><button type="button" class="btn" onclick={() => (adding = false)}>{t('Cancel')}</button></div>
        {#if msg}<p class="tp-small" role="alert">{msg}</p>{/if}
      </form>
    {:else}
      <button type="button" class="tp-link" onclick={() => (adding = true)}><Plus size={14} aria-hidden="true" /> {t('Add a listening tip')}</button>
    {/if}
  </div>
{/snippet}

{#if folded}
  <details class="card uw-ready uw-fold lv-{r.level}" data-bereit={r.level}>
    <summary>
      <span class="ib" aria-hidden="true"><HeartPulse size={20} /></span>
      <span class="grow"><b class="hd">{title || t('Ready for today?')}</b><span class="line">{r.good ? t('Well recovered: HRV {v} ms', { v: r.good.v }) : t(SHORT_TEXT[r.level])}</span></span>
      <span class="more">{t('More|ready')}<ChevronRight class="chev" size={16} aria-hidden="true" /></span>
    </summary>
    <div class="in">
      {#if r.signs.length}
        <ul class="signs">{#each r.signs as s (s.key)}<li>{t(s.text, s.vars)}</li>{/each}</ul>
      {/if}
      {#if r.data}<p class="uw-fine">{t('Only an observation from your data; you decide.')}</p>{/if}
      {@render listenPart()}
    </div>
  </details>
{:else}
<section class="card uw-ready lv-{r.level}" aria-labelledby="ready-h-{trip.id}" data-bereit={r.level}>
  <div class="uw-row">
    <span class="ib" aria-hidden="true"><HeartPulse size={20} /></span>
    <div class="grow">
      <h2 id="ready-h-{trip.id}" class="sh">{tomorrow ? t('Ready for tomorrow?') : title || t('Ready for today?')}</h2>
      <p class="line">{r.good ? (r.good.n != null ? t('Well recovered: HRV {v} ms, above your usual {n}. Enjoy the ride.', { v: r.good.v, n: r.good.n }) : t('Well recovered: HRV {v} ms. Enjoy the ride.', { v: r.good.v })) : t(LEVEL_TEXT[r.level])}</p>
    </div>
  </div>
  {#if r.signs.length}
    <ul class="signs">{#each r.signs as s (s.key)}<li>{t(s.text, s.vars)}</li>{/each}</ul>
  {/if}
  {#if r.data}<p class="uw-fine">{t('Only an observation from your data; you decide.')}</p>{/if}
  {#if tomorrow}<Morgen {trip} />{/if}

  {@render listenPart()}
</section>
{/if}

<style>
  .uw-ready {
    display: grid;
    gap: 8px;
    margin: 0 0 16px;
  }
  .uw-fold {
    display: block;
    padding: 0;
  }
  .uw-fold > summary {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
    padding: 8px 14px;
    list-style: none;
    cursor: pointer;
  }
  .uw-fold > summary::-webkit-details-marker {
    display: none;
  }
  .uw-fold .ib {
    flex: none;
    width: 32px;
    height: 32px;
  }
  .uw-fold .grow {
    min-width: 0;
  }
  .uw-fold .hd {
    display: block;
  }
  .uw-fold .line {
    display: block;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .more {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 2px;
    margin-left: auto;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 500;
  }
  .more :global(.chev) {
    transition: transform 0.15s;
  }
  .uw-fold[open] .more :global(.chev) {
    transform: rotate(90deg);
  }
  .uw-fold .in {
    display: grid;
    gap: 8px;
    padding: 0 14px 14px;
  }
  .ib {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: var(--paper-2);
  }
  .sh,
  .line {
    margin: 0;
  }
  .line {
    margin-top: 2px;
  }
  .lv-short .line,
  .lv-easy .line {
    font-weight: 600;
  }
  .signs {
    margin: 0;
    padding-left: 20px;
  }
  .listen .uw-h3 {
    margin-top: 6px;
  }
  .tl {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .tl li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .uw-listen {
    flex: 1;
    min-width: 0;
    justify-content: flex-start;
    gap: 8px;
  }
  .uw-listen span:first-of-type {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .uw-listen .host {
    flex: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .addf {
    display: grid;
    gap: 8px;
  }
</style>
