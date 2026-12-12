<script>
  /**
   * «Zählen?» (Noah 21.11.2026, Klügere Auswertungen K4; rebuilt 30.11.2026 «1a 2a 3b 4a 5a», thread «Abhaken auf einen Blick verbessern»):
   * the watch recognises its workouts by itself, so a clear one counts by itself (flow/fitbitauto.js, «counted automatically», a tick can be
   * taken back). This card shows only what the app cannot decide alone:
   *   • doubts (shorter than 10 or longer than 180 minutes): a row opens and shows start to end, pulse, calories, steps, km and what else
   *     counts that day; «Count it», «Do not count» or «Other sport», each with Undo;
   *   • the clear workouts of the days before the watch started counting by itself: one button counts them all, or leaves them out.
   * Nothing waiting, no card (on «Meine Aktivitäten» the list «Counted automatically» can still show). «Walk» is not asked about.
   * A workout that Strava or a tick already holds is not asked about (the same session once). Rules: flow/fitbittraining.js, flow/fitbitauto.js.
   */
  import { liveQuery } from 'dexie';
  import { Check, ChevronDown } from '@lucide/svelte';
  import { db } from '../db.js';
  import { putEntries, removeEntries } from '../flowdb.js';
  import { normAct } from '../flow.js';
  import { readZaehlen } from './zaehlenlese.js';
  import { grouped, entryOf, doubtOf, HANDLED_KEY, withHandled } from './fitbittraining.js';
  import { AUTO_KEY, OLDER_KEY, BUILTIN, STOPPED, rulesOf, withBuiltin, withoutRule, pending, autoZaehlen, undoOlder } from './fitbitauto.js';
  import { countOlderWithMessage } from './zaehlenmeldung.js';
  import { typeLabel } from '../fitbitexport.js';
  import { watchHref } from './uhrkurve.js';
  import { dayShort } from './words.js';
  import { actName } from './ui.svelte.js';
  import ActIcon from './ActIcon.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { localDay } from '../localday.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { showRules = false } = $props(); // «Meine Aktivitäten»: the list of what counts by itself shows even when nothing waits

  const today = localDay();
  const q = liveQuery(() => readZaehlen(db, today));
  const d = $derived($q);
  const pend = $derived(d ? pending(d, today) : { doubts: [], older: [], ask: [] });
  const doubts = $derived(pend.doubts);
  const groups = $derived(grouped(pend.older));
  const saved = $derived(d?.saved ?? {});
  const rules = $derived(withBuiltin(saved));
  /* what counts by itself, by sport: [{ actId, keys, names }] — the types of the ticks counted automatically and the rules the person saved */
  const ruleGroups = $derived.by(() => {
    if (!d) return [];
    const by = {};
    const add = (id, key) => {
      if (!id || !key || rules[key] === STOPPED || !d.acts.some((a) => a.id === id)) return;
      (by[id] ??= new Set()).add(key);
    };
    for (const [key, id] of Object.entries(rules)) if (!(key in BUILTIN) || key in saved) add(id, key);
    for (const e of d.log) if (e.auto && e.fbKey) add(e.actId, e.fbKey);
    for (const [key, id] of Object.entries(BUILTIN)) if (d.log.some((e) => e.auto && e.actId === id)) add(rules[key], key);
    return Object.entries(by).map(([actId, set]) => {
      const keys = [...set];
      return { actId, keys, names: keys.map((k) => t(typeLabel(k).text)).join(', ') };
    });
  });
  // a clear workout counts by itself; the same ids are never written twice (flow/fitbitauto.js)
  $effect(() => {
    if (d) autoZaehlen(db, today, d).then(() => countOlderWithMessage(db, today, d)).catch(() => {});
  });
  const actOf = (id) => normAct(d.acts.find((a) => a.id === id));
  const iconOf = (id) => d.acts.find((a) => a.id === id)?.icon ?? 'heart';
  const nameOf = (id) => actName(actOf(id));
  const choices = $derived((d?.acts ?? []).map(normAct).filter((a) => !a.paused && a.ring === 'move'));
  let all = $state({}); // actId → shows every row (else the newest 4)
  let open = $state(''); // the doubt that is opened
  const SHOW = 4;

  const oq = liveQuery(() => db.settings.get(OLDER_KEY));
  const olderDone = $derived($oq?.value ?? null);
  async function takeBackOlder() {
    const done = olderDone;
    await undoOlder(db, done.ids);
    await db.settings.put({ key: OLDER_KEY, value: { ...done, n: 0, ids: [] } });
    offerDone(tn(done.n, '{n} older workout taken back. It is not asked about again.', '{n} older workouts taken back. They are not asked about again.'));
  }

  const handledNow = async () => (await db.settings.get(HANDLED_KEY))?.value ?? [];
  async function setHandled(v) {
    if (v.length) await db.settings.put({ key: HANDLED_KEY, value: v });
    else await db.settings.delete(HANDLED_KEY);
  }
  async function count(rows, actId = null, label = null) {
    const entries = rows.map((s) => entryOf(s, actOf(actId ?? s.actId)));
    const before = await handledNow();
    await putEntries(db, entries);
    await setHandled(withHandled(before, rows.map((s) => s.id)));
    const msg = label ?? tn(rows.length, '{n} workout counts for «{name}».', '{n} workouts count for «{name}».', { name: nameOf(actId ?? rows[0].actId) });
    offerDone(msg, async () => {
      await removeEntries(db, entries);
      await setHandled(before);
    });
  }
  const countAllOlder = () => count(pend.older, null, tn(pend.older.length, '{n} workout counts.', '{n} workouts count.'));
  async function skip(rows) {
    const before = await handledNow();
    await setHandled(withHandled(before, rows.map((s) => s.id)));
    offerDone(tn(rows.length, '{n} workout is no longer asked about.', '{n} workouts are no longer asked about.'), () => setHandled(before));
  }
  const when = (s) => `${dayShort(s.day)} · ${s.start}`;
  async function stop(rg) {
    const before = (await db.settings.get(AUTO_KEY))?.value ?? null;
    const next = withoutRule(rulesOf(before), rg.keys);
    await db.settings.put({ key: AUTO_KEY, value: next });
    offerDone(t('«{types}» are asked about again. The ticks already made stay.', { types: rg.names }), async () => {
      if (before) await db.settings.put({ key: AUTO_KEY, value: before });
      else await db.settings.delete(AUTO_KEY);
    });
  }

  /* the open row of a doubt: what the watch wrote and what else counts that day */
  const reason = (s) => {
    const w = doubtOf(s);
    if (w === 'short') return t('Shorter than 10 minutes: perhaps only a start by mistake.');
    if (w === 'long') return t('Longer than 3 hours: perhaps the watch kept recording.');
    return t('Counting by itself is stopped for this kind of workout.');
  };
  const facts = (s) =>
    [
      s.end ? `${s.start}–${s.end}` : s.start,
      t('{n} min', { n: num(s.min) }),
      s.hr ? t('pulse {n}', { n: num(s.hr) }) : '',
      s.kcal ? t('{n} kcal', { n: num(s.kcal) }) : '',
      s.steps ? t('{n} steps', { n: num(s.steps) }) : '',
      s.km ? t('{n} km', { n: num(Math.round(s.km * 10) / 10) }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  const sameDay = (s) => {
    const ticks = d.log.filter((e) => e.day === s.day && e.via !== 'trip').map((e) => nameOf(e.actId));
    const strava = (d.activities ?? []).filter((a) => a.day === s.day).map((a) => a.name || a.type);
    return [...new Set([...ticks, ...strava])].filter(Boolean).slice(0, 5).join(', ');
  };
</script>

{#if doubts.length || groups.length || (showRules && ruleGroups.length)}
  <section class="card fz" aria-labelledby="fz-h" data-fitbit-zaehlen>
    <h2 id="fz-h">{t('Count?')}</h2>
    {#if doubts.length || groups.length}<p class="hint">{t('Your watch counts clear workouts by itself. Here is only what it is not sure about, and what is older.')}</p>{/if}

    {#if doubts.length}
      <div class="grp" data-fz-doubts>
        <b>{tn(doubts.length, '{n} workout to check', '{n} workouts to check')}</b>
        <ul>
          {#each doubts as s (s.id)}
            <li class="dr" data-fz-row={s.id}>
              <button type="button" class="rowbtn" aria-expanded={open === s.id} data-fz-open={s.id} onclick={() => (open = open === s.id ? '' : s.id)}>
                <ActIcon icon={iconOf(s.actId)} ring="move" />
                <span class="nm"><b>{when(s)}</b><small>{t(s.label)} · {t('{n} min', { n: num(s.min) })}</small></span>
                <ChevronDown size={20} aria-hidden="true" class={open === s.id ? 'up' : ''} />
              </button>
              {#if open === s.id}
                <div class="detail" data-fz-detail={s.id}>
                  <p class="why">{reason(s)}</p>
                  <p class="facts">{facts(s)}</p>
                  {#if sameDay(s)}<p class="facts">{t('That day also: {list}', { list: sameDay(s) })}</p>{/if}
                  {#if s.type}<p class="facts"><a href={watchHref(s.day, s)} data-fz-watch={s.id}>{t('See the workout with its pulse')}</a></p>{/if}
                  <div class="acts">
                    <button type="button" class="btn hi" data-fz-count={s.id} onclick={() => count([s])}><Check size={16} aria-hidden="true" />{t('Count it|fz')}</button>
                    <button type="button" class="btn" data-fz-skip={s.id} onclick={() => skip([s])}>{t('Do not count')}</button>
                    <label class="other">
                      <span>{t('Other sport')}</span>
                      <select data-fz-other={s.id} onchange={(e) => e.currentTarget.value && count([s], e.currentTarget.value)}>
                        <option value="">{t('Choose …')}</option>
                        {#each choices as a (a.id)}<option value={a.id}>{actName(a)}</option>{/each}
                      </select>
                    </label>
                  </div>
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if groups.length}
      <div class="grp" data-fz-older>
        <div class="gh">
          <span class="nm"><b>{tn(pend.older.length, '{n} clear workout from before', '{n} clear workouts from before')}</b><small>{t('{n} min', { n: num(pend.older.reduce((n, s) => n + s.min, 0)) })} · {t('They count in your goals and in the sports year only if you say yes.')}</small></span>
          <button type="button" class="btn hi" data-fz-older-all onclick={countAllOlder}><Check size={16} aria-hidden="true" />{tn(pend.older.length, 'Count {n} workout', 'Count {n} workouts')}</button>
          <button type="button" class="btn" data-fz-older-skip onclick={() => skip(pend.older)}>{t('Do not count')}</button>
        </div>
      </div>
      <details class="grp single" data-fz-single>
        <summary>{t('Look at them one by one')}<ChevronDown size={16} aria-hidden="true" /></summary>
      {#each groups as g (g.actId)}
        <div class="grp" data-fz-sport={g.actId}>
          <div class="gh">
            <ActIcon icon={iconOf(g.actId)} ring="move" />
            <span class="nm"><b>{nameOf(g.actId)}</b><small>{tn(g.rows.length, '{n} workout', '{n} workouts')} · {t('{n} min', { n: num(g.min) })}</small></span>
            {#if g.rows.length > 1}
              <button type="button" class="btn" data-fz-all={g.actId} onclick={() => count(g.rows)}><Check size={16} aria-hidden="true" />{t('Count all')}</button>
            {/if}
          </div>
          <ul>
            {#each all[g.actId] ? g.rows : g.rows.slice(0, SHOW) as s (s.id)}
              <li data-fz-row={s.id}>
                <span class="nm"><b>{when(s)}</b><small>{t('{n} min', { n: num(s.min) })}{#if s.hr}{' · '}{t('pulse {n}', { n: num(s.hr) })}{/if}</small>{#if s.muster}<small data-fz-muster={s.id}>{t('As usual at this time: {n} of {m} times for «{name}».', { n: s.muster.n, m: s.muster.of, name: nameOf(s.actId) })}</small>{/if}</span>
                <button type="button" class="btn hi" data-fz-count={s.id} onclick={() => count([s])}>{t('Count it|fz')}</button>
                <button type="button" class="btn" data-fz-skip={s.id} onclick={() => skip([s])}>{t('Do not count')}</button>
              </li>
            {/each}
          </ul>
          {#if g.rows.length > SHOW && !all[g.actId]}
            <button type="button" class="btn sm" data-fz-more={g.actId} onclick={() => (all = { ...all, [g.actId]: true })}>{t('Show all {n}', { n: g.rows.length })}</button>
          {/if}
        </div>
      {/each}
      </details>
    {/if}

    {#if ruleGroups.length && (showRules || doubts.length || groups.length)}
      <!-- one quiet line (Noah 06.12.2026 «a: eine Zeile»): the sports in your words; «Change» opens the rules with their buttons -->
      <details class="grp single" data-fz-rules>
        <summary><span class="rs"><b>{t('Counted automatically')}:</b> {ruleGroups.map((rg) => nameOf(rg.actId)).join(', ')}</span><span class="chg">{t('Change|fz')}</span><ChevronDown size={16} aria-hidden="true" /></summary>
        <ul>
          {#each ruleGroups as rg (rg.actId)}
            <li data-fz-rule={rg.actId}>
              <span class="nm"><b>{rg.names}</b><small>{t('counts for «{name}»', { name: nameOf(rg.actId) })}</small></span>
              <button type="button" class="btn" data-fz-stop={rg.actId} onclick={() => stop(rg)}>{t('Stop counting automatically')}</button>
            </li>
          {/each}
        </ul>
        {#if olderDone?.n > 0 && olderDone.ids?.length}
          <p class="hint" data-fz-older-done>{tn(olderDone.n, 'Once counted on {day}: {n} older workout.', 'Once counted on {day}: {n} older workouts.', { day: dayShort(olderDone.day) })}
            <button type="button" class="btn" data-fz-older-undo onclick={takeBackOlder}>{t('Take them back')}</button></p>
        {/if}
      </details>
    {/if}
  </section>
{/if}

<style>
  .fz {
    display: grid;
    gap: 10px;
    min-width: 0;
    padding: 16px 18px;
  }
  .fz h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .hint {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .grp {
    display: grid;
    gap: 6px;
    border-top: 1px solid var(--line);
    padding-top: 10px;
  }
  .gh {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
  }
  .grp ul {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .grp li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    min-height: var(--tap);
    padding: 6px 0;
  }
  .grp li.dr {
    display: grid;
    gap: 6px;
    padding: 0;
  }
  .rowbtn {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap-m);
    width: 100%;
    padding: 6px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .rowbtn :global(svg:last-child) {
    flex: none;
    margin-left: auto;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .rowbtn :global(svg.up) {
    transform: rotate(180deg);
  }
  .detail {
    display: grid;
    gap: 6px;
    padding: 0 0 10px;
  }
  .detail p {
    margin: 0;
    font-size: var(--fs-small);
  }
  .why {
    color: var(--ink);
  }
  .facts {
    color: var(--ink-3);
  }
  .facts a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--accent-ink, var(--ink));
    text-decoration: underline;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
  }
  .other {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .other select {
    min-height: var(--tap);
    max-width: 100%;
    font: inherit;
  }
  .nm {
    display: grid;
    flex: 1 1 8rem;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .nm small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .grp > .btn {
    justify-self: start;
  }
  .single summary {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .single summary::-webkit-details-marker {
    display: none;
  }
  .single[open] > summary :global(svg) {
    transform: rotate(180deg);
  }
  .single[open] > summary {
    margin-bottom: 4px;
  }
  .single > .grp {
    margin-top: 6px;
  }
  .single summary .rs {
    flex: 1 1 auto;
    min-width: 0;
  }
  .single summary .rs b {
    color: var(--ink);
  }
  .single summary .chg {
    flex: none;
    margin-left: auto;
    color: var(--ink-3);
  }
</style>
