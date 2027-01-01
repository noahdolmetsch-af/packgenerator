<script>
  /**
   * «Auswerten neu» Teil 1 (Noah 24.11.2026 «1b 2a 3b 4a 5a», «eigenes normal», «über die Jahre verteilt»): the start of Auswerten.
   * Content first: the answer for today (the same as on the page «Form»: tagesantwort.js) with its reason, then «Deine Fragen»:
   * the six answers of the page «Fragen» (Noah «1a» 13.12.2026, thread «Bereich Auswerten verbessern»), then the three
   * body values of today against YOUR OWN usual range of the last 12 months (the last 4 weeks as the second number).
   * «Alle Auswertungen» and the way to the Overview stand at the end; no search field on this page (1a).
   * Observation only: it says where a value stands, never why.
   */
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import { ChevronRight, TriangleAlert, Mountain } from '@lucide/svelte';
  import { db } from '../lib/db.js';
  import { formQuery } from '../lib/form-data.js';
  import { RAMP_MAX } from '../lib/form.js';
  import { dayAnswer } from '../lib/flow/form/tagesantwort.js';
  import { levelWord, answerLine, answerWhy, tourText, PART_NAMES } from '../lib/flow/form/words.js';
  import { valueCards, WORD } from '../lib/auswerten/heute.js'; // WORD: «Üblich in zwei Wörtern» (Noah «a» 14.12.2026)
  import WeissTuer from '../lib/weiss/WeissTuer.svelte'; // «Tür: Was die App über dich weiss» (Noah «1a» 29.12.2026, Idee 3)
  import FragenDaten from '../lib/fragen/FragenDaten.svelte';
  import FrageKarte from '../lib/fragen/FrageKarte.svelte';
  import NormalBand from '../lib/auswerten/NormalBand.svelte';
  import AlleBereiche from '../lib/auswerten/AlleBereiche.svelte';
  import { shown } from '../lib/messwerte.js';
  import { addTodo } from '../lib/merkendb.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { readPasst, addPasst, addOk, setPasst } from '../lib/tag/lage-lokal.js';
  import AnderesSheet from '../lib/auswerten/AnderesSheet.svelte';
  import ActionRow from '../lib/ui/ActionRow.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import PageTiles from '../lib/sk/PageTiles.svelte';
  import { localDay } from '../lib/localday.js';
  import { t, num, locale } from '../lib/i18n.svelte.js';

  const today = localDay();
  const q = formQuery(today);
  const f = $derived($q);
  const r = $derived(f?.ready);
  const ans = $derived(dayAnswer(r));
  const why = $derived(answerWhy(ans));
  const cards = $derived(f ? valueCards(f.table, today) : []);

  const UNIT = { hrv: 'ms', rhr: 'bpm', sleep: '' };
  const val = (key, v) => (v == null ? '–' : `${shown(key, v, num)}${UNIT[key] ? ` ${UNIT[key]}` : ''}`);
  const PLACE = { below: 'Lower than usual for you', usual: 'Usual for you', above: 'Higher than usual for you' };
  const label = (c) => `${t(PART_NAMES[c.key])}: ${c.place ? t(PLACE[c.place]) : ''}`;

  // «zuletzt bekannt» names the day (Impeccable Auswerten 01.01.2027, F5)
  const dayOf = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });

  /* «Ich sehe das anders» (Impeccable Auswerten 01.01.2027, F7): three taps, saved as the note «Für heute» learns from; with Undo */
  let differ = $state(false);
  function pickDiffer(reason) {
    const before = readPasst();
    if (reason === 'ok') addOk(today);
    else addPasst(today, reason);
    offerDone(t('Noted. «For today» learns from it.'), () => setPasst(before));
  }

  let noted = $state(false);
  async function note() {
    if (!ans || noted) return;
    noted = true;
    const res = await addTodo(db, { text: answerLine(ans.level), due: today, area: 'sport', src: 'auswerten:heute' });
    offerDone(t('In Merken for today.'), async () => {
      await res?.undo();
      noted = false;
    });
  }
</script>

