<script>
  /**
   * «Alle Aktivitäten» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a», `docs/decisions/alle-aktivitaeten.md`): ONE table of everything done, newest first — Strava, the watch
   * (Google Health), the sports ticked by hand and the quiet things (meditation, sauna) — with filters (sport, race, quiet, month, text), columns the person
   * chooses (2a), the sums of the choice, a file for Excel, and the state of both fetches with «Jetzt holen» (5a). A tap on a row opens its own page.
   * The rows come from flow/alle-aktivitaeten.js (on top of abgeschlossen.js, the list of Heute and Training). Only reading; observation only.
   * Look «A» (Noah 23.12.2026): a table with column heads on a computer, one row per activity with its numbers on a phone.
   * Impeccable «Alle Aktivitäten» 29.12.2026 (Noah «1a 2a 3a 4b 5a»): the quiet things (meditation, sauna) are out of the list until «With quiet things» is on (a search finds
   * them anyway), the choice stays while you open a row and come back (sessionStorage), a phone has a field for the order, the sums say what they count,
   * «Show more» brings 100 and «Show all» the rest.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { RefreshCw } from '@lucide/svelte';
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
  import DatenTabelle from '../../lib/ui/DatenTabelle.svelte';
  import TabellenLeiste from '../../lib/ui/TabellenLeiste.svelte';
  import { db } from '../../lib/db.js';
  import { alleQ } from '../../lib/flow/abgeschlossen-lesen.js';
  import { hrefOfRow } from '../../lib/flow/abgeschlossen.js';
  import { COLS, colsOf, sportChips, filtere, summe, csv, speedOf } from '../../lib/flow/alle-aktivitaeten.js';
  import { strava, fetchNow as fetchStrava } from '../../lib/strava/client.svelte.js';
  import { health, fetchNow as fetchHealth } from '../../lib/health/client.svelte.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { ownPulse, watchPulse } from '../../lib/flow/listpuls.js';
  import { pulseOfTickRow, askableTickRow } from '../../lib/flow/tickpuls.js'; // «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026): a tick with a duration has the pulse of the watch too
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
  const MORE = 100;
  // the choice (filters, order) stays for this visit of the app: a row opens its own page, «Back» comes to the same list (Noah «3a» 29.12.2026)
  const MEM = 'pg.alle.choice';
  const mem = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(MEM) ?? '{}') ?? {};
    } catch {
      return {};
    }
  })();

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
  let sport = $state(mem.sport ?? '');
  let race = $state(!!mem.race);
  let mitRuhe = $state(!!mem.mitRuhe); // «With quiet things»: meditation and sauna in the list (Noah «1a» 29.12.2026)
  let indoor = $state(!!mem.indoor); // «Indoor / Zwift» (Noah 19.11.2026): only the rides on the trainer or in Zwift
  let month = $state(mem.month ?? '');
  let q = $state(mem.q ?? '');
  let shown = $state(PAGE);
  let sortKey = $state(mem.sortKey ?? 'date');
  let dir = $state(mem.dir ?? -1);
  let colsOpen = $state(false);
  $effect(() => {
    try {
      sessionStorage.setItem(MEM, JSON.stringify({ sport, race, mitRuhe, indoor, month, q, sortKey, dir }));
    } catch {
      /* private mode: the choice just does not stay */
    }
  });

  // the quiet things stay out of the list until «With quiet things» is on; a text finds them anyway
  const showQuiet = $derived(mitRuhe || !!q.trim());
  const base = $derived(showQuiet ? rows : rows.filter((r) => !r.ruhe));
  const chips = $derived(sportChips(base));
  const raceN = $derived(base.filter((r) => r.race).length);
  const ruheN = $derived(rows.filter((r) => r.ruhe).length);
  const months = $derived(monthsOf(base));
  const indoorN = $derived(base.filter(isIndoorBike).length);
  const chosen = $derived(filtere(base, { sport, race, q }, nameOf).filter((r) => (!month || r.day.startsWith(month)) && (!indoor || isIndoorBike(r))));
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
  // the sums count the movement; the quiet things stand beside them as one number of their own
  const sum = $derived(summe(chosen.filter((r) => !r.ruhe)));
  const quietSum = $derived(summe(chosen.filter((r) => r.ruhe)));
  // a phone has no column heads to tap: the order is a field (the same keys as the heads)
  const SORTS = [
    { value: 'date:-1', label: 'Newest first' },
    { value: 'date:1', label: 'Oldest first' },
    { value: 'time:-1', label: 'Longest first' },
    { value: 'km:-1', label: 'Most km first' },
    { value: 'hm:-1', label: 'Most climb first' },
  ];
  const setSort = (v) => {
    const [k, d] = String(v).split(':');
    sortKey = k;
    dir = Number(d) || -1;
  };
  const monthName = (m) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const reset = () => ((sport = ''), (race = false), (indoor = false), (month = ''), (q = ''), (shown = PAGE));
  const filtered = $derived(!!(sport || race || indoor || month || q.trim()));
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
  // a ticked row (Meditation, Yoga, Sauna, Spaziergang …) with a duration: the pulse kept for it, else the newest few are asked once (flow/tickpuls.js)
  const TICK_ASK_MAX = 6;
  let tickTried = new Set();
  let tickAsked = 0;
  $effect(() => {
    const todo = sorted.slice(0, shown).filter((a) => a.fromTick && !tickTried.has(a.id));
    if (!todo.length) return;
    for (const a of todo) tickTried.add(a.id);
    untrack(() =>
      (async () => {
        for (const a of todo) {
          let got = await pulseOfTickRow(db, a, { call, ask: false }).catch(() => null);
          if (!got && tickAsked < TICK_ASK_MAX && (await askableTickRow(db, a).catch(() => false))) {
            tickAsked++;
            got = await pulseOfTickRow(db, a, { call, ask: true }).catch(() => null);
          }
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
  // a row on a phone: title, the line under it, when, the chosen numbers in one line, the note
  const phoneOf = (a) => ({
    title: titleOf(a),
    sub: subOf(a),
    when: `${dayWhen(a.day)} ${a.time}`,
    vals: cols
      .filter((c) => !['date', 'name', 'zones', 'note'].includes(c.key))
      .map((c) => ({ c, v: cellText(c, a) }))
      .filter((x) => x.v !== dash)
      .map((x) => (x.c.key === 'km' ? `${x.v}\u00a0km` : x.c.key === 'hm' ? `${x.v}\u00a0${t('Hm|short')}` : x.c.key === 'time' ? x.v : `${t(x.c.label)}\u00a0${x.v}`))
      .join(' · '),
    note: a.note || '',
  });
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

  const NB = '\u00a0'; // a number and its unit never break apart at the end of a line
  const sumLine = (s, q0) =>
    [
      tn(s.n, '{n} activity', '{n} activities'),
      s.min ? dauer(s.min) : '',
      s.km ? `${num(s.km)}${NB}km` : '',
      s.hm ? `${num(s.hm)}${NB}${t('Hm|short')}` : '',
      s.hr ? `${t('Ø pulse|sum')}${NB}${s.hr}` : '',
      q0?.n ? t('plus {n} quiet ({time})', { n: q0.n, time: dauer(q0.min) }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  // the words before the sums say what they count: your choice, everything, or the movement only (the quiet things are out of the list)
  const sumHead = $derived(filtered ? t('In your choice:') : showQuiet || !ruheN ? t('Everything:') : t('Movement:'));
  const more = $derived(sorted.length - shown);
</script>

<div class="al" data-alle>
  <header class="ph">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/training', label: t('Training|tab') }]} here={t('Activities|page')} />
    <PageHead title={t('Activities|page')} text={`${t('Everything you did, newest first: Strava, your watch and what you ticked.')} ${t('Open any activity: heart rate over time, zones, route.')}`} />
  </header>
  <div class="vw"><TrainingTabs view="list" /></div>

  {#if !rows.length}
    <Empty icon={RefreshCw} title={t('No activities yet')} text={strava.key ? t('The next fetch from Strava brings them, with their heart rate.') : t('Connect Strava once: then every activity comes by itself.')} action={{ label: strava.key ? t('Fetch now') : t('To Strava'), ...(strava.key ? { onclick: holen } : { href: '#/bikes?tab=care&view=strava' }) }} />
  {:else}
    <div class="stand" data-fetch-state>
      <span>Strava <b>{ago(stravaAt)}</b> · Google Health <b>{ago(healthAt)}</b></span>
      <button type="button" class="lk quiet" onclick={holen} disabled={busy} aria-label={busy ? t('Fetching …') : t('Fetch now')} data-fetch-now><RefreshCw size={16} aria-hidden="true" /> <span class="fl">{busy ? t('Fetching …') : t('Fetch now')}</span></button>
    </div>

    <TabellenLeiste bind:q bind:month {months} {monthName} placeholder={t('Search name, sport or note')} canFile={!!sorted.length} oncolumns={() => (colsOpen = true)} onfile={toFile} onfilter={() => (shown = PAGE)} sorts={phone.matches ? SORTS : []} bind:sort={() => `${sortKey}:${dir}`, (v) => setSort(v)} />

    <div class="chips" role="group" aria-label={t('Filter by sport')} data-chips>
      <button type="button" class="chip" aria-pressed={!filtered} onclick={reset}>{t('All|activities')} <span class="num">{base.length}</span></button>
      {#if raceN}<button type="button" class="chip" aria-pressed={race} onclick={() => ((race = !race), (shown = PAGE))} data-chip-race>{t('Races')} <span class="num">{raceN}</span></button>{/if}
      {#if ruheN}<button type="button" class="chip" aria-pressed={mitRuhe} onclick={() => ((mitRuhe = !mitRuhe), (shown = PAGE))} data-chip-ruhe>{t('With quiet things')} <span class="num">{ruheN}</span></button>{/if}
      {#if indoorN}<button type="button" class="chip" aria-pressed={indoor} onclick={() => ((indoor = !indoor), (shown = PAGE))} data-indoor-filter>{t('Indoor / Zwift')} <span class="num">{indoorN}</span></button>{/if}
      {#each chips as c (c.key)}<button type="button" class="chip" aria-pressed={sport === c.key} onclick={() => ((sport = sport === c.key ? '' : c.key), (shown = PAGE))} data-chip-sport={c.key}>{sportLabel(c.sport)} <span class="num">{c.n}</span></button>{/each}
    </div>

    <p class="sum" data-sum><b>{sumHead}</b> {sumLine(sum, quietSum)}</p>

    {#if !sorted.length}
      <Empty size="klein" text={t('No activity for this choice.')} action={{ label: t('Show all'), onclick: reset }} />
    {:else}
      <!-- one table for the computer and one row per entry for the phone: the same part as the meditation log (ui/DatenTabelle.svelte, Noah 23.12.2026 «1c») -->
      <DatenTabelle
        cols={cols.map((c) => ({ ...c, name: c.key === 'name', wide: c.key === 'note', sortable: c.key !== 'zones' }))}
        rows={sorted.slice(0, shown)}
        {sortKey}
        {dir}
        onsort={sortBy}
        phone={phone.matches}
        hrefOf={hrefOfRow}
        section="activities"
        menuAttr="data-activity-menu"
        openLabel={t('Open the activity')}
        linkAttrs={(a) => ({ 'data-activity': a.id, 'data-from-watch': a.fromWatch ? '' : undefined })}
        phoneOf={phoneOf}
      >
        {#snippet lead(a)}<KindIcon kind={a.kind} />{/snippet}
        {#snippet cell(c, a)}
          {#if c.key === 'name'}
            <a href={hrefOfRow(a)} class="nm tl-a" data-activity={a.id} data-from-watch={a.fromWatch ? '' : undefined}><b>{titleOf(a)}</b>{#if subOf(a)}<small>{subOf(a)}</small>{/if}</a>
          {:else if c.key === 'zones'}
            {#if !a.fromTick}<ZoneBar secs={pulse(a)?.secs ?? null} />{/if}
          {:else}<span class="num">{cellText(c, a)}</span>{/if}
        {/snippet}
        <!-- «Nicht gemacht» (Noah 23.12.2026 «2a»): the ⋯ of a finished activity (a tick, a Strava activity or a workout of the watch) -->
        {#snippet menu(a)}<ItemMenu name={titleOf(a)} sheet verbs={{ notdone: () => notDoneRow(a) }} />{/snippet}
      </DatenTabelle>
    {/if}

    {#if more > 0}
      <div class="morerow">
        <button type="button" class="btn more" onclick={() => (shown += MORE)} data-more>{t('Show more')} <span class="num">({Math.min(MORE, more)})</span></button>
        {#if more > MORE}<button type="button" class="btn btn-link more" onclick={() => (shown = sorted.length)} data-all>{t('Show all')} <span class="num">({more})</span></button>{/if}
      </div>
    {/if}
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
  /* Impeccable Training 29.12.2026 (F7): on a phone the status and the fetch stand in ONE row (the fetch is the round arrow) */
  @media (max-width: 719px) {
    .stand {
      flex-wrap: nowrap;
      gap: 8px;
    }
    .lk.quiet {
      position: relative;
      flex: none;
    }
    .lk.quiet .fl {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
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
  .morerow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  @media (max-width: 899px) {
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
