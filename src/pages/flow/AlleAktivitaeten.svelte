<script>
  /**
   * «Alle Aktivitäten» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a», `docs/decisions/alle-aktivitaeten.md`): ONE table of everything done, newest first — Strava, the watch
   * (Google Health), the sports ticked by hand and the quiet things (meditation, sauna) — with filters (sport, race, quiet, month, text), columns the person
   * chooses (2a), the sums of the choice, a file for Excel, and the state of both fetches with «Jetzt holen» (5a). A tap on a row opens its own page.
   * The rows come from flow/alle-aktivitaeten.js (on top of abgeschlossen.js, the list of Heute and Training). Only reading; observation only.
   * Look «A» (Noah 23.12.2026): a table with column heads on a computer, one row per activity with its numbers on a phone.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { RefreshCw, Columns3, Download, Search, ChevronRight } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import ItemMenu from '../../lib/ui/ItemMenu.svelte';
  import { notDoneRow } from '../../lib/flow/nichtgemacht.js';
  import PasstHier from '../../lib/ui/PasstHier.svelte'; // Zwift and Indoor (older rides), the plan from TrainingPeaks
  import Empty from '../../lib/ui/Empty.svelte';
  import TrainingTabs from '../../lib/training/TrainingTabs.svelte'; // Woche, Aktivitäten, Analysen: «Aktivitäten» is this page
  import ZoneBar from '../../lib/strava/ZoneBar.svelte';
  import KindIcon from '../../lib/strava/KindIcon.svelte';
  import AlleSpalten from '../../lib/flow/AlleSpalten.svelte';
  import { db } from '../../lib/db.js';
  import { alleQ } from '../../lib/flow/abgeschlossen-lesen.js';
  import { hrefOfRow } from '../../lib/flow/abgeschlossen.js';
  import { COLS, colsOf, sportChips, filtere, summe, csv, speedOf } from '../../lib/flow/alle-aktivitaeten.js';
  import { strava, fetchNow as fetchStrava } from '../../lib/strava/client.svelte.js';
  import { health, fetchNow as fetchHealth } from '../../lib/health/client.svelte.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { ownPulse, watchPulse } from '../../lib/flow/listpuls.js';
  import { call } from '../../lib/health.js';
  import { actName } from '../../lib/flow/ui.svelte.js';
  import { watchTitle } from '../../lib/flow/uhrkurve.js';
  import { stravaName } from '../../lib/stravanames.js';
  import { typeKey, monthsOf, isIndoorBike } from '../../lib/training.js';
  import { dayWhen } from '../../lib/strava/when.js';
  import { dauer, dauerSek } from '../../lib/dauer.js';
  import { phone } from '../../lib/media.svelte.js';
  import { localDay } from '../../lib/localday.js';
  import { t, tn, num, locale } from '../../lib/i18n.svelte.js';

  let { params = new URLSearchParams() } = $props();

  const COLS_KEY = 'aktivitaeten.spalten';
  const PAGE = 50;

  const rowsQ = alleQ();
  const rows = $derived($rowsQ ?? []);
  const keysQ = liveQuery(async () => (await db.settings.get(COLS_KEY))?.value ?? null);
  const keys = $derived(colsOf($keysQ));
  const cols = $derived(keys.map((k) => COLS.find((c) => c.key === k)).filter(Boolean));
  const myActsQ = liveQuery(() => db.flowActs.toArray());

  // the title of a row: a Strava activity by its name, a workout of the watch like the activity it counts for, a tick by the name of its activity
  const watchName = (a) => watchTitle({ name: a.name, type: a.exType, km: a.exKm }, $myActsQ ?? [], actName, t('Workout'));
  const titleOf = (a) => (a.fromWatch ? watchName(a).title : a.fromTick ? actName($myActsQ?.find((m) => m.id === a.actId)) || t('Activity') : stravaName(a.name) || t(typeKey(a.type)));
  const gearName = (a) => strava.prefs.gear.find((g) => g.id === a.gearId)?.name ?? '';
  const sourceOf = (a) => (a.fromTick ? t('Ticked') : a.fromWatch ? t('Fitbit watch') : 'Strava');
  const nameOf = (r) => titleOf(r);
  // the line under the title (the same words as the old list): «Ticked» for a ticked sport, «From your Fitbit watch» for a workout only the watch knows, «Indoor / Zwift»
  // for a ride on the trainer, else the sport when the title is not already it, the bike of a ride, «Race»
  const subOf = (a) =>
    (a.fromTick
      ? [t('Ticked')]
      : a.fromWatch
        ? [watchName(a).sub, t('From your Fitbit watch')]
        : isIndoorBike(a)
          ? [t('Indoor / Zwift'), gearName(a)]
          : [sportLabel(a.sport) !== titleOf(a) ? sportLabel(a.sport) : '', a.kind === 'bike' ? gearName(a) : '', a.race ? t('Race') : '']
    )
      .filter(Boolean)
      .join(' · ');
  const sportLabel = (s) => (s.own ? s.label : s.typeKey ? t(typeKey(s.typeKey)) : s.label);

  // the filters
  let sport = $state('');
  let race = $state(false);
  let ruhe = $state(false);
  let indoor = $state(false); // «Indoor / Zwift» (Noah 19.11.2026): only the rides on the trainer or in Zwift
  let month = $state('');
  let q = $state('');
  let shown = $state(PAGE);
  let sortKey = $state('date');
  let dir = $state(-1);
  let colsOpen = $state(false);

  const chips = $derived(sportChips(rows));
  const raceN = $derived(rows.filter((r) => r.race).length);
  const ruheN = $derived(rows.filter((r) => r.ruhe).length);
  const months = $derived(monthsOf(rows));
  const indoorN = $derived(rows.filter(isIndoorBike).length);
  const chosen = $derived(filtere(rows, { sport, race, ruhe, q }, nameOf).filter((r) => (!month || r.day.startsWith(month)) && (!indoor || isIndoorBike(r))));
  const sorted = $derived.by(() => {
    const c = COLS.find((x) => x.key === sortKey) ?? COLS[0];
    const list = [...chosen];
    list.sort((a, b) => {
      const x = c.get({ ...a, title: titleOf(a), gearName: gearName(a), quelle: sourceOf(a) });
      const y = c.get({ ...b, title: titleOf(b), gearName: gearName(b), quelle: sourceOf(b) });
      const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return d * dir || String(`${b.day} ${b.time}`).localeCompare(`${a.day} ${a.time}`);
    });
    return list;
  });
  const sum = $derived(summe(chosen));
  const monthName = (m) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const reset = () => ((sport = ''), (race = false), (ruhe = false), (indoor = false), (month = ''), (q = ''), (shown = PAGE));
  const filtered = $derived(!!(sport || race || ruhe || indoor || month || q.trim()));
  const sortBy = (c) => {
    if (c.key === 'zones') return;
    if (sortKey === c.key) dir = -dir;
    else ((sortKey = c.key), (dir = c.key === 'date' || c.num ? -1 : 1));
  };

  // the pulse of a row from ONE source (flow/listpuls.js), like Training › Aktivitäten; the newest few missing ones are asked once
  let extra = $state({});
  const ASK_MAX = 12;
  const own = (a) => ownPulse(a, zones.bounds);
  const pulse = (a) => own(a) ?? extra[a.id] ?? null;
  let tried = new Set();
  let asked = 0;
  $effect(() => {
    if (!zones.loaded || !keys.includes('zones')) return;
    const todo = sorted.slice(0, shown).filter((a) => !a.fromTick && !own(a) && !tried.has(a.id));
    if (!todo.length) return;
    for (const a of todo) tried.add(a.id);
    untrack(() =>
      (async () => {
        for (const a of todo) {
          const ask = asked < ASK_MAX && (a.fromWatch || a.hrAvg == null);
          if (ask) asked++;
          const got = await watchPulse(db, a, zones.bounds, { call, ask }).catch(() => null);
          if (got) extra = { ...extra, [a.id]: got };
        }
      })(),
    );
  });
  const hrOf = (a) => a.hrAvg ?? pulse(a)?.avg ?? null;

  // one cell as text (the table, the cards and the open row use the same words)
  const dash = '–';
  function cellText(c, a) {
    switch (c.key) {
      case 'date':
        return `${dayWhen(a.day)} ${a.time}`;
      case 'name':
        return titleOf(a);
      case 'time':
        return a.movingS ? dauerSek(a.movingS) : dash;
      case 'km':
        return a.km ? num(a.km) : dash;
      case 'hm':
        return a.hm != null ? num(a.hm) : dash;
      case 'hr':
        return hrOf(a) != null ? String(hrOf(a)) : dash;
      case 'rhr':
        return a.rhr ? String(a.rhr) : dash;
      case 'sleep':
        return a.sleepMin ? dauer(a.sleepMin) : dash;
      case 'hrmax':
        return a.hrMax ? String(a.hrMax) : dash;
      case 'watt':
        return a.wAvg ? `${Math.round(a.wAvg)} W` : dash;
      case 'np':
        return a.wNorm ? `${Math.round(a.wNorm)} W` : dash;
      case 'kcal':
        return a.kcal || a.kj ? num(Math.round(a.kcal ?? a.kj)) : dash;
      case 'speed':
        return speedOf(a) ? `${num(speedOf(a))} km/h` : dash;
      case 'cad':
        return a.cad ? String(Math.round(a.cad)) : dash;
      case 'temp':
        return Number.isFinite(a.tempAvg) ? `${num(Math.round(a.tempAvg))} °C` : dash;
      case 'gear':
        return gearName(a) || dash;
      case 'feel':
        return a.feel ? t(FEEL[a.feel] ?? a.feel) : dash;
      case 'note':
        return a.note || dash;
      case 'source':
        return sourceOf(a);
      default:
        return dash;
    }
  }
  const FEEL = { easy: 'Easy', good: 'Good', hard: 'Hard' };
  const alignR = (c) => !!c.num;

  async function saveCols(next) {
    await db.settings.put({ key: COLS_KEY, value: next });
  }

  // the state of both fetches and «Jetzt holen» (Noah «5a»): both fetch by themselves when the app opens or comes back (at most every 15 minutes); the page says when
  let now = $state(Date.now());
  $effect(() => {
    const id = setInterval(() => (now = Date.now()), 30000);
    return () => clearInterval(id);
  });
  function ago(at) {
    const ms = Date.parse(at ?? '');
    if (!Number.isFinite(ms)) return t('not yet');
    const min = Math.max(0, Math.round((now - ms) / 60000));
    if (min < 1) return t('just now');
    if (min < 60) return t('{n} min ago', { n: min });
    if (min < 1440) return tn(Math.round(min / 60), '{n} hour ago', '{n} hours ago');
    return tn(Math.round(min / 1440), '{n} day ago', '{n} days ago');
  }
  const stravaAt = $derived(strava.last?.at ?? null);
  const healthAt = $derived(health.lastTry?.at ?? health.prefs.lastSync ?? null);
  const busy = $derived(strava.busy || health.busy);
  async function holen() {
    await Promise.all([fetchStrava(), fetchHealth()]);
  }

  // the file for Excel (Noah «4b»): the rows chosen, the columns chosen
  function toFile() {
    const heads = Object.fromEntries(COLS.map((c) => [c.key, t(c.label)]));
    const list = sorted.map((r) => ({ ...r, title: titleOf(r), gearName: gearName(r), quelle: sourceOf(r) }));
    const blob = new Blob([csv(list, keys, heads)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('activities')}-${localDay()}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const sumLine = (s) => [tn(s.n, '{n} activity', '{n} activities'), s.min ? dauer(s.min) : '', s.km ? `${num(s.km)} km` : '', s.hm ? `${num(s.hm)} ${t('Hm|short')}` : '', s.hr ? `Ø ${s.hr}` : ''].filter(Boolean).join(' · ');
  const more = $derived(sorted.length - shown);
</script>

<div class="al" data-alle>
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/training', label: t('Training|tab') }]} here={t('All activities')} />
    <PageHead title={t('All activities')} text={`${t('Everything you did, newest first: Strava, your watch and what you ticked.')} ${t('Open any activity: heart rate over time, zones, route.')}`} />
  </header>
  <div class="vw"><TrainingTabs view="list" /></div>

  {#if !rows.length}
    <Empty icon={RefreshCw} title={t('No activities yet')} text={strava.key ? t('The next fetch from Strava brings them, with their heart rate.') : t('Connect Strava once: then every activity comes by itself.')} action={{ label: strava.key ? t('Fetch now') : t('To Strava'), ...(strava.key ? { onclick: holen } : { href: '#/bikes?tab=care&view=strava' }) }} />
  {:else}
    <div class="stand" data-fetch-state>
      <span>Strava <b>{ago(stravaAt)}</b> · Google Health <b>{ago(healthAt)}</b></span>
      <button type="button" class="lk quiet" onclick={holen} disabled={busy} data-fetch-now><RefreshCw size={16} aria-hidden="true" /> {busy ? t('Fetching …') : t('Fetch now')}</button>
    </div>

    <div class="tools">
      <label class="find"><span class="sr">{t('Search')}</span><Search size={16} aria-hidden="true" />
        <input type="search" placeholder={t('Search name, sport or note')} bind:value={q} oninput={() => (shown = PAGE)} data-find />
      </label>
      <label class="mo"><span class="sr">{t('Month')}</span>
        <select class="sel" bind:value={month} onchange={() => (shown = PAGE)}>
          <option value="">{t('All months')}</option>
          {#each months as m (m)}<option value={m}>{monthName(m)}</option>{/each}
        </select>
      </label>
      <button type="button" class="lk" onclick={() => (colsOpen = true)} data-spalten-open><Columns3 size={16} aria-hidden="true" /> {t('Columns')}</button>
      <button type="button" class="lk" onclick={toFile} disabled={!sorted.length} data-csv><Download size={16} aria-hidden="true" /> {t('As file')}</button>
    </div>

    <div class="chips" role="group" aria-label={t('Filter by sport')} data-chips>
      <button type="button" class="chip" aria-pressed={!filtered} onclick={reset}>{t('All|activities')} <span class="num">{rows.length}</span></button>
      {#if raceN}<button type="button" class="chip" aria-pressed={race} onclick={() => ((race = !race), (shown = PAGE))} data-chip-race>{t('Races')} <span class="num">{raceN}</span></button>{/if}
      {#if ruheN}<button type="button" class="chip" aria-pressed={ruhe} onclick={() => ((ruhe = !ruhe), (shown = PAGE))} data-chip-ruhe>{t('Quiet|activities')} <span class="num">{ruheN}</span></button>{/if}
      {#if indoorN}<button type="button" class="chip" aria-pressed={indoor} onclick={() => ((indoor = !indoor), (shown = PAGE))} data-indoor-filter>{t('Indoor / Zwift')} <span class="num">{indoorN}</span></button>{/if}
      {#each chips as c (c.key)}<button type="button" class="chip" aria-pressed={sport === c.key} onclick={() => ((sport = sport === c.key ? '' : c.key), (shown = PAGE))} data-chip-sport={c.key}>{sportLabel(c.sport)} <span class="num">{c.n}</span></button>{/each}
    </div>

    <p class="sum" data-sum><b>{filtered ? t('In your choice:') : t('Everything:')}</b> {sumLine(sum)}</p>

    {#if !sorted.length}
      <Empty size="klein" text={t('No activity for this choice.')} action={{ label: t('Show all'), onclick: reset }} />
    {:else if !phone.matches}
      <!-- on a computer: the table -->
      <section class="card tl" data-section="activities">
        <div class="scroll">
          <table class="tab" data-table>
            <thead>
              <tr>
                <th class="k"></th>
                {#each cols as c (c.key)}
                  <th class:r={alignR(c)} aria-sort={sortKey === c.key ? (dir > 0 ? 'ascending' : 'descending') : 'none'}>
                    {#if c.key === 'zones'}{t(c.label)}{:else}<button type="button" class="sb" onclick={() => sortBy(c)}>{t(c.label)}{sortKey === c.key ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button>{/if}
                  </th>
                {/each}
                <th class="k"></th>
                <th class="k"></th>
              </tr>
            </thead>
            <tbody>
              {#each sorted.slice(0, shown) as a (a.id)}
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
                <tr class="clk" onclick={(e) => !e.target.closest('a,button') && (location.hash = hrefOfRow(a))}>
                  <td class="k"><span class="ki"><KindIcon kind={a.kind} /></span></td>
                  {#each cols as c (c.key)}
                    <td class:r={alignR(c)} class:nmc={c.key === 'name'} class:wide={c.key === 'note'}>
                      {#if c.key === 'name'}
                        <a href={hrefOfRow(a)} class="nm tl-a" data-activity={a.id} data-from-watch={a.fromWatch ? '' : undefined}><b>{titleOf(a)}</b>{#if subOf(a)}<small>{subOf(a)}</small>{/if}</a>
                      {:else if c.key === 'zones'}
                        {#if !a.fromTick}<ZoneBar secs={pulse(a)?.secs ?? null} />{/if}
                      {:else}<span class="num">{cellText(c, a)}</span>{/if}
                    </td>
                  {/each}
                  <td class="k"><a href={hrefOfRow(a)} class="go" aria-label={t('Open the activity')}><ChevronRight size={20} aria-hidden="true" /></a></td>
                  <!-- «Nicht gemacht» (Noah 23.12.2026 «2a»): the ⋯ of a finished activity (a tick, a Strava activity or a workout of the watch) -->
                  <td class="k" data-activity-menu={a.id}><ItemMenu name={titleOf(a)} verbs={{ notdone: () => notDoneRow(a) }} /></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </section>
    {:else}
      <!-- on a phone: rows with the chosen numbers in one line -->
      <section class="card tl" data-section="activities">
        <ul class="plist">
          {#each sorted.slice(0, shown) as a (a.id)}
            <li class="lr">
              <a class="prow" href={hrefOfRow(a)} data-activity={a.id} data-from-watch={a.fromWatch ? '' : undefined}>
                <span class="ki"><KindIcon kind={a.kind} /></span>
                <span class="nm"><b>{titleOf(a)}</b>{#if subOf(a)}<small>{subOf(a)}</small>{/if}</span>
                <span class="dt num">{dayWhen(a.day)} {a.time}</span>
                <span class="pv num">{cols.filter((c) => !['date', 'name', 'zones', 'note'].includes(c.key)).map((c) => ({ c, v: cellText(c, a) })).filter((x) => x.v !== dash).map((x) => (['km', 'time', 'hm'].includes(x.c.key) ? (x.c.key === 'km' ? `${x.v} km` : x.c.key === 'hm' ? `${x.v} ${t('Hm|short')}` : x.v) : `${t(x.c.label)} ${x.v}`)).join(' · ')}</span>
                {#if a.note}<span class="pn">{a.note}</span>{/if}
                <ChevronRight size={20} aria-hidden="true" class="go" />
              </a>
              <span class="mn" data-activity-menu={a.id}><ItemMenu name={titleOf(a)} verbs={{ notdone: () => notDoneRow(a) }} /></span>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if more > 0}<button type="button" class="btn more" onclick={() => (shown += PAGE)} data-more>{t('Show more')} <span class="num">({more})</span></button>{/if}
    {#if keys.includes('zones')}<div class="lg"><ZoneBar bar={false} legend /></div>{/if}
    <PasstHier place="training" />
  {/if}
</div>

{#if colsOpen}<AlleSpalten {keys} onchange={saveCols} onclose={() => (colsOpen = false)} />{/if}

<style>
  .al {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    max-width: 1500px;
    margin: 0 auto;
    min-width: 0;
  }
  .al :global(.pagehead) {
    margin: 0;
  }
  .vw {
    align-self: flex-start;
  }
  .stand {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 2px 16px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .stand b {
    color: var(--ink);
    font-weight: 600;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1 var(--font-body);
    cursor: pointer;
  }
  .lk.quiet {
    min-height: var(--tap-sq);
    border-color: transparent;
    background: none;
    color: var(--ink-2);
  }
  .lk:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 220px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink-2);
  }
  .find input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) / 1 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .sum {
    margin: 0;
    color: var(--ink-2);
  }
  .sum b {
    color: var(--ink);
  }
  .tl {
    padding: 4px 12px 12px;
  }
  .scroll {
    overflow-x: auto;
  }
  .tab {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-body);
  }
  .tab th {
    position: sticky;
    top: 0;
    padding: 8px 10px;
    background: var(--paper);
    border-bottom: 1px solid var(--line);
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.2 var(--font-body);
    text-align: left;
    white-space: nowrap;
  }
  .tab td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--line);
    vertical-align: middle;
    white-space: nowrap;
  }
  .tab tr.clk {
    cursor: pointer;
  }
  .tab tr:hover td {
    background: var(--paper-2);
  }
  .tab .r {
    text-align: right;
  }
  .tab .k {
    width: 1%;
    padding-inline: 4px;
  }
  .tab td.nmc {
    white-space: normal;
    min-width: 200px;
  }
  .tab td.wide {
    white-space: normal;
    min-width: 220px;
    max-width: 360px;
  }
  .sb {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .tl-a {
    display: flex;
    flex-direction: column;
    color: var(--ink);
    text-decoration: none;
  }
  .tl-a small,
  .nm small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nm {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .nm b {
    overflow-wrap: break-word;
  }
  .ki {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .go {
    color: var(--ink-2);
  }
  /* phone rows */
  .plist {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* the ⋯ stands next to the row (the row itself is one link) */
  .lr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 var(--sp-1);
  }
  .prow {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) auto;
    grid-template-areas: 'ki nm go' 'ki dt go' 'ki pv go' 'ki pn go';
    gap: 2px 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .prow .ki {
    grid-area: ki;
    align-self: start;
  }
  .prow .nm {
    grid-area: nm;
  }
  .prow .dt {
    grid-area: dt;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .prow .pv {
    grid-area: pv;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .prow .pn {
    grid-area: pn;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-style: italic;
    overflow-wrap: break-word;
  }
  .prow :global(.go) {
    grid-area: go;
    align-self: center;
  }
  .more {
    align-self: flex-start;
  }
  @media (max-width: 899px) {
    .find {
      flex: 1 1 100%;
    }
    .mo {
      flex: 1 1 0;
      min-width: 0;
    }
    .mo .sel {
      width: 100%;
    }
    .chips {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-inline: calc(var(--sp-3) * -1);
      padding: 0 var(--sp-3) 4px;
      scrollbar-width: none;
    }
    .chip {
      flex: none;
    }
  }
</style>
