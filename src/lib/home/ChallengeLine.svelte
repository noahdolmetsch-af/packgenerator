<script>
  /**
   * «Challenges and meditation» in front (Noah 23.11.2026 «1-3a», Leitfaden «Meditation wieder stärker nach vorn, zusammen
   * mit den laufenden Challenges»): ONE quiet line at the bottom of the block «Tick off today». Left the challenge
   * «Outdoors» (only while it runs): minutes today against the goal and «+30 min» with Undo. Right the meditation (always, when
   * the activity exists): days in a row, «still open today» or «done today», and the start button of the card. It reads the same
   * data as the cards further down (OutdoorCard, MedCard) and stores nothing of its own; the big cards stay as the details.
   */
  import { liveQuery } from 'dexie';
  import { TreePine, Flower2, Check, Timer as TimerIcon, CloudSun, Sparkles } from '@lucide/svelte';
  import { homeForecast } from '../home-weather.js';
  import { localDay } from '../localday.js';
  import { dryWindow } from './fenster.js';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { toast, actName, clockState } from '../flow/ui.svelte.js';
  import { PUSH_KEY } from '../push/schedule.js';
  import { outdoorRemindOn } from '../outdoorpush.js';
  import { resyncPhone } from '../ruhig/store.js';
  import { OUTDOOR_KEY, outdoorOf, standing, addMin, undoMin, momentOf, lightOffer, setLight, clearLight, LIGHT_MIN } from '../outdoor.js';
  import { medQuery, seedMed, flowQuery } from '../flow/data.svelte.js';
  import { flowStates } from '../flow.js';
  import { beginMed, tplStart, medTemplates, lastStart, isMedAct } from '../flow/hobby/medstart.js';
  import { daysGrid, streaks } from '../flowmed.js';
  import { t, tn } from '../i18n.svelte.js';
  import { outdoorActs } from '../outdoorquelle.js';
  import { buzz, doneBuzz } from '../bedienung.svelte.js';
  import { tickFlash } from '../ui/rowout.js';

  // onhas(true|false): the card «Für heute» hides its frame while this line has nothing to show
  // level: the answer of the day (readiness: 'rest' | 'easy' | 'normal' | 'hard' | null); with a weak one «Today only 30 min» is offered (Noah 03.12.2026 «1-5a»)
  // hideMed: the card «For today» names a calm exercise itself today (ruhe/), so the meditation row does not say it a second time
  let { today, onhas = null, level = null, hideMed = false } = $props();

  /* the challenge */
  const oq = $derived(
    liveQuery(async () => {
      const [set, push] = await Promise.all([db.settings.get(OUTDOOR_KEY), db.settings.get(PUSH_KEY)]);
      const rec = outdoorOf(set?.value);
      const acts = rec?.from ? await outdoorActs(db, rec.from, rec.until) : [];
      return { rec, acts, remind: outdoorRemindOn(push?.value) };
    }),
  );
  const od = $derived($oq);
  const live = $derived(od?.rec?.from && !od.rec.closed && !od.rec.stopped ? od.rec : null);
  const st = $derived(live ? standing(live, od.acts, today) : null);
  const running = $derived(st?.phase === 'running' ? st : null);
  const oname = $derived(!live ? '' : live.name === 'Outdoors' ? t('Outdoors') : live.name);
  async function add(n, ev) {
    const next = addMin(live, today, n);
    if (next === live) return;
    // «Rückmeldung beim Tippen» (Noah 25.11.2026 «3a», «4a»): a short buzz and a soft ring; the double buzz when this tap reaches the goal of the day
    if (standing(next, od.acts, today)?.today.done && !running?.today.done) doneBuzz();
    else buzz();
    tickFlash(ev?.currentTarget?.closest?.('.row'));
    const save = async (v) => {
      await putSetting(db, OUTDOOR_KEY, v);
      if (od.remind) resyncPhone();
    };
    await save(next);
    toast(t('+{n} min added for today.', { n }), () => save(undoMin(next, today)));
  }

  /* «Day 12 of 40 · 9 days in a row» and a quiet moment (half time, 7/14/21 days in a row), Noah 03.12.2026 «1-5a» */
  const dayLine = $derived(
    !running ? '' : [t('Day {n} of {total}', { n: running.dayNo, total: running.total }), running.streak > 0 ? tn(running.streak, '{n} day in a row', '{n} days in a row') : ''].filter(Boolean).join(' · '),
  );
  const moment = $derived(momentOf(running));
  const momentText = $derived(
    !moment ? '' : moment.kind === 'half' ? t('Half time: day {n} of {total}, {done} days reached so far.', { n: moment.dayNo, total: moment.total, done: moment.doneN }) : t('Reached today: {n} days in a row.', { n: moment.n }),
  );

  /* «Today only 30 min» (Noah 03.12.2026 «1-5a»): on a day of weak recovery the app suggests a smaller goal; the days in a row stay; one tap, Undo, never by itself */
  const lightDay = $derived(!!running?.today.light);
  const lightAsk = $derived(!!running && !running.today.done && !lightDay && (level === 'rest' || level === 'easy') && lightOffer(live, today));
  async function light(on) {
    const before = live;
    const next = on ? setLight(live, today, LIGHT_MIN) : clearLight(live, today);
    if (next === live) return;
    await putSetting(db, OUTDOOR_KEY, next);
    if (od.remind) resyncPhone();
    toast(on ? t('Today {n} min are enough.', { n: LIGHT_MIN }) : t('The full goal counts again.'), async () => {
      await putSetting(db, OUTDOOR_KEY, before);
      if (od.remind) resyncPhone();
    });
  }

  /* «The best window today» (Noah 24.11.2026 «1-3»): one quiet sentence from the hourly rain, only while the day is open */
  let fc = $state(null);
  $effect(() => {
    if (!running || running.today.done) return;
    let on = true;
    homeForecast(db)
      .then((f) => on && (fc = f))
      .catch(() => {});
    return () => (on = false);
  });
  const win = $derived(running && !running.today.done && fc ? dryWindow(fc, localDay(), new Date().getHours()) : null);
  const winText = $derived(
    !win
      ? ''
      : win.kind === 'dry'
        ? win.until
          ? t('Dry until {h}:00 today.', { h: win.until })
          : t('Dry for the rest of the day.')
        : win.kind === 'later'
          ? t('Wet now, dry from {h}:00.', { h: win.from })
          : t('Wet today: a short meditation fits.'),
  );

  /* the meditation */
  const fq = $derived(flowQuery(today));
  const mst = $derived($fq ? (flowStates($fq.acts, $fq.log, today, $fq.tripDays).find((s) => isMedAct(s.act) && !s.act.paused) ?? null) : null);
  const actId = $derived(mst?.act.id ?? 'meditation');
  const mq = $derived(medQuery(actId, today));
  const data = $derived($mq);
  $effect(() => {
    if (mst) seedMed(data, actId);
  });
  const week = $derived(data ? daysGrid(data.log, actId, today, 7) : []);
  const todayMin = $derived(week.at(-1)?.min ?? 0);
  const done = $derived(!!week.at(-1)?.on);
  const str = $derived(data ? streaks(data.log, actId, today) : { now: 0 });
  const ls = $derived(data ? lastStart(data, actId) : null);
  const tpls = $derived(medTemplates(data));
  const main = $derived(ls ? ls.start : tpls[0] ? tplStart(tpls[0]) : null);
  const start = $derived(main ? (done ? { ...main, minutes: 10 } : main) : null);
  const clock = $derived(!!clockState.tm);
  const showMed = $derived(!!mst && !!data && !hideMed);
  $effect(() => {
    onhas?.(!!(running || showMed));
  });
