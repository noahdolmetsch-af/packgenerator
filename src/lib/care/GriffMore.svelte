<script>
  /**
   * Paket VG «Das Velo im Griff» on the page «Verschleiss»: what lasts longest (1133, km per brand from the
   * own used-up parts), the ways to the pages (wear photos, sale listing, pack the bike, spare parts), and the
   * switches: the evening reminder after a wet ride (1128), a new wear photo every X km (1129), the month of
   * the spring service (1134, a to-do in Kalender › Merken).
   * bike: the shown bike; stats: brandStats of all bikes.
   * part: 'all' (all three cards), 'brands', 'pages' or 'prefs' (Noah «1-5a» 01.01.2027: the page Wear shows the list of pages
   * open and the other two behind the closed line «More for wear»).
   */
  import { liveQuery } from 'dexie';
  import { Award, Camera, Tag, Luggage, Package, ChevronRight, Bell, CalendarRange, Snowflake, Wrench } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { bikesHash } from '../bikes.js';
  import { PREFS_KEY, prefsOf, BRAND_PARTS } from '../griff.js';
  import { longOf, LONG_STD } from './afterride.js';
  import { changeSetting, syncSpringTodo } from '../griffdb.js';

  let { bike, stats, part = 'all' } = $props();
  const prefsQ = liveQuery(() => db.settings.get(PREFS_KEY));
  const prefs = $derived(prefsOf($prefsQ?.value));
  const long = $derived(longOf($prefsQ?.value)); // «Pflege nach der Fahrt»: from when a tour counts as long
  const GROUP = { chain: 'Chains', tyres: 'Tyres', pads: 'Brake pads' };
  const monthName = (m) => new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
  const set = async (patch) => {
    await changeSetting(PREFS_KEY, {}, (old) => ({ ...(old ?? {}), ...patch }));
    if ('springMonth' in patch) await syncSpringTodo();
  };
  $effect(() => {
    syncSpringTodo().catch(() => {}); // the to-do follows what is due now
  });
  const PAGES = [
    { view: 'photos', icon: Camera, title: 'Wear photos', sub: 'Chain, chainring and tyre: old next to new' },
    { view: 'sell', icon: Tag, title: 'Sale listing', sub: 'A text from km, services and parts' },
    { view: 'bikepack', icon: Luggage, title: 'Pack the bike', sub: 'Checklist and photos for train or plane' },
    { view: 'stock', icon: Package, title: 'Spare parts at home', sub: 'What is in stock, what is missing' },
    // the chip row on top of the page Wear is gone (Noah «1-5a» 01.01.2027): every page it reached stands here once
    { view: 'rounds', icon: Wrench, title: 'Workshop rounds', sub: 'Your own routines for the work at home' },
    // Noah 26.10.2026 «3a» and «12a»
    { view: 'year', icon: CalendarRange, title: 'Year in review', sub: 'km, changes, services and costs per year' },
    { view: 'season', icon: Snowflake, title: 'Winter and spring', sub: 'Put the bike away for the winter, get it ready in spring' },
  ];
</script>

