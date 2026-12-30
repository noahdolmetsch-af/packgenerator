<script>
  /**
   * «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a», Schritt 3), Ich › Was die App weiss (#/me/weiss): what the app has worked
   * out about you from your data, as short lines in three groups. Every line says where it comes from and has «Stimmt» and «Stimmt nicht»
   * (rueckmeldung.js, kept on this device). A line you called wrong moves to «Du hast gesagt, das stimmt nicht» with «Zurücknehmen», so
   * nothing is lost. Only reads and answers: observation, never a cause.
   */
  import { liveQuery } from 'dexie';
  import { Check, X, Undo2 } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { db } from '../db.js';
  import { hintQuery } from '../abdb.js';
  import { localDay } from '../localday.js';
  import { dayTable } from '../messwerte.js';
  import { tableQuery } from '../messwerte-data.js';
  import { rideDays, fahrtenLines } from '../antworten/fahrten.js';
  import WohinAntworten from '../antworten/WohinAntworten.svelte';
  import { insights, leversOf, lastDays, WINDOW_DAYS } from '../erkenntnisse.js';
  import { seriesOf } from '../erkenntnisse/serie.js';
  import { readMut, readPasst } from '../tag/lage-lokal.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { GROUPS, usualLines, leverLines, fuerHeuteLines } from './weiss.js';
  import { readRueck, setRueck } from './rueckmeldung.js';
  import Empty from '../ui/Empty.svelte';
  import { toast, actName } from '../flow/ui.svelte.js';
  import { readLite } from '../actlite.js';
  import { actFor as stravaAct } from '../stravaticks.js';
  import { typeKey } from '../training.js';
  import { HEALTH_FEEL_KEY, joysOfWatch, fitFeelByDay } from '../flow/healthfeel.js';
  import { watchTitle } from '../flow/uhrkurve.js';
  import { joyLines } from '../flow/freude-sport.js';

  const today = localDay();
  const healthQ = liveQuery(() => db.healthDays.toArray());
  const hint = hintQuery();
  let answers = $state({});
  onMount(() => void readRueck(db).then((a) => (answers = a)));

  const table = $derived($healthQ ? dayTable({ health: $healthQ }) : null);
  const series = $derived($hint ? seriesOf({ rows: $hint.rows, health: $hint.health, log: $hint.log, days: lastDays(today, WINDOW_DAYS + 1), weather: $hint.weather, events: $hint.events, outdoor: $hint.outdoor }) : {});
  const levers = $derived($hint ? leversOf(insights(series, today)) : []);
  const tq = tableQuery(); // the rides with their answer «light / good / hard» (Noah «2a» 08.12.2026)
  // «And the fun?» after a workout (Noah «1-5a» 19.12.2026): a Strava activity is named like the activity it ticks, a watch workout like on the card
  const joyActsQ = liveQuery(() => readLite(db, (T) => T.filter((a) => !!a.joy).toArray()));
  const myActsQ = liveQuery(() => db.flowActs.toArray());
  const feelQ = liveQuery(() => db.settings.get(HEALTH_FEEL_KEY));
  // the answers to the bike workouts of the watch count like the Strava rides (Noah «4a» 23.12.2026)
  const watchFeel = $derived($tq ? fitFeelByDay([...$tq].map(([date, r]) => ({ date, exercises: r?.fit?.exercises })), $feelQ?.value ?? null) : new Map());
  const rides = $derived($tq ? fahrtenLines(rideDays($tq, today, watchFeel), t, (x) => num(x)) : []);
  const stravaSport = (a, acts) => {
    const id = stravaAct(a, acts);
    return actName(acts.find((x) => x.id === id)) || t(typeKey(a.type));
  };
  const joyItems = $derived([
    ...($joyActsQ ?? []).map((a) => ({ sport: stravaSport(a, $myActsQ ?? []), joy: a.joy })),
    ...joysOfWatch($feelQ?.value ?? null).map((w) => ({ sport: watchTitle(w, $myActsQ ?? [], actName, t('Workout|feel')).title, joy: w.joy })),
  ]);
  const lines = $derived([...usualLines(table, today, t, num), ...leverLines(levers, t, (x) => num(x)), ...fuerHeuteLines(readMut(), readPasst(), today, t), ...rides, ...joyLines(joyItems, t, (x) => num(x))]);
  const wrong = $derived(lines.filter((l) => answers[l.id]?.a === 'no'));
  const listed = $derived(lines.filter((l) => answers[l.id]?.a !== 'no'));
  const groups = $derived(GROUPS.map((g) => ({ ...g, lines: listed.filter((l) => l.group === g.key) })).filter((g) => g.lines.length));

  async function answer(id, a) {
    const before = answers[id]?.a ?? null;
    answers = await setRueck(db, id, a);
    if (a === 'no') toast(t('Line taken out'), async () => (answers = await setRueck(db, id, before)));
  }
</script>

<div class="weiss" data-weiss>
  {#if !lines.length}
    <Empty size="klein" text={t('The app does not know enough about you yet. With about a month of Fitbit days and answers of «Wi gaht\'s?» the first lines appear here.')} action={{ label: t('Answer «Wi gaht\'s?»'), href: '#/me/abfragen' }} />
  {:else}
    {#each groups as g (g.key)}
      <section class="card pad grp" aria-labelledby="wg-{g.key}" data-weiss-group={g.key}>
        <h2 id="wg-{g.key}" class="wh">{t(g.name)}</h2>
        <ul>
          {#each g.lines as l (l.id)}
            <li data-weiss-line={l.id}>
              <p class="tx">{l.text}</p>
              <p class="src">{l.source}</p>
              <div class="ans" role="group" aria-label={t('Does this fit?')}>
                <button type="button" class="btn sm" class:on={answers[l.id]?.a === 'yes'} aria-pressed={answers[l.id]?.a === 'yes'} onclick={() => answer(l.id, answers[l.id]?.a === 'yes' ? null : 'yes')} data-weiss-yes><Check size={14} aria-hidden="true" /> {t('Fits|weiss')}</button>
                <button type="button" class="btn sm" onclick={() => answer(l.id, 'no')} data-weiss-no><X size={14} aria-hidden="true" /> {t('Does not fit')}</button>
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
    {#if wrong.length}
      <section class="card pad grp wrong" aria-labelledby="wg-no" data-weiss-wrong>
        <h2 id="wg-no" class="wh">{t('You said this does not fit')}</h2>
        <ul>
          {#each wrong as l (l.id)}
            <li data-weiss-line={l.id}>
              <p class="tx">{l.text}</p>
              <div class="ans"><button type="button" class="btn sm" onclick={() => answer(l.id, null)} data-weiss-back><Undo2 size={14} aria-hidden="true" /> {t('Take back|weiss')}</button></div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}
  <!-- «Wohin deine Antworten fliessen» (Noah «4a» 08.12.2026): after the lines, never above them -->
  <WohinAntworten />
</div>

<style>
  .weiss {
    display: grid;
    gap: var(--sp-3);
  }
  .grp ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }
  .grp li {
    padding: var(--sp-3) 0;
    border-top: 1px solid var(--line);
  }
  .grp li:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .tx {
    margin: 0;
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
  .src {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ans {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  .btn.on {
    background: var(--accent-soft, var(--surface-2));
  }
  .wrong .tx {
    color: var(--ink-2);
  }
</style>
