<script>
  /**
   * «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2): the «Einstieg» of a place (what you do here, what to expect, the tip
   * and the fact of the day, the small tour) is no longer a card on the page; it stands in the «?» window (nav/HelpButton) for a page
   * that has no help text of its own (HintCard). intro/AreaIntro.svelte on the page only says which place it is.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { INTRO_KEY, INTROS, tipsOf, introOf, offerTour, setOffered } from '../intro.js';
  import { tipOfDay, factOfDay } from '../pageinfo.js';
  import { pageInfo, dayContext } from '../pageinfo/store.svelte.js';
  import KindTag from '../pageinfo/KindTag.svelte';
  import { TOURS, stepCount } from '../tour.js';
  import { startTour } from '../tour/run.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';
  import { Check, Target, Moon, Map as MapIcon, Backpack, History, Scale, Boxes, ShoppingCart, Bike, Wrench, ListChecks, Timer, ChartLine, CalendarDays, Heart, Star, ShoppingBag, Sun, Copy, Shirt, Thermometer, Lightbulb } from '@lucide/svelte';

  let { place, onpick = () => {} } = $props();
  const ICON = { check: Check, goal: Target, moon: Moon, map: MapIcon, pack: Backpack, back: History, scale: Scale, blocks: Boxes, cart: ShoppingCart, bike: Bike, wrench: Wrench, list: ListChecks, timer: Timer, chart: ChartLine, calendar: CalendarDays, heart: Heart, star: Star, bag: ShoppingBag, sun: Sun, copy: Copy, shirt: Shirt, thermo: Thermometer };
  const intro = $derived(INTROS[place]);
  const today = localDay();
  const pi = pageInfo();
  const dc = dayContext(today);
  let raw = $state(undefined);
  $effect(() => {
    const sub = liveQuery(() => db.settings.get(INTRO_KEY)).subscribe({ next: (x) => (raw = x?.value) });
    return () => sub.unsubscribe();
  });
  const name = $derived(intro ? t(intro.name) : '');
  const hasTour = $derived(!!intro?.tour && !!TOURS[intro.tour]);
  const offer = $derived(hasTour && offerTour(raw, place));
  const tip = $derived(pi.loaded ? tipOfDay(pi.info, tipsOf(place), today, dc.ctx, { sourced: false }) : null);
  const fact = $derived(pi.loaded ? factOfDay(pi.info, tipsOf(place), today, tip?.id) : null);
  const tipText = (x) => (x.own ? x.text : t(x.text));
  const save = (fn) =>
    db.transaction('rw', db.settings, async () => {
      const next = fn((await db.settings.get(INTRO_KEY))?.value);
      if (next) await putSetting(db, INTRO_KEY, next);
    });
  function tour() {
    save((v) => setOffered(v, place));
    onpick();
    startTour(intro.tour);
  }
</script>

{#if intro}
  <section class="is" data-intro-sheet={place} aria-label={t('How to use {place}', { place: name })}>
    {#if offer}
      <div class="offer" data-offer>
        <span>{t('New here? A short tour of {place} ({n} steps)', { place: name, n: stepCount(intro.tour) })}</span>
        <span class="oacts">
          <button type="button" class="btn sm" onclick={() => save((v) => setOffered(v, place))}>{t('No thanks')}</button>
          <button type="button" class="btn sm" onclick={tour}>{t('Start ›|tour')}</button>
        </span>
      </div>
    {/if}
    <p class="jl">{t('How to use {place}', { place: name })}</p>
    <p class="ttl"><b>{t(intro.title)}</b></p>
    <ul class="uc" data-intro-things={place}>
      {#each intro.things as x (x.title)}
        {@const Icon = ICON[x.icon] ?? Check}
        <li><Icon size={18} aria-hidden="true" /><span><b>{#if x.href}<a href={x.href} onclick={onpick}>{t(x.title)}</a>{:else}{t(x.title)}{/if}</b>{t(x.text)}</span></li>
      {/each}
    </ul>
    <p class="expect" data-expect><b>{t('What to expect:')}</b> {t(intro.expect)}</p>
    {#if tip}<p class="tip" data-tip={tip.id}><Lightbulb size={16} aria-hidden="true" /><span>{#if tip.kind !== 'tip'}<KindTag kind={tip.kind} />{/if}{tipText(tip)}</span></p>{/if}
    {#if fact}
      <div class="fact" data-fact={fact.id}>
        <p><KindTag kind="know" />{t(fact.text)}</p>
        <p class="src">{t('Source: {source}', { source: t(fact.source) })}</p>
      </div>
    {/if}
    {#if hasTour && !offer}<div class="links"><button type="button" class="lk" onclick={tour}>{t('Tour of {place} ({n} steps)', { place: name, n: stepCount(intro.tour) })}</button></div>{/if}
  </section>
{/if}

<style>
  .is {
    display: grid;
    gap: 8px;
  }
  .offer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--paper);
    font-size: var(--fs-small);
  }
  .oacts {
    display: flex;
    gap: 6px;
  }
  .oacts .btn {
    min-height: var(--tap);
  }
  .jl {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-3);
  }
  .uc {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .uc li {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 12px;
    background: var(--paper);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .uc li :global(svg) {
    flex: none;
    margin-top: 1px;
    color: var(--ink-3);
  }
  .uc b {
    display: block;
    color: var(--ink);
  }
  .uc a {
    color: inherit;
  }
  .ttl {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .expect,
  .tip {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .tip {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }
  .fact {
    padding: 9px 11px;
    border-radius: 12px;
    background: var(--paper);
    font-size: var(--fs-small);
  }
  .fact p {
    margin: 0;
  }
  .fact .src {
    margin-top: 2px;
    color: var(--ink-3);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
  }
  .links .lk {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--hi);
    font: inherit;
    font-size: var(--fs-small);
    font-weight: 600;
    cursor: pointer;
  }
</style>