<div class="heute" data-page="auswerten-heute">
  <header class="ph">
    <h1 class="title" data-page-title><AreaTile place="analysis" />{t('Status|tab')}</h1>
    <!-- «Kopf kompakter» (Noah «2 kopf kompakter» 14.12.2026): no sentence under the title, the answer of the day follows at once
         (the sentence lives in the «?» window of the page) -->
  </header>

  <!-- The answer for today -->
  {#if f}
    <section class="card ans" data-heute-answer data-level={ans?.level ?? 'none'} aria-labelledby="h-ans">
      {#if ans}
        <h2 id="h-ans" class="lv">{levelWord(ans.level)}<span class="sc num" data-form-score>{num(r.score)}<span class="of">/100</span></span></h2>
        <p class="line" data-form-line>{answerLine(ans.level)}</p>
        {#if why.length}
          <ul class="why" data-heute-why>{#each why as w (w)}<li>{w}</li>{/each}</ul>
        {/if}
        {#if f.alarm || f.rampHigh || f.tour}
          <ul class="notes">
            {#if f.alarm}<li data-form-alarm><TriangleAlert size={16} aria-hidden="true" /><span>{t('Resting pulse up and HRV down two days in a row: an easy day may help.')}</span></li>{/if}
            {#if f.rampHigh}<li data-form-ramp><TriangleAlert size={16} aria-hidden="true" /><span>{t('Your fitness rose by {n} in 7 days. More than {m} a week often leads to overload.', { n: num(r.ramp), m: RAMP_MAX })}</span></li>{/if}
            {#if f.tour}<li data-form-tour><Mountain size={16} aria-hidden="true" /><span>{tourText(f.tour)}</span></li>{/if}
          </ul>
        {/if}
        <!-- «Kopf kompakter» (Noah 14.12.2026): the main button fills its row, the two quiet ways share one row (Aktionsreihe, Linkreihe) -->
        <ActionRow class="acts">
          <button class="btn hi" type="button" onclick={note} disabled={noted} data-heute-note>{noted ? t('Noted ✓') : t('Note it for today')}</button>
        </ActionRow>
        <LinkRow class="links" fill>
          <button class="btn btn-link" type="button" onclick={() => (differ = true)} data-heute-differ>{t('I see it differently')}</button>
          <a class="btn btn-link" href="#/flow/form" data-heute-why-link>{t('Why does the app say this?')} <ChevronRight size={16} aria-hidden="true" /></a>
        </LinkRow>
        <p class="obs">{t('A suggestion, not a duty. Observation, not a cause.')}</p>
      {:else}
        <!-- «Kopf kompakter» (Noah 14.12.2026): without data the card is one sentence and one button that fills its row (the heading stays for screen readers) -->
        <h2 id="h-ans" class="sr">{t('Readiness')}</h2>
        <p class="line" data-heute-leer><b>{t('Readiness')}:</b> {t('Comes with your first activities from Strava or with Fitbit: then the app shows each morning what today suits.')}</p>
        <ActionRow class="acts"><a class="btn hi" href="#/auswerten/quellen">{t('Connect your data')}</a></ActionRow>
      {/if}
    </section>

    {#if differ}<AnderesSheet onpick={pickDiffer} onclose={() => (differ = false)} />{/if}

    <!-- «Tür: Was die App über dich weiss» (Noah «1a» 29.12.2026): right under the answer of the day, up to five lines, the way to all of them -->
    <WeissTuer />

    <!-- «Deine Fragen» (Noah «1a» 13.12.2026): the six answers right under the answer of the day; the questions that still need data as slim rows -->
    <FragenDaten>
      {#snippet children({ ready, answers, nothing, okQs, fewQs, stand })}
        {#if ready && !nothing}
          <section class="fq" aria-labelledby="h-fq" data-heute-fragen>
            <h2 id="h-fq" class="h2">{t('Your questions|stand')}</h2>
            <!-- the two most important questions written out in full, the rest one tap away on «Fragen» (Impeccable Auswerten 01.01.2027, Frage 2a: no cut-off answer, nothing twice) -->
            <ul class="fql">
              {#each okQs.slice(0, 2) as qq (qq.key)}<li><FrageKarte q={qq} a={answers[qq.key]} stand={stand(qq.key)} noGroup /></li>{/each}
            </ul>
            <a class="more" href="#/auswerten/fragen" data-heute-alle-fragen>{t('All {n} questions', { n: num(okQs.length + fewQs.length) })} <ChevronRight size={16} aria-hidden="true" /></a>
          </section>
        {/if}
      {/snippet}
    </FragenDaten>

    <!-- Your normal: the body values of today against the last 12 months -->
    <section class="card nrm" aria-labelledby="h-nrm" data-heute-normal>
      <h2 id="h-nrm" class="h2">{t('Your normal')}</h2>
      <p class="sub2">{t('Against your own last 12 months, not against other people. The darker band is your middle half.')}</p>
      {#if cards.length}
        <ul class="vals">
          {#each cards as c (c.key)}
            <li data-value={c.key}>
              <div class="top">
                <b>{t(PART_NAMES[c.key])}</b>
                <span class="v num">{c.last ? val(c.key, c.last.value) : '–'}</span>
                {#if c.last && !c.last.isToday}<small class="when">{t('last known: {day}', { day: dayOf(c.last.day) })}</small>{/if}
              </div>
              {#if c.normal}
                <NormalBand normal={c.normal} value={c.last?.value ?? null} label={label(c)} />
                <p class="det">
                  {#if c.place}<b data-place={c.place}>{t(PLACE[c.place])}</b>{/if}
                  <span>{t(WORD.range, { lo: shown(c.key, c.normal.q1, num), hi: shown(c.key, c.normal.q3, num) })} <i class="bas" data-basis>{t(WORD.days, { n: num(c.normal.n) })}</i></span>
                  {#if c.normal28}<span data-mean28>{t(WORD.mean28, { n: shown(c.key, c.normal28.mean, num) })}</span>{/if}
                  {#if c.share != null}<span>{t('{n} of 100 days were lower', { n: num(c.share) })}</span>{/if}
                </p>
              {:else}
                <p class="det">{t('Your usual range comes after 30 days with this value.')}</p>
              {/if}
            </li>
          {/each}
        </ul>
        <a class="more" href="#/auswerten/verlauf" data-heute-years>{t('Your normal over the years')} <ChevronRight size={16} aria-hidden="true" /></a>
      {:else}
        <p class="det">{t('No values from your watch yet. They come with Fitbit.')}</p>
        <a class="more" href="#/auswerten/quellen">{t('Connect your data')} <ChevronRight size={16} aria-hidden="true" /></a>
      {/if}
    </section>
  {/if}

  <!-- the way to the Overview (it left the chips, Noah «3a» 13.12.2026) and to ticking off -->
  <p class="old"><a href="#/auswerten/uebersicht" data-heute-old>{t('Overview|tab')} ›</a><a href="#/flow" data-aktiv-link>{t('Tick off today')} ›</a></p>


  <!-- «Was du hier tun kannst» stands here at the end, not under the title (Noah «2a» 14.12.2026): the answer of the day follows the title at once -->
  <div data-hilfe-ende></div>
  <TipLine page="aktiv" name={t('Analysis|place')} />
  <PageMore page="aktiv" name={t('Analysis|place')} />
  <PageTiles page="flow" />
  <!-- «Alle Auswertungen» (Noah «a» 01.12.2026): one closed line, the six areas open from it; at the end since «1a» 13.12.2026 -->
  <AlleBereiche />
</div>

<style>
  .heute {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 100%; /* the place is as wide as the others (Noah 04.12.2026 «1a»: 1120 px from main.wide) */
    min-width: 0;
  }
  .ans,
  .nrm {
    padding: var(--sp-4);
  }
  .lv {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--sp-3);
    margin: 0;
    font: 600 var(--fs-h2, 1.35rem) / 1.2 var(--font-display, var(--font-body));
    color: var(--ink);
  }
  .sc {
    color: var(--ink-3);
    font: 500 var(--fs-body) / 1 var(--font-body);
  }
  .of {
    font-weight: 400;
  }
  .line {
    margin: var(--sp-2) 0 0;
    color: var(--ink);
    font: 500 var(--fs-body) / 1.45 var(--font-body);
  }
  .why,
  .notes {
    margin: var(--sp-2) 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .notes li {
    display: flex;
    gap: var(--sp-2);
    align-items: flex-start;
  }
  .ans :global(.acts) {
    margin-top: var(--sp-3);
  }
  .ans :global(.acts .btn) {
    min-height: var(--tap);
  }
  .ans :global(.links) {
    margin-top: var(--sp-2);
  }
  .more {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    gap: 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .obs,
  .sub2,
  .det {
    margin: var(--sp-1) 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .vals {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    margin: var(--sp-3) 0 var(--sp-1);
    padding: 0;
    list-style: none;
  }
  .top {
    display: flex;
    align-items: baseline;
    gap: var(--sp-2);
    margin-bottom: var(--sp-1);
  }
  .top .v {
    margin-left: auto;
    font: 600 var(--fs-body) / 1 var(--font-body);
  }
  .when {
    color: var(--ink-3);
  }
  .det b {
    color: var(--ink-2);
    font-weight: 600;
  }
  .det b,
  .det span {
    display: block;
  }
  .det .bas {
    font-style: normal;
  }
  /* «Deine Fragen»: the cards of the page «Fragen», one under the other (two columns from 900 px) */
  .fql {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-2);
    margin: var(--sp-2) 0 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 900px) {
    .fql {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .fq .more {
    margin-top: var(--sp-2);
  }
  .old {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--sp-4);
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-small);
  }
  .old a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
</style>
