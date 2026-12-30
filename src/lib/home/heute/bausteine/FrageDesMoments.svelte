<script module>
  import { order as hakenOrder } from './AbhakenOben.svelte';
  import { momentPart } from '../../../abfragen/kern.js';
  import { stampOf } from '../../../abfragen.js';
  import { phone } from '../../../media.svelte.js';
  import { rundenZeile } from '../../runde-zeile.svelte.js'; // «Runden-Zeile» (Noah «3a» 20.12.2026): while the line of the open round stands, this single question stays away
  // «Frage des Moments» (Noah 30.11.2026 «1-5a», Thread «Wie geht's-Fragen täglich sichtbar machen»): ONE question at a time, straight on Heute,
  // answered with one tap and saved at once: morning sleep and battery, evening mood and satisfaction (rules in lib/abfragen/kern.js).
  // The window of the round stays («Weitere Fragen»). Everything is a suggestion: «Heute nicht» puts the questions away for today.
  export const slot = 'gruss';
  // «Frage am Handy nicht übersehen» (Noah «1» 07.12.2026): above «Letzte Aktivität» (order 2), so it is never pushed down by that card
  export const order = 1;
  // «Abend-Fragen in der Tageskarte» (Noah «4a» 11.12.2026): when the day card stands on Heute, the evening round is asked there (lib/home/AbendRunde.svelte);
  // the strip stays away in the evening so nothing is asked twice. In the morning and while the day card is hidden (night) it stays as it was.
  const dayCardShown = (h) => !!h.shownWall?.some((w) => w.id === 'daycard');
  export const show = (h) => h.ready && !h.emptyDevice && !rundenZeile.line && !(momentPart(stampOf(h.now)) === 'evening' && dayCardShown(h));
  // «Frage am Abend unter Heute abhaken» (Noah «4a» 08.12.2026, impeccable-Test Heute): in the evening on a phone «Heute abhaken» stands first (the
  // question was pushing it from 450 to 757 px); the question follows right under it. The morning question and the computer stay as they were.
  export const orderOf = (h) => (phone.matches && momentPart(stampOf(h.now)) === 'evening' ? hakenOrder + 0.5 : order);
</script>

