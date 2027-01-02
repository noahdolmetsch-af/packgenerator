<script>
  import { readLite } from '../../actlite.js';
  /**
   * «Von selbst» (Noah 19.11.2026 «1-5a», Thread «Training erfassen vereinfachen», T3): at the top of Aktiv one card asks
   * «How was it?» about the Strava activities of the last 3 days without an answer, for every sport: three words
   * (light, good, hard) or «Later». The answer is kept on the activity (feelWord); the old 1–10 stays readable (feelword.js).
   * Before (Noah 19.10.2026, 1–10 after every ride): the card stood on Active › Training and asked only about rides.
   * «Later» asks no more for that activity (it is only asked within 3 days anyway); the page of the activity has all
   * the ways to answer later (words and 1–10). Draft: https://claude.ai/artifact/2gziTtHYQWcPa7wPDsWwah
   * Noah 21.11.2026: the same for a workout the watch recorded (Fitbit via Google Health), asked like Strava; the newer of the two
   * is asked first, a workout that Strava has as well is asked once (healthfeel.js). The card shows more facts: pace or speed, climb,
   * heart rate, kcal, zone minutes (actfacts.js), only what is there.
   * Noah 27.11.2026 «Eine Fahrt = ein Eintrag»: a workout that Garmin (via Strava) has as well is not asked on the watch side, a plain
   * walk of the watch is never asked, pieces of one workout are asked once (dieselbe.js).
   * Noah 27.11.2026 «2a 3b»: the open ones stand as a small list (the first three, then «Show n more»), and every answer shows
   * «Kept: …» with Undo for 8 seconds (offerDone) instead of just vanishing.
   * Noah «1-5a» 19.12.2026 (Thread «Lücken in meinen Daten erfassen», 1a, docs/decisions/freude-wie-wars.md): after a word the row asks once
   * «And the fun?» with three faces (a little, good, a lot) or «Skip»; the answer is kept as `joy` (Strava) or next to the word (watch,
   * healthfeel.js). It stays optional: the row goes after one tap, and a page reload asks no more (the word is already kept).
   * Noah «1c 2a 3b 4a 5a» 23.12.2026 (docs/decisions/wiewars-nutzen.md): after a word the row says what it gives back, under the word: «The 2nd hard
   * session this week.» and the last time of the same sport with its word (antworten/wiewars.js afterTap); the note under the card tells where the answers count.
   */
  import { liveQuery } from 'dexie';
  import { Gauge } from '@lucide/svelte';
  import { db } from '../../db.js';
  import { feelAllToAsk } from '../plans.js';
  import { shiftDay } from '../../training.js';
  import { FEEL_WORDS, FEEL_KEY, feelPatch } from '../../flow/feelword.js';
  import { dayWhen } from '../../strava/when.js';
  import { localDay } from '../../localday.js';
  import { t, tn, num } from '../../i18n.svelte.js';
  import { stravaName } from '../../stravanames.js';
  import { HEALTH_FEEL_KEY, healthAllToAsk, withAnswer, withJoy, segsOf, noTempoOf } from '../../flow/healthfeel.js';
  import { isTreadmill, setTempo, declineTempo } from '../../flow/tempo.js';
  import { JOY_FACES, joyPatch } from '../../flow/freude-sport.js';
  import { stravaFacts, healthFacts } from '../../flow/actfacts.js';
  import { actName } from '../../flow/ui.svelte.js';
  import { offerDone } from '../../ui/rename.svelte.js';
  import { readAbgeschlossen } from '../../flow/abgeschlossen-lesen.js';
  import { abgeschlossen } from '../../flow/abgeschlossen.js';
  import { afterTap, afterTapLines, PEER_DAYS } from '../../antworten/wiewars.js';
  import { watchHref, watchTitle } from '../../flow/uhrkurve.js'; // the name of a watch workout opens its page with the pulse over time (Noah 01.12.2026)

  /** Noah 27.11.2026 «3b», changed by Noah «1-5a» 29.12.2026 (Impeccable Aktiv, F3): the newest open one is visible, the older ones stand as one line with their names and open on a tap. */
  const SHOWN = 1;
  const today = localDay();
  const q = liveQuery(() => readLite(db, (T) => T.where('day').aboveOrEqual(shiftDay(today, -3)).toArray()));
  const hq = liveQuery(() => db.healthDays.where('date').aboveOrEqual(shiftDay(today, -3)).toArray());
  const sq = liveQuery(() => db.settings.get(HEALTH_FEEL_KEY));
  const myActsQ = liveQuery(() => db.flowActs.toArray());
  let all = $state(false);
  /** Noah «alles umsetzen» 01.01.2027 (Impeccable Aktiv): a row names the two main facts (distance and time, …); the rest (pulse, zone minutes, kcal, steps) opens with «More». */
  const FACTS_SHOWN = 2;
  let moreFacts = $state(new Set());
  const openFacts = (id) => (moreFacts = new Set([...moreFacts, id]));
  /** The rows answered with a word on this visit: each asks «And the fun?» once (newest first). */
  let joyRows = $state([]);
  const joyIds = $derived(new Set(joyRows.map((r) => r.id)));
  const items = $derived(
    [
      ...feelAllToAsk($q ?? [], today).map((a) => ({ id: `s${a.id}`, watch: false, a, sort: `${a.day} ${a.time ?? ''}` })),
      ...healthAllToAsk($hq ?? [], $q ?? [], $sq?.value ?? null, today, shiftDay).map((a) => ({ id: `w${a.key}`, watch: true, a, sort: `${a.date} ${a.start ?? ''}` })),
    ]
      .filter((it) => !joyIds.has(it.id))
      .sort((x, y) => y.sort.localeCompare(x.sort)),
  );
  const rows = $derived(all ? items : items.slice(0, SHOWN));
  const hidden = $derived(items.length - rows.length);
  /** «2 older activities: Walk, Ski tour ›»: the names of the hidden ones, the first two. */
  const olderNames = $derived.by(() => {
    const names = items.slice(rows.length).map((it) => title(it));
    return names.length > 2 ? `${names.slice(0, 2).join(', ')} …` : names.join(', ');
  });
  const facts = (it) => (it.watch ? healthFacts(it.a, t, num) : stravaFacts(it.a, t, num));
  // a workout of the watch is called like the person's activity («Indoor-Velo», Noah 01.12.2026); the watch's own word («Spinning») stands small beside it
  const named = (it) => watchTitle(it.a, $myActsQ ?? [], actName, t('Workout|feel'));
  const title = (it) => (it.watch ? named(it).title : stravaName(it.a.name) || t('Activity'));
  const when = (it) => (it.watch ? dayWhen(it.a.date, it.a.start) : dayWhen(it.a.day, it.a.time));

  /**
   * «Mit welchem Tempo?» (Noah «beides» 02.01.2027, Thread «Laufband-Tempo erfassen»): a treadmill workout of the watch asks once for the speed of the display, in the same
   * row as «How was it?» (before and after the word), so one visit answers both. The same question stands on the page of the workout; «No, thanks» asks no more.
   */
  let tempoV = $state({});
  const askTempo = (it) => it.watch && isTreadmill(it.a) && !segsOf($sq?.value ?? null, it.a.date, it.a) && !noTempoOf($sq?.value ?? null, it.a.date, it.a);
  async function tempoSave(it) {
    const v = Number(String(tempoV[it.id] ?? '').replace(',', '.'));
    if (!(v >= 1 && v <= 40)) return;
    const undo = await setTempo(db, it.a.date, it.a, [{ v }]);
    tempoV = { ...tempoV, [it.id]: '' };
    if (undo) offerDone(t('Speed kept. The distance is now speed times time.'), undo);
  }
  async function tempoNo(it) {
    const undo = await declineTempo(db, it.a.date, it.a);
    offerDone(t('Understood, I will not ask again.'), undo);
  }

  /** Writes the answer and offers Undo (8 s): `word` is light/good/hard, or 'later'. */
  async function answer(it, word) {
    const a = it.a;
    const msg = word === 'later' ? t('Not asked again.') : t('Kept: {word}.', { word: t(FEEL_KEY[word]) });
    // after a word the same row asks «And the fun?» once; Undo takes that question away again
    const ask = () => {
      if (word === 'later') return;
      joyRows = [{ ...it, word, lines: [] }, ...joyRows.filter((r) => r.id !== it.id)];
      void giveBack(it);
    };
    const unask = () => (joyRows = joyRows.filter((r) => r.id !== it.id));
    if (it.watch) {
      const before = $sq?.value ?? null;
      await db.settings.put({ key: HEALTH_FEEL_KEY, value: withAnswer(before, a.key, word) });
      ask();
      offerDone(msg, async () => {
        unask();
        await db.settings.put({ key: HEALTH_FEEL_KEY, value: before });
      });
      return;
    }
    const before = { feelWord: a.feelWord ?? null, feel: a.feel ?? null, feelSkip: a.feelSkip ?? false };
    await db.activities.update(a.id, word === 'later' ? { feelSkip: true } : feelPatch(a, word));
    ask();
    offerDone(msg, async () => {
      unask();
      await db.activities.update(a.id, before);
    });
  }

  /** What the word gives back (Noah «1c» 23.12.2026): lines under the kept word. Read after the answer is kept, so it counts itself; a failure only means no lines. */
  async function giveBack(it) {
    try {
      const rows = abgeschlossen(await readAbgeschlossen(shiftDay(today, -(PEER_DAYS + 3))));
      const lines = afterTapLines(afterTap(rows, it.watch ? `watch|${it.a.key}` : it.a.id, today), t, (w) => t(FEEL_KEY[w]), (d) => dayWhen(d));
      joyRows = joyRows.map((r) => (r.id === it.id ? { ...r, lines } : r));
    } catch {
      /* the lines are a bonus; the answer is kept anyway */
    }
  }

  /** «And the fun?»: keeps a face (1–3) or, with 'skip', only lets the question go. Undo (8 s) takes the face back. */
  async function joy(it, n) {
    joyRows = joyRows.filter((r) => r.id !== it.id);
    if (n === 'skip') return;
    const face = JOY_FACES.find((f) => f.n === n);
    const msg = t('Kept: fun «{word}».', { word: t(face.key) });
    if (it.watch) {
      const before = (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null;
      await db.settings.put({ key: HEALTH_FEEL_KEY, value: withJoy(before, it.a.key, n) });
      offerDone(msg, () => db.settings.put({ key: HEALTH_FEEL_KEY, value: before }));
      return;
    }
    const row = await db.activities.get(it.a.id);
    const before = { joy: row?.joy ?? null };
    await db.activities.update(it.a.id, joyPatch(row, n));
    offerDone(msg, () => db.activities.update(it.a.id, before));
  }
</script>

{#snippet tempoQ(it)}
  <form class="tq" onsubmit={(e) => (e.preventDefault(), tempoSave(it))} data-feel-tempo>
    <span class="jq">{t('At what speed did you run on the treadmill?')}</span>
    <input class="inp tv" type="text" inputmode="decimal" autocomplete="off" aria-label={t('Speed (km/h)')} placeholder="10.9" bind:value={tempoV[it.id]} data-feel-tempo-v />
    <span class="fs">km/h</span>
    <button type="submit" class="btn sm hi" data-feel-tempo-yes>{t('Save')}</button>
    <button type="button" class="btn btn-link sm" onclick={() => tempoNo(it)} data-feel-tempo-no>{t('No, thanks')}</button>
  </form>
{/snippet}

{#if rows.length || joyRows.length}
  <section class="card fa" aria-labelledby="feel-h" data-section="feel-ask">
    <span class="fi" aria-hidden="true"><Gauge size={20} /></span>
    <div class="fc">
      <h2 id="feel-h" class="fh">{t('How was it?')}</h2>
      <ul class="fl">
        {#each joyRows as it (it.id)}
          <li class="fr" data-joy-row>
            <p class="fn">{title(it)} · {t('Kept: {word}.', { word: t(FEEL_KEY[it.word]) })}</p>
            {#each it.lines ?? [] as l (l.key)}<p class="fs back" data-wiewars-zeile={l.key}>{l.text}</p>{/each}
            <div class="fw" role="group" aria-label={`${t('And the fun?')} ${title(it)}`}>
              <span class="jq">{t('And the fun?')}</span>
              {#each JOY_FACES as f (f.n)}
                <button type="button" class="fb jb" onclick={() => joy(it, f.n)} data-joy={f.n}><span aria-hidden="true">{f.face}</span> {t(f.key)}</button>
              {/each}
              <button type="button" class="btn btn-link sm" onclick={() => joy(it, 'skip')} data-joy-skip>{t('Skip|fun')}</button>
            </div>
            {#if askTempo(it)}{@render tempoQ(it)}{/if}
          </li>
        {/each}
        {#each rows as it (it.id)}
          <li class="fr" data-feel-row>
            <p class="fn">{it.watch ? t('New from Fitbit|feel') : t('New from Strava|feel')} · {when(it)}</p>
            <p class="fs"><b>{#if it.watch}<a class="fl-go" href={watchHref(it.a.date, it.a)} data-feel-detail>{title(it)}</a>{#if named(it).sub}<span class="fl-w">{' · '}{named(it).sub}</span>{/if}{:else}{title(it)}{/if}</b>{#if facts(it).length}{' '}· {(moreFacts.has(it.id) ? facts(it) : facts(it).slice(0, FACTS_SHOWN)).join(' · ')}{/if}{#if facts(it).length > FACTS_SHOWN && !moreFacts.has(it.id)}{' · '}<button type="button" class="btn btn-link sm fmore2" onclick={() => openFacts(it.id)} data-feel-facts>{t('More|facts')}</button>{/if}</p>
            <div class="fw" role="group" aria-label={`${t('How was it?')} ${title(it)}`}>
              {#each FEEL_WORDS as w (w)}
                <button type="button" class="fb" onclick={() => answer(it, w)} data-feel-word={w}>{t(FEEL_KEY[w])}</button>
              {/each}
              <button type="button" class="btn btn-link sm" onclick={() => answer(it, 'later')} data-feel-skip>{t('Later|feel')}</button>
            </div>
            {#if askTempo(it)}{@render tempoQ(it)}{/if}
          </li>
        {/each}
      </ul>
      {#if hidden > 0}
        <button type="button" class="btn btn-link sm fmore" onclick={() => (all = true)} data-feel-more>{tn(hidden, '{n} older activity: {names} ›', '{n} older activities: {names} ›', { names: olderNames })}</button>
      {/if}
      <!-- the answer for a Strava activity counts for the plans; a watch workout counts in the felt effort of Auswerten (Noah 27.11.2026 «1a») -->
      <p class="fs fnote"><a href="#/me/weiss" data-wiewars-wohin>{t('Where your answers go')}</a></p>
    </div>
  </section>
{/if}

<style>
  .fa { display: flex; gap: 12px; margin-bottom: 16px; border-color: var(--accent); background: var(--accent-soft); }
  .fi { color: var(--accent); padding-top: 2px; }
  .fc { flex: 1; min-width: 0; }
  .fl { list-style: none; margin: 0; padding: 0; }
  .fr + .fr { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); }
  .fn { margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
  .fh { margin: 0 0 8px; font-size: var(--fs-sub); }
  .fs { margin: 2px 0 8px; color: var(--ink-2); font-size: var(--fs-small); }
  .fs b { color: var(--ink); }
  .fl-go { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .fl-w { color: var(--ink-2); font-weight: 400; }
  .fnote { margin: 10px 0 0; }
  .fnote a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .back { margin: 0 0 2px; }
  .fmore { margin-top: 6px; }
  .fmore2.btn.sm { position: relative; display: inline; min-height: 0; padding: 0 2px; vertical-align: baseline; font-size: inherit; line-height: inherit; } /* .btn.sm asks for 44 px on touch: that would lay the button over the name link above */
  .fw { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .jq { flex-basis: 100%; color: var(--ink); font: 600 var(--fs-small) var(--font-body); }
  .jb { padding: 0 14px; }
  .tq { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin: 8px 0 0; }
  .tv { width: 5.5rem; }
  .fb { min-height: var(--tap); padding: 0 18px; border: 1px solid var(--line); border-radius: 99px; background: var(--paper); color: var(--ink); font: 600 var(--fs-small) var(--font-body); cursor: pointer; }
  /* the global .btn.sm::after (touch.css) is a 44 px tall tap area: in a line of text it would lie over the name link above and take its taps */
  .fmore2.btn.sm::after { top: 0; bottom: 0; left: -6px; right: -6px; height: auto; min-width: 0; transform: none; }
</style>
