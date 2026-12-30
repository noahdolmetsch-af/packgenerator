<script>
  import { readLite } from '../../lib/actlite.js';
  /**
   * «Training» TR2 (Noah 13.10.2026 «1-5a», «tr1-4 ok»): Aktiv › Training. The zones come from Strava and can be changed here (3a, ?zones=1).
   * TR4: «Woche» (the default view) plans the week and looks back (TrainingWeek.svelte); «Analysen» (?view=ana).
   * «Aktivitäten» (?view=list) is the list of everything done: since 23.12.2026 (Noah «1c») it has its own page «Alle Aktivitäten» (#/flow/alle,
   * pages/flow/AlleAktivitaeten.svelte) and this address only leads there.
   * Observation only: no value is rated.
   */
  import { untrack, tick } from 'svelte';
  import AreaIntro from '../../lib/intro/AreaIntro.svelte'; // «Einstieg» on top (Noah «4a»)
  import { liveQuery } from 'dexie';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import TrainingTabs from '../../lib/training/TrainingTabs.svelte'; // Woche, Aktivitäten, Analysen and the three pages of the week (Planen und Rückschau, Schritt 2)
  import TrainingWeek from './TrainingWeek.svelte';
  import WeekAnalyses from '../../lib/training/week/WeekAnalyses.svelte';
  import AnaSheet from '../../lib/training/AnaSheet.svelte';
  import FtpCard from '../../lib/strava/FtpCard.svelte';
  import { localDay } from '../../lib/localday.js';
  import { db } from '../../lib/db.js';
  import { strava } from '../../lib/strava/client.svelte.js';
  import { zones, saveZones } from '../../lib/strava/zones.svelte.js';
  import { ftpGuess, byNewest, ZONE_NAMES, zoneRange, validBounds } from '../../lib/training.js';
  import { t, num } from '../../lib/i18n.svelte.js';

  let { params = new URLSearchParams() } = $props();

  const LIST_HASH = '#/flow/alle';
  const today = localDay();
  // UI-Test Training 17.11.2026 (Fund 4): three views. «Woche» plans and looks back, «Aktivitäten» is the list, «Analysen» holds
  // the analyses over the weeks, the heart rate zones and the FTP (they stood under the week before). ?zones=1 shows the zones.
  const view = $derived(params.get('zones') === '1' || params.get('view') === 'ana' ? 'ana' : params.get('view') === 'list' ? 'list' : 'week');
  const actsQ = liveQuery(async () => (await readLite(db, (T) => T.toArray())).sort(byNewest));
  const acts = $derived($actsQ ?? []);
  // «Alle Aktivitäten» (Noah 23.12.2026 «1c»): the list of everything done has its own page; this old address only leads there
  $effect(() => {
    if (view === 'list') location.replace(LIST_HASH);
  });

  // the zones (3a): from Strava, changeable; «Wie Strava» goes back
  let editing = $state(false);
  let draft = $state([...zones.bounds]);
  let zErr = $state('');
  const startEdit = () => {
    draft = [...zones.bounds];
    zErr = '';
    editing = true;
  };
  // «Zonen ändern» on one activity opens #/flow/training?zones=1
  const wantZones = $derived(params.get('zones') === '1');
  // UI-Test Training 17.11.2026 (Fund 1): the zones form stands at the bottom of the page; the tap from an activity
  // brings you to it, so it does not look as if nothing happened. Once now, once after the charts above have drawn.
  async function toZones() {
    await tick();
    const go = () => {
      const sec = document.querySelector('[data-section="zones"]')?.closest('section');
      if (!sec) return;
      sec.style.scrollMarginTop = '88px';
      sec.scrollIntoView({ block: 'start' });
    };
    go();
    setTimeout(go, 600);
  }
  $effect(() => {
    if (wantZones && zones.loaded) untrack(() => (startEdit(), toZones()));
  });
  async function keep(e) {
    e.preventDefault();
    const b = draft.map((x) => Number(x));
    if (!validBounds(b)) {
      zErr = t('Four whole numbers between 60 and 230, each higher than the one before.');
      return;
    }
    await saveZones(b);
    editing = false;
  }
  async function asStrava() {
    await saveZones(null);
    editing = false;
  }
  const source = $derived(zones.source === 'own' ? t('your own zones') : zones.source === 'strava' ? t('your zones from Strava') : t('standard zones (maximum heart rate {n})', { n: 190 }));
  const rangeText = (i) => {
    const r = zoneRange(i, zones.bounds);
    return r.from == null ? t('under {n}', { n: r.to + 1 }) : r.to == null ? t('from {n}', { n: r.from }) : `${r.from}–${r.to}`;
  };
