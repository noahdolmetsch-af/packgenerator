<script>
  /**
   * «Neuland»: one item (a canton, a pass, an own café …): when you were there first and on which trip,
   * found by the app or ticked by you, and what you can change: tick or untick (you always win), give
   * the app the decision back, rename, correct the place, hide (built-in) or delete (own).
   * item, what: the collection's word; visit: visitedOf() entry or null; auto: what the app found or null;
   * nope: the person said «not there»; tripName(id); today; on*: the actions (the page saves).
   */
  import { X, Check, Undo2, MapPin } from '@lucide/svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { backClose } from '../ui/backclose.js';
  import DateInput from '../ui/DateInput.svelte';
  import ItemProof from './ItemProof.svelte';
  import ItemWays from './ItemWays.svelte';
  import { dayLong } from '../review/fmt.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { item, what = '', label = '', visit = null, auto = null, nope = false, tripName = () => '', reachKm = 0.5, tracks = [], passes = false, lake = false, today, ontick, onuntick, onpassed, onclearnope, onedit, onhide, onremove, onclose } = $props();

  let dialog;
  // svelte-ignore state_referenced_locally
  let day = $state(today);
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const close = () => dialog?.close();
  const trip = $derived(visit?.tripId ? tripName(visit.tripId) : '');
  const hasPlace = $derived(Number.isFinite(item.lat) && Number.isFinite(item.lon));
  // «Jedes Ding hat ein ⋯» (Noah «5a» 02.01.2027, Fund F5 «Neuland-Pässe»): the same menu at the top in every state, not three buttons at the bottom of the scrolling part
  const verbs = $derived({
    rename: { run: () => (onedit?.(), close()), explain: hasPlace || item.own ? 'Change the name or the place' : 'Change the name' },
    ...(item.own ? { remove: () => (onremove?.(), close()) } : { hide: { run: () => (onhide?.(), close()), explain: 'Away from the list, you bring it back under the list' } }),
  });
  const extra = $derived(hasPlace ? [{ name: t('On the map'), explain: t('Opens the place in Google Maps'), icon: MapPin, run: () => window.open(`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`, '_blank', 'noopener') }] : []);
  const sub = $derived([what, Number.isFinite(item.alt) ? `${item.alt} m` : '', item.region ?? item.kt ?? ''].filter(Boolean).join(' · '));
</script>

<dialog class="sheet vdlg nl-item" bind:this={dialog} use:backClose {onclose} aria-labelledby="nli-h">
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="nli-h">{label || item.name}</h2>
      {#if sub}<p class="vd-sub">{sub}</p>{/if}
    </div>
    <ItemMenu name={label || item.name} {verbs} {extra} small={false} sheet />
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if visit}
    <div class="st ok">
      <Check size={20} aria-hidden="true" />
      <div>
        <p><b>{t('First time: {day}', { day: dayLong(visit.day) })}</b></p>
        {#if visit.tripId}<p><a href="#/debrief/{visit.tripId}">{trip ? t('On the trip «{name}»', { name: trip }) : t('Open the trip')}</a></p>{/if}
        <p class="q">{lake ? (visit.by === 'hand' ? t('Been there: ticked by you.') : t('Passed by: the app found it on your route.')) : visit.by === 'hand' ? t('Ticked by you.') : t('Found by the app on your route.')}</p>
      </div>
    </div>
    <ItemProof {item} found={auto} hand={visit.by === 'hand'} {reachKm} {tracks} />
    <ItemWays {item} {reachKm} {tracks} {passes} />
    {#if lake && visit.by !== 'hand'}
      <!-- the second stage (Noah «3a» 23.12.2026): the ride passed the lake; «been there» is a tap of yours, with the day -->
      <div class="tick">
        <label class="nl-lbl" for="nli-day">{t('Been at the lake on')}</label>
        <DateInput id="nli-day" bind:value={day} max={today} />
      </div>
    {/if}
    <div class="vd-foot">
      {#if lake && visit.by === 'hand' && auto}
        <button type="button" class="btn" data-nli-passed onclick={() => (onpassed?.(), close())}><Undo2 size={16} aria-hidden="true" />{t('Only passed by')}</button>
      {:else}
        <button type="button" class="btn" onclick={() => (onuntick?.(), close())}><Undo2 size={16} aria-hidden="true" />{t('I was not there')}</button>
      {/if}
      {#if lake && visit.by !== 'hand'}
        <button type="button" class="btn hi" data-nli-there onclick={() => (ontick?.(day || today), close())}><Check size={16} aria-hidden="true" />{t('I was at the lake')}</button>
      {/if}
    </div>
  {:else}
    <div class="st">
      <p>{nope ? t('You marked it as «not there». The app does not count it.') : t('Not been there yet.')}</p>
      {#if nope && auto}<p class="q">{t('The app found it on {day}.', { day: dayLong(auto.day) })}</p>{/if}
    </div>
    {#if nope && auto}<ItemProof {item} found={auto} {reachKm} {tracks} />{/if}
    <div class="tick">
      <label class="nl-lbl" for="nli-day">{lake ? t('Been at the lake on') : t('Been there on')}</label>
      <DateInput id="nli-day" bind:value={day} max={today} />
    </div>
    <div class="vd-foot">
      {#if nope}<button type="button" class="btn" onclick={() => (onclearnope?.(), close())}>{t('Let the app decide again')}</button>{/if}
      <button type="button" class="btn hi" onclick={() => (ontick?.(day || today), close())}><Check size={16} aria-hidden="true" />{lake ? t('I was at the lake') : t('I was there')}</button>
    </div>
  {/if}
</dialog>

<style>
  .nl-item {
    width: min(480px, calc(100vw - 24px));
  }
  .st {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .st.ok :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--ok);
  }
  .st p {
    margin: 0;
  }
  .st p + p {
    margin-top: 4px;
  }
  .st div {
    min-width: 0;
  }
  .q {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tick {
    display: grid;
    gap: 4px;
    margin-top: 14px;
  }
  .nl-lbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
</style>