</script>

{#if running || showMed}
  <div class="cl" data-challenge-line>
    {#if running}
      <div class="row" data-cl-outdoor>
        <span class="ic" aria-hidden="true"><TreePine size={20} /></span>
        <span class="tx">
          <b>{oname}</b>
          <small>
            {#if running.today.done}<Check size={14} strokeWidth={2.5} aria-hidden="true" /> {t('Done today: {min} of {goal} min', { min: running.today.total, goal: running.today.goal })}
            {:else}{t('{min} of {goal} min today', { min: running.today.total, goal: running.today.goal })}{/if}
          </small>
          <small data-cl-day>{dayLine}</small>
        </span>
        {#if !running.today.done}<button type="button" class="btn sm go" onclick={(ev) => add(30, ev)} data-cl-add="30">{t('+{n} min', { n: 30 })}</button>{/if}
      </div>
    {/if}
    {#if momentText}<p class="win mo" data-cl-moment><Sparkles size={14} aria-hidden="true" />{momentText}</p>{/if}
    {#if lightAsk}
      <p class="win lt" data-cl-light>
        {t('Your recovery is weak today. {n} min are enough, if you like.', { n: LIGHT_MIN })}
        <button type="button" class="btn sm" onclick={() => light(true)} data-cl-light-on>{t('Today only {n} min', { n: LIGHT_MIN })}</button>
      </p>
    {:else if lightDay && !running.today.done}
      <p class="win lt" data-cl-light-set>
        {t('Today {n} min are enough.', { n: running.today.goal })}
        <button type="button" class="btn btn-link sm" onclick={() => light(false)} data-cl-light-off>{t('Full goal again')}</button>
      </p>
    {/if}
    {#if winText}<p class="win" data-cl-window><CloudSun size={14} aria-hidden="true" />{winText}</p>{/if}
    {#if showMed}
      <div class="row" data-cl-med>
        <span class="ic" aria-hidden="true"><Flower2 size={20} /></span>
        <span class="tx">
          <a href="#/flow/act/{encodeURIComponent(actId)}"><b>{actName(mst.act)}</b></a>
          <small>
            {done ? t('done today ✓ · {n} min', { n: todayMin }) : t('still open today')}{#if str.now}{' · '}{tn(str.now, '{n} day in a row', '{n} days in a row')}{/if}
          </small>
        </span>
        {#if start}
          <button type="button" class="btn sm go" class:hi={!done} onclick={() => beginMed(actId, data, start)} data-cl-med-start>
            <TimerIcon size={14} aria-hidden="true" />
            {#if clock}{t('Open the running session')}{:else if start.open}{t('Start · no end')}{:else if done}{t('Again · {n} min', { n: start.minutes })}{:else}{t('Start now · {n} min', { n: start.minutes })}{/if}
          </button>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .cl {
    display: grid;
    gap: 6px;
    min-width: 0;
    padding-top: 12px;
    border-top: 1px solid var(--card-line);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    min-width: 0;
  }
  .ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: var(--accent);
    color: var(--paper);
  }
  .tx {
    flex: 1 1 10rem;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .tx b,
  .tx a {
    color: var(--ink);
    text-decoration: none;
    font: 650 var(--fs-body)/1.25 var(--font-body);
  }
  .tx a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    margin: -10px 0 -8px;
  }
  .tx small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .win {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: -2px 0 4px 44px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .go {
    margin-left: auto;
  }
</style>