</script>

<div class="tr">
  <header class="ph">
    <!-- Impeccable Training 29.12.2026 (F4): the three views are tabs of one page, so none of them shows a path; the title and the subtitle say what the page is now -->
    {#if view === 'list'}<Crumb path={[{ href: '#/flow', label: t('Active|place') }]} here={t('Training|tab')} />{/if}
    <PageHead title={t('Training|tab')} text={t('Plan your week, see everything you did and how it develops.')} />
  </header>
  <AreaIntro place="training" quiet />

  <div class="vw"><TrainingTabs {view} /></div>

  {#if view === 'week'}
    <TrainingWeek {acts} />
  {:else if view === 'ana'}
    <WeekAnalyses {acts} {today} />
    <AnaSheet />
  {/if}

  {#if view === 'ana'}
  <Sec id="zones-h" title={t('Heart rate zones')} sub={source} more={editing ? null : { label: t('change'), onclick: startEdit }}>
    <div class="card zs" data-section="zones">
      {#if editing}
        <form onsubmit={keep}>
          <p class="hint">{t('The upper end of zones 1 to 4, in beats per minute. Zone 5 starts at the last one.')}</p>
          <div class="bd">
            {#each draft as _, i (i)}
              <label><span>Z{i + 1} {t(ZONE_NAMES[i])} {t('up to')}</span><input class="inp num" type="number" inputmode="numeric" min="60" max="230" bind:value={draft[i]} data-bound={i} /></label>
            {/each}
          </div>
          {#if zErr}<p class="err" role="alert">{zErr}</p>{/if}
          <div class="acts">
            <button type="submit" class="btn hi">{t('Save')}</button>
            {#if zones.strava}<button type="button" class="btn" onclick={asStrava}>{t('As in Strava')}</button>{/if}
            <button type="button" class="btn btn-link" onclick={() => (editing = false)}>{t('Cancel')}</button>
          </div>
        </form>
      {:else}
        <ul class="zl">
          {#each ZONE_NAMES as n, i (n)}<li><i class="z{i + 1}"></i><b>Z{i + 1} {t(n)}</b><span class="num">{rangeText(i)}</span></li>{/each}
        </ul>
      {/if}
    </div>
  </Sec>
  <!-- Strava check 21.10.2026: the own FTP or Strava's instead of the estimate -->
  <FtpCard est={ftpGuess(acts, localDay())} />
  {/if}
</div>

<style>
  .tr {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .tr :global(.pagehead) {
    margin: 0;
  }
  .vw {
    align-self: flex-start;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .zs {
    padding: 14px 20px;
  }
  .zl {
    display: grid;
    /* 0.136.0: all five zones in one row on a computer (220 px left Z5 alone on a second row) */
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 8px 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .zl li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .zl i {
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 3px;
  }
  .zl b {
    white-space: nowrap;
  }
  .zl span {
    margin-left: auto;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .z1 {
    background: var(--z1);
  }
  .z2 {
    background: var(--z2);
  }
  .z3 {
    background: var(--z3);
  }
  .z4 {
    background: var(--z4);
  }
  .z5 {
    background: var(--z5);
  }
  .bd {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
    margin: 12px 0;
  }
  .bd label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .err {
    color: var(--bad);
  }
</style>