<script>
  import { liveQuery } from 'dexie';
  import { Check, ChevronRight, ChevronDown, Hourglass, BellRing } from '@lucide/svelte';
  import { db } from '../../../db.js';
  import AnswerInput from '../../../abfragen/AnswerInput.svelte';
  import GesternAbend from '../../../abfragen/GesternAbend.svelte'; // «Und gestern Abend?» (Noah «1-5a» 19.12.2026, Frage 2a)
  import { abQuery, saveAnswers, saveSnooze, hintQuery } from '../../../abdb.js';
  import { answerRow, skipToday, eveningEve, roundsOf, configOf, lastAnswer } from '../../../abfragen.js';
  import { momentOf, SHORT, waitFor, WAIT_NAME } from '../../../abfragen/kern.js';
  import { askText } from '../../../abfragen/words.js';
  import { REMIND_KEY, PUSH_RECORD, offerOf, declined } from '../../../abfragen/erinnerung.js';
  import { addDays } from '../../../flow.js';
  import { t, tn, num } from '../../../i18n.svelte.js';
  import { heute } from '../kontext.js';
  import { placesOf, PLACES } from '../../../antworten/nutzung.js'; // Noah «3a» 08.12.2026: after the answers, one sentence says where they count

  const h = heute();
  const today = $derived(h.today);
  let now = $state(stampOf());
  $effect(() => {
    const id = setInterval(() => (now = stampOf()), 60_000);
    return () => clearInterval(id);
  });
  const query = $derived(abQuery(today));
  const data = $derived($query);
  const m = $derived(data ? momentOf({ now, today, cfg: data.cfg, answers: data.answers, checks: data.checks, snooze: data.snooze }) : null);

  // «Design-Potenzial» (Noah «1-5a» 05.12.2026, Bereich 2, Frage 3 «a»): on a phone the open question is a thin line first («Frage am Morgen: Hast du …? ›»), so
  // «Heute abhaken» fits on the first screen; a tap opens the card with the answers. The answered lines and the computer stay as they were.
  let unfolded = $state(false);
  // the question that is open: the next one, or the one you tapped «Change» on
  let changing = $state(null);
  let draft = $state(null);
  const cur = $derived(m ? (changing ? m.items.find((x) => x.q.id === changing) : m.next) : null);
  const done = $derived(m ? m.items.filter((x) => x.done && x.q.id !== changing) : []);
  const yesterday = (qid) => lastAnswer((data?.answers ?? []).filter((a) => a.day === addDays(today, -1)), qid)?.value ?? null;
  const valueText = (x) => (Number.isInteger(x.value) ? String(x.value) : num(x.value));
  const where = $derived([...new Set(done.flatMap((x) => placesOf(x.q)))].slice(0, 2).map((k) => t(PLACES[k].name)).join(' · '));
  const lineOf = (x) => (x.usual ? t('{name} {v} · your usual {u}', { name: t(SHORT[x.q.id]), v: valueText(x), u: num(x.usual.mean) }) : t('{name} {v}', { name: t(SHORT[x.q.id]), v: valueText(x) }));

  // «Sofort sehen, was die Antwort bringt» (Teil C): after an answer one quiet line says which link of «Zusammenhänge» your answers
  // feed and how many days it still needs («Noch 5 Tage bis Schlaf gegen Stimmung»). Worked out on this device, loaded only once something
  // is answered (the insights code stays out of the start), and only when a link is waiting.
  let waitData = $state(null);
  const answered = $derived(done.length > 0);
  $effect(() => {
    if (!answered) {
      waitData = null;
      return;
    }
    let gone = false;
    const sub = hintQuery().subscribe({
      next: async (hh) => {
        try {
          const [E, S] = await Promise.all([import('../../../erkenntnisse.js'), import('../../../erkenntnisse/serie.js')]);
          if (gone) return;
          const ownAll = E.ownNumberQuestions(configOf(hh.cfg).own);
          const own = E.ownNumberQuestions(ownAll, hh.ownOff);
          const series = S.seriesOf({ rows: hh.rows, health: hh.health, log: hh.log, days: E.lastDays(today, E.WINDOW_DAYS + 1), weather: hh.weather, events: hh.events, outdoor: hh.outdoor, own });
          const all = E.insights(series, today, { own });
          const waiting = E.soonOf(all, series, today).waiting.map(({ x, y, n }) => ({ x, y, n }));
          waitData = { waiting, minDays: E.MIN_DAYS, own: Object.fromEntries(ownAll.map((q) => [`own:${q.id}`, q.text])) };
        } catch {
          waitData = null;
        }
      },
      error: () => (waitData = null),
    });
    return () => {
      gone = true;
      sub.unsubscribe();
    };
  });
  const wait = $derived(waitData ? waitFor(waitData.waiting, done.map((x) => x.q.id), waitData.minDays, waitData.own) : null);
  const waitName = (k) => (WAIT_NAME[k] ? t(WAIT_NAME[k]) : (waitData?.own?.[k] ?? ''));

  // «Eine freiwillige Erinnerung» (Teil D): after three evenings with an answer the strip offers one message a day at your usual time, once,
  // in the evening, when the questions are answered. «No, thanks» asks again after 30 days; the switch also stands on Ich › Erinnerungen aufs Handy.
  const setQ = liveQuery(() => db.settings.bulkGet([REMIND_KEY, PUSH_RECORD]));
  const remindRec = $derived($setQ?.[0]?.value ?? null);
  const pushRec = $derived($setQ?.[1]?.value ?? null);
  const remindOn = $derived(pushRec?.on === true && pushRec?.kinds?.moment === true);
  const offer = $derived(m && data && m.part === 'evening' && !cur ? offerOf({ answers: data.answers, rec: remindRec, today, on: remindOn }) : null);
  let remindMsg = $state(null); // { ok, at } or { ok: false, code } after «Yes, remind me»
  async function remindYes() {
    const at = offer.at;
    const { setMomentRemind } = await import('../../../momentpush.js');
    const r = await setMomentRemind(true, at);
    remindMsg = r.ok ? { ok: true, at } : { ok: false, code: r.code };
  }
  async function remindNo() {
    await db.settings.put({ key: REMIND_KEY, value: declined(remindRec, today) });
  }

  let gesternOpen = $state(false); // the evening questions of yesterday are asked: the thanks line waits
  let saving = false;
  async function commit() {
    const q = cur?.q;
    const v = draft;
    if (!q || v == null || saving) return;
    saving = true;
    try {
      const at = stampOf();
      const row = answerRow(q, v, { at });
      // one row per question and day: a changed answer replaces the one before
      if (row) await saveAnswers([{ ...row, id: `ab-kern-${q.id}-${today}` }]);
      changing = null;
    } finally {
      draft = null;
      saving = false;
    }
  }
  // «Not today»: the questions of this part are put away (the morning ones until the evening round, the evening ones for the day)
  function notToday() {
    if (!m || !data) return;
    const rounds = roundsOf(configOf(data.cfg).rounds);
    const until = m.part === 'evening' ? null : eveningEve(now, rounds);
    let sn = data.snooze ?? {};
    for (const x of m.items) {
      if (x.done) continue;
      sn = { ...sn, [x.q.id]: until ?? skipToday({}, x.q.id, now)[x.q.id] };
    }
    saveSnooze(sn);
  }
  // «Frage am Handy nicht übersehen» (Noah «1» 07.12.2026, changes «Design-Potenzial» 05.12.2026 «a»): the question stands OPEN as long as nothing of this part is
  // answered; once one is answered (or put away) the rest is the thin line again, so «Heute abhaken» still fits on the first screen
  const thin = $derived(phone.matches && !!cur && !changing && !unfolded && done.length > 0);
  const partName = $derived(m?.part === 'evening' ? t('Evening question|moment') : t('Morning question|moment'));
  // Fragen an dich selbst: ein Weg (Noah 01.12.2026 «1-9», Punkt 7): «More questions» is the ONE door to the long round on Heute: a quiet line under the open question and after the last answer. When the strip
  // itself is away («Not today», or its questions are switched off), the same line stands alone during the day (after midnight there is nothing).
  const door = $derived(!!data && !(m && (cur || done.length)) && !!momentPart(now));
