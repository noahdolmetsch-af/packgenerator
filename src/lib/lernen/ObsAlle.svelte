<script>
  /**
   * «Alle Beobachtungen» (Noah «Eigene Seite für alle» 09.12.2026, thread «Mehr Beobachtungen der Woche bauen»):
   * every observation the data has for a week, by theme (#/flow/review/alle?w=<Monday>). The card on the week review
   * keeps its three; this page is one tap away and holds the rest. Worked out live from the same data and rules
   * (lernen/beobachtungen.js, allOf); nothing is stored. Observation only: what was, never what is good.
   */
  import { liveQuery } from 'dexie';
  import { ChevronLeft, Eye } from '@lucide/svelte';
  import { db } from '../db.js';
  import PageHead from '../ui/PageHead.svelte';
  import Crumb from '../flow/kit/Crumb.svelte';
  import { weekParam } from '../weekreview.js';
  import { isoWeek } from '../training.js';
  import { localDay } from '../localday.js';
  import { OBS_KEY, KIND_NAMES, obsOf, setKind, allOf } from './beobachtungen.js';
  import { readObsData } from './obsdata.js';
  import { sentence } from './obswords.js';
  import { t } from '../i18n.svelte.js';
  import '../trip/trip.css';

  let { params = new URLSearchParams() } = $props();
  const today = localDay();
  const monday = $derived(weekParam(params.get('w'), today));
  const q = liveQuery(() => readObsData(today));
  const all = $derived($q ? allOf($q.value, $q.data, monday, today) : null);
  const cfg = $derived(obsOf($q?.value));
  const wr = $derived(t('Wk {n}', { n: isoWeek(monday) }));
  const save = (value) => db.settings.put({ key: OBS_KEY, value: $state.snapshot(value) });
</script>

<div class="oa">
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/week', label: t('Week') }, { href: `#/auswerten/woche?w=${monday}`, label: t('Week in review') }]} here={t('All observations')} />
    <PageHead title={t('All observations')} text={t('Everything your data says about {week}. Only what was, nothing is rated.', { week: wr })} />
  </header>

  {#if !all}
    <p class="quiet">…</p>
  {:else if !all.list.length}
    <section class="card oac" data-oa-none>
      <p class="quiet">{t('Still too little data for an observation. With Strava, Fitbit and «How are you?» more comes in over the weeks.')}</p>
      <a class="tp-link" href="#/auswerten/woche?w={monday}"><ChevronLeft size={16} aria-hidden="true" />{t('Back to the week in review')}</a>
    </section>
  {:else}
    {#each all.themes as th (th.key)}
      <section class="card oac" data-oa-theme={th.key} aria-labelledby="oa-{th.key}">
        <h2 id="oa-{th.key}">{t(th.name)}</h2>
        <ul class="rows">
          {#each th.list as o (o.kind)}
            <li data-oa={o.kind} data-oa-key={o.key}>
              <span class="kind">{t(KIND_NAMES[o.kind])}</span>
              <p class="say">{sentence(o)}</p>
              <a class="tp-link" href="#/flow/review/obs?kind={o.kind}&w={monday}" data-oa-detail={o.kind}>{t('All numbers behind it')}</a>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
    {#if all.few.length}<p class="cap" data-oa-few>{t('For more, data is still missing: {kinds}.', { kinds: all.few.map((k) => t(KIND_NAMES[k])).join(', ') })}</p>{/if}
    {#if all.hidden.length}
      <p class="cap" data-oa-hidden>{t('Hidden:')} {#each all.hidden as k (k)}<button type="button" class="tp-link" onclick={() => save(setKind(cfg, k, true))} data-oa-show={k}><Eye size={14} aria-hidden="true" />{t(KIND_NAMES[k])}</button>{' '}{/each}</p>
    {/if}
    <p class="cap"><a class="tp-link" href="#/auswerten/woche?w={monday}"><ChevronLeft size={16} aria-hidden="true" />{t('Back to the week in review')}</a></p>
  {/if}
</div>

<style>
  .oa {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: var(--w-text);
    margin: 0 auto;
    min-width: 0;
  }
  .ph {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
  }
  .oa :global(.pagehead) {
    margin: 0;
  }
  .oac {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    margin: 0;
    padding: var(--sp-4);
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  p {
    margin: 0;
  }
  .rows {
    display: grid;
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    padding-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .rows li:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .kind {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .say {
    font: 500 var(--fs-body) / 1.45 var(--font-body);
  }
  .cap,
  .quiet {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
