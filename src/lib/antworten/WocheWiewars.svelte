<script>
  /**
   * «Wie war's?» im Zeitraum (Noah «2a 3b 4a» 23.12.2026, `docs/decisions/wiewars-nutzen.md`): on Auswerten › Woche, in the fold «How you felt», the words you gave
   * the sessions of the period (light, good, hard; every sport, a workout of the watch counts like a Strava ride) and up to three sessions where the word and
   * the pulse or power do not go together («Harder than usual: at Ø Puls 128 you usually say «good»»). Only your OWN other answers are the measure (wiewars.js).
   * Nothing stands here without an answer in the period. Observation only: no cause, no advice.
   * win: { from, to } of the page; today: «YYYY-MM-DD».
   */
  import { abgeschlossenQ } from '../flow/abgeschlossen-lesen.js';
  import { hrefOfRow } from '../flow/abgeschlossen.js';
  import { FEEL_KEY } from '../flow/feelword.js';
  import { shiftDay } from '../training.js';
  import { dayWhen } from '../strava/when.js';
  import { stravaName } from '../stravanames.js';
  import { t, num } from '../i18n.svelte.js';
  import { countWords, offSessions, feltLine, PEER_DAYS } from './wiewars.js';

  let { win, today } = $props();
  const q = $derived(abgeschlossenQ(shiftDay(win.from, -(PEER_DAYS + 1))));
  const end = $derived(win.to < today ? win.to : today);
  const rows = $derived($q ?? []);
  const counts = $derived(countWords(rows, win.from, end));
  const off = $derived(counts.n ? offSessions(rows, win.from, end, 3) : []);
  const measureT = (m) => (m.key === 'w' ? t('Power avg {n} W', { n: num(m.v) }) : t('Heart rate avg {n}', { n: num(m.v) }));
  const lineOf = (x) => feltLine(x.res, t, (w) => t(FEEL_KEY[w]), measureT)?.text ?? '';
  const nameOf = (r) => stravaName(r.name) || r.name || t('Activity');
</script>

{#if counts.n}
  <section class="ww" aria-label={t('How was it?')} data-woche-wiewars>
    <p class="say" data-wiewars-zahlen>{t('«How was it?» in this period: {light} light, {good} good, {hard} hard.', { light: num(counts.light), good: num(counts.good), hard: num(counts.hard) })}</p>
    {#if off.length}
      <ul class="off" data-wiewars-auffaellig>
        {#each off as x (x.row.id)}
          <li data-wiewars-off={x.res.state}>
            <a href={hrefOfRow(x.row)}>{nameOf(x.row)} · {dayWhen(x.row.day)}</a>
            <small>{lineOf(x)}</small>
          </li>
        {/each}
      </ul>
    {/if}
    <p class="cap">{t('Only your own answers against your own pulse or power. Never a cause.')}</p>
  </section>
{/if}

<style>
  .ww {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .say {
    margin: 0;
    font-size: var(--fs-body);
  }
  .off {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  .off li {
    display: grid;
    gap: 2px;
  }
  .off a {
    color: var(--ink);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  small,
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