{#if part === 'all' || part === 'brands'}
<section class="gcard" aria-labelledby="gm-brand" data-brands>
  <h2 id="gm-brand"><Award size={20} aria-hidden="true" />{t('What lasts longest')}</h2>
  {#if Object.values(stats).some((l) => l.length)}
    <p class="quiet">{t('From your own parts that were used up, on all bikes. A help when you buy new ones.')}</p>
    {#each Object.keys(BRAND_PARTS) as g (g)}
      {#if stats[g]?.length}
        <p data-brand-group={g}><b>{t(GROUP[g])}:</b> {stats[g].slice(0, 3).map((x) => `${x.brand} ${t('{km} km', { km: num(x.km) })} (${tn(x.n, '{n} part', '{n} parts')})`).join(' · ')}</p>
      {/if}
    {/each}
  {:else}
    <p class="quiet">{t('Once a chain, tyre or brake pad with a model name is replaced, the app shows here which brand lasted longest.')}</p>
  {/if}
</section>
{/if}

{#if part === 'all' || part === 'pages'}
<section class="gcard" aria-labelledby="gm-more">
  <h2 id="gm-more">{t('More for the bike')}</h2>
  <ul class="list">
    {#each PAGES as p (p.view)}
      <li><a class="go" href={bikesHash({ tab: 'care', view: p.view, bike: bike.id })} data-griff-page={p.view}><p.icon size={18} aria-hidden="true" /><span class="grow"><b>{t(p.title)}</b><br /><small class="quiet">{t(p.sub)}</small></span><ChevronRight size={20} aria-hidden="true" /></a></li>
    {/each}
  </ul>
</section>
{/if}

{#if part === 'all' || part === 'prefs'}
<section class="gcard" aria-labelledby="gm-rem" data-griff-prefs>
  <h2 id="gm-rem"><Bell size={20} aria-hidden="true" />{t('Reminders')}</h2>
  <label class="gsw"><input type="checkbox" checked={prefs.wetChain} onchange={(e) => set({ wetChain: e.currentTarget.checked })} data-pref-wet /> <span>{t('After a ride in the rain: «Dry and oil the chain» here and at 19:00 on the phone')}</span></label>
  <label class="gsw"><input type="checkbox" checked={prefs.shotEveryKm != null} onchange={(e) => set({ shotEveryKm: e.currentTarget.checked ? 1000 : null })} data-pref-shot /> <span>{t('A new wear photo every')}</span>
    {#if prefs.shotEveryKm != null}<input class="inp ev" type="number" min="100" max="20000" step="100" value={prefs.shotEveryKm} onchange={(e) => set({ shotEveryKm: Math.max(100, Math.round(Number(e.currentTarget.value) || 1000)) })} aria-label={t('km between two wear photos')} /> km{:else}<span class="quiet">{t('off')}</span>{/if}
  </label>
  <label class="gsw"><span>{t('Spring service: a reminder in')}</span>
    <select class="sel" value={prefs.springMonth ?? ''} onchange={(e) => set({ springMonth: e.currentTarget.value ? Number(e.currentTarget.value) : null })} data-pref-spring>
      <option value="">{t('off')}</option>
      {#each Array.from({ length: 12 }, (_, i) => i + 1) as m (m)}<option value={m}>{monthName(m)}</option>{/each}
    </select>
  </label>
  <!-- «Pflege nach der Fahrt» (Noah 06.12.2026 «2a»): from when a tour counts as long -->
  <label class="gsw" data-pref-long><span>{t('A tour counts as long from')}</span>
    <input class="inp ev" type="number" min="10" max="1000" step="10" value={long.longKm ?? ''} placeholder={t('off')} onchange={(e) => set({ longKm: e.currentTarget.value === '' ? null : Math.max(10, Math.round(Number(e.currentTarget.value) || LONG_STD.longKm)) })} aria-label={t('km for a long tour')} /> km
    <span>{t('or|choice')}</span>
    <input class="inp ev" type="number" min="1" max="48" step="0.5" value={long.longHours ?? ''} placeholder={t('off')} onchange={(e) => set({ longHours: e.currentTarget.value === '' ? null : Math.max(1, Number(e.currentTarget.value) || LONG_STD.longHours) })} aria-label={t('hours for a long tour')} /> h
  </label>
  <p class="quiet">{t('The spring reminder is a to-do in Kalender › Merken, with what is due on each bike. On the phone: Me › Reminders on the phone.')}</p>
  <!-- Noah 26.10.2026 «7a»: the coming changes in the Google calendar «Packgenerator» -->
  <p class="quiet">{t('The coming part changes can also go into your Google calendar «Packgenerator»:')} <a class="lnk" href="#/me/connections" data-griff-cal>{t('Me › Connections')}</a></p>
</section>
{/if}

<style>
  .go {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--row-m);
    color: inherit;
    text-decoration: none;
  }
  .gsw {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    min-height: var(--tap);
  }
  .ev {
    width: 6rem;
    min-height: 40px;
  }
</style>