</script>

{#if m && (cur || done.length)}
  <section class="fm surf" class:thin aria-label={partName} data-moment={m.part} data-moment-state={cur ? 'open' : 'done'}>
    {#if thin}
      <button type="button" class="fold" aria-expanded="false" aria-label="{partName}: {askText(cur.q, today, data.cfg)}" onclick={() => (unfolded = true)} data-moment-fold>
        <b class="fq">{askText(cur.q, today, data.cfg)}</b>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    {:else if cur}
      <div class="top">
        <small class="part">{partName}</small>
        <!-- «Weitere Fragen» stands in this row, not alone in a row of its own: at 330 px a link alone left the right half of its row empty (Handy-Dichte-Wächter) -->
        {#if !changing}<button type="button" class="more in-top" onclick={() => h.askRound()} data-moment-more>{t('More questions|moment')}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
        {#if !changing}<button type="button" class="not" onclick={notToday} data-moment-not>{t('Not today|moment')}</button>{/if}
      </div>
      <b class="q" id="fm-q">{askText(cur.q, today, data.cfg)}</b>
      <AnswerInput q={cur.q} bind:value={draft} id="fm-in" label={askText(cur.q, today, data.cfg)} quick last={yesterday(cur.q.id)} onanswer={() => queueMicrotask(commit)} />
    {/if}
    {#if done.length}
      <ul class="dn" data-moment-done>
        {#each done as x (x.q.id)}
          <li><Check size={16} strokeWidth={2.5} aria-hidden="true" /><span class="num">{lineOf(x)}</span><button type="button" class="ch" onclick={() => (changing = x.q.id)} data-moment-change>{t('Change|moment')}</button></li>
        {/each}
      </ul>
    {/if}
    {#if wait}
      <a class="wait" href="#/me/insights" data-moment-wait><Hourglass size={16} aria-hidden="true" /><span>{tn(wait.left, 'Still {n} day until {a} against {b}', 'Still {n} days until {a} against {b}', { a: waitName(wait.x), b: waitName(wait.y) })}</span><ChevronRight size={16} aria-hidden="true" /></a>
    {/if}
    {#if !cur && m.part === 'morning'}<GesternAbend {today} bind:open={gesternOpen} />{/if}
    {#if !cur && (offer || remindMsg)}
      <div class="rem" data-moment-remind>
        <BellRing size={16} aria-hidden="true" />
        {#if remindMsg?.ok}
          <p role="status">{t('Done. The message comes every day at {at}. Change the time or switch it off under Ich › Erinnerungen aufs Handy.', { at: remindMsg.at })}</p>
        {:else if remindMsg}
          <p role="status">{remindMsg.code === 'unsupported' ? t('This device cannot show phone messages.') : t('That did not work just now. You can switch it on later under Ich › Erinnerungen aufs Handy.')}</p>
        {:else}
          <p>{t('Remind you every evening at {at}? One message, one tap, nothing else.', { at: offer.at })}</p>
          <span class="rem-acts">
            <button type="button" class="ch" onclick={remindYes} data-moment-remind-yes>{t('Yes, remind me|moment')}</button>
            <button type="button" class="ch" onclick={remindNo} data-moment-remind-no>{t('No, thanks')}</button>
          </span>
        {/if}
      </div>
    {/if}
    {#if !cur && !gesternOpen}
      <p class="thx" data-moment-thanks>{t('Thanks, enough for now.')}{#if where}{' '}<a class="wo" href="#/me/weiss" data-moment-wohin>{t('Counts in {places}', { places: where })}</a>{/if}</p>
    {/if}
    {#if !thin && (!cur || changing)}<button type="button" class="more" onclick={() => h.askRound()} data-moment-more>{t('More questions|moment')}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
  </section>
{:else if door}
  <p class="door" data-moment-door><button type="button" class="more" onclick={() => h.askRound()} data-moment-more>{t('More questions|moment')}<ChevronRight size={16} aria-hidden="true" /></button></p>
{/if}

<style>
  .door {
    margin: 4px 0 0;
  }
  .fm {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 12px 0 4px;
    padding: 12px 14px;
  }
  .fm.thin {
    padding: 0 14px;
    margin: 12px 0 0;
  }
  .fold {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--tap-m);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .fq {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .part {
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .q {
    color: var(--ink);
    font: 650 var(--fs-sub) / 1.35 var(--font-body);
    text-wrap: pretty;
  }
  .not,
  .ch,
  .more {
    min-height: var(--tap);
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .more.in-top {
    margin: 0;
    align-self: auto;
  }
  .more {
    align-self: flex-start;
    /* the 44 px hit area stays; the line itself sits close under the question, so the first screen of Heute keeps its block (HA1) */
    margin: -6px 0 -10px;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    text-decoration: none;
    color: var(--ink);
  }
  .dn {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .dn li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .dn li span {
    flex: 1;
  }
  .wait {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: none;
  }
  .wait span {
    flex: 1;
  }
  .rem {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.35 var(--font-body);
  }
  .rem p {
    flex: 1 1 200px;
    min-width: 0;
    margin: 0;
  }
  .rem-acts {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .thx {
    margin: 0;
    color: var(--ink);
    font: 600 var(--fs-sub) / 1.35 var(--font-body);
  }
  .thx .wo {
    display: block;
    color: var(--ink-2);
    font-weight: 400;
    font-size: var(--fs-small);
  }
</style>
