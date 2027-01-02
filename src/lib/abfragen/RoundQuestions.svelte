<script>
  /**
   * Noah 04.11.2026 «ein Fragebogen» (Tagescheck, «2a»): the questions of a round on its page (Morning check / Evening review)
   * are the same as in the window «Morgen-Check / Abend-Check»: the questions of «Deine Abfragen» that have a time today in this
   * round. Today's answer is filled in (from the window, from the page or from the old daily check) and every tap is saved at
   * once (the page's way); the window then no longer asks what was answered. «Skip» puts the question away for today, in the
   * window too. Fitbit's night stays in its card at the side of the page.
   * Noah 23.11.2026 «Beides»: in the morning the random question (a random one of the switched-off sample questions, the window's
   * too) always stands in the list, and a closed line «More questions» offers every other question for one answer, switched on or not.
   */
  import { connQuery, abQuery, ensureConfig, saveAnswers, saveSnooze, saveDataCfg, saveConfig } from '../abdb.js';
  import { roundQuestions, moreQuestions, allQuestions, configOf, answerRow, fromChecks, skipToday, stampOf, settingOf, dayOf, lastAnswer, setOn, deleteQuestion, moveRound, areasOf, OWN_AREA } from '../abfragen.js';
  import { applySheet, addToPage } from './bearbeiten.js';
  import { pageRandom, neverAgain } from '../datenfragen.js';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import AnswerInput from './AnswerInput.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import SortArrows from '../ui/SortArrows.svelte';
  import OwnSheet from './OwnSheet.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { Pencil, Check, Plus } from '@lucide/svelte';
  import { sourcesOf, groupsFor } from './verbindungen.js';
  import { actLabel as actName } from './words.js';
  import { askText, areaName, everyShort, qText } from './words.js';
  import './ab.css';

  // prefill: { qid: raw answer } found by itself (a ride, a meditation), filled in where nothing is answered today, saved like a tap
  // hints: { qid: text } says where it comes from while it stands unchanged
  let { part = 'morning', today, prefill = {}, hints = {} } = $props();
  const query = $derived(abQuery(today));
  const data = $derived($query);
  // «Verbindungen»: what the app knows, offered as one-tap answers of the sentence questions (abfragen/verbindungen.js)
  const connQ = connQuery(today);
  const sources = $derived(sourcesOf($connQ ?? {}, today, { tr: t, actName }));
  const linksOf = (qid) => groupsFor(qid, sources, { tr: t });
  // this morning's goal, quietly above the question that asks if it was reached
  const goalToday = $derived(data ? [...data.answers].filter((r) => r.day === today && r.qid === 'ziele.ziel' && r.value).at(-1)?.value ?? '' : '');
  const hintOf = (qid) => (qid === 'erreicht.ziel' && goalToday ? t('This morning: «{goal}»', { goal: goalToday }) : qid === 'visionen.naeher' && !sources.visions.length ? t('No visions yet. Write one in Notes with the template «Vision».') : '');
  $effect(() => {
    if (data && !data.stored) ensureConfig(stampOf());
  });

  // the random question: the random one of the switched-off sample questions (the window's too), in the morning only
  const pool = $derived(data?.stored ? allQuestions(data.cfg).filter((x) => x.sample && !x.own && !settingOf(data.cfg, x).on && !settingOf(data.cfg, x).auto) : []);
  const pick = $derived(data?.stored && part === 'morning' ? pageRandom(pool, data.answers, data.dataCfg, today) : null);
  // Noah «3 a» 29.11.2026: what the watch already delivered is not asked again by hand: today's resting pulse from Fitbit hides the
  // question «What is your resting pulse this morning?» (typed values stay; without a Fitbit value of today it is asked as before)
  const hide = $derived(part === 'morning' && (data?.health ?? []).some((h) => h?.date === today && Number(h.restingHr) > 0) ? ['koerper.ruhepuls'] : []);
  const list = $derived(
    data?.stored ? [...roundQuestions(data.cfg, part, today, data.answers), ...(pick ? [{ q: pick, slot: `${today}T${configOf(data.cfg).rounds.morning}`, random: true }] : [])].filter((d) => !hide.includes(d.q.id)) : [],
  );
  // «More questions»: closed at first; Noah 13.12.2026 «1a»: only what fits this part of the day, folded by area, one area open at a time
  let moreOpen = $state(false);
  let areaOpen = $state({});
  const more = $derived(data?.stored ? moreQuestions(data.cfg, part, today, pick ? [pick.id] : []) : []);
  const moreAreas = $derived([...new Set(more.map((d) => d.q.area))].map((key) => ({ key, items: more.filter((d) => d.q.area === key) })));
  const moreShown = $derived(moreOpen ? moreAreas.filter((a) => areaOpen[a.key]).flatMap((a) => a.items) : []);
  const skippedKey = `${today}T23:59`;
  const isSkipped = (qid) => data?.snooze?.[qid] === skippedKey;
  const shown = $derived(list.filter((d) => !isSkipped(d.q.id)));
  const skippedN = $derived(list.length - shown.length);

  // today's answers: the rows of the window and of this page, and the old daily check (sleep, battery, mood)
  const todays = $derived(data ? [...fromChecks(data.checks), ...data.answers].filter((r) => r.day === today) : []);
  const rowOf = (qid) => lastAnswer(todays, qid);
  // a row of the new answers (the page takes its id, so a changed answer replaces it and does not pile up)
  const ownRow = (qid) => (data?.answers ?? []).filter((r) => r.day === today && r.qid === qid).sort((a, b) => String(b.at ?? '').localeCompare(String(a.at ?? '')))[0] ?? null;

  let draft = $state({});
  let notes = $state({});
  let ready = $state({});
  let auto = $state({});
  let saved = {};
  const sigOf = (qid) => JSON.stringify([draft[qid] ?? null, String(notes[qid] ?? '').trim()]);
  // fill in what is answered today, once per question
  $effect(() => {
    if (!data) return;
    for (const d of [...list, ...moreShown]) {
      const id = d.q.id;
      if (ready[id]) continue;
      const r = rowOf(id);
      if (r?.value != null) draft[id] = r.value;
      if (r?.note) notes[id] = r.note;
      saved[id] = sigOf(id);
      if (!r && prefill[id] != null) {
        draft[id] = prefill[id];
        auto[id] = true;
      }
      ready[id] = true;
    }
  });

  let timer;
  $effect(() => {
    // the dependencies: every draft and note of the shown questions
    shown.forEach((d) => sigOf(d.q.id));
    moreShown.forEach((d) => sigOf(d.q.id));
    clearTimeout(timer);
    timer = setTimeout(flush, 450);
    return () => clearTimeout(timer);
  });
  // leaving the page (Done, back, a link) saves what the last tap changed
  $effect(() => () => {
    clearTimeout(timer);
    flush();
  });
  async function flush() {
    const rows = [];
    const hold = []; // answered under «More questions» and switched on at another time: the window does not ask again today
    for (const d of [...shown, ...moreShown]) {
      const id = d.q.id;
      if (!ready[id]) continue;
      const sig = sigOf(id);
      if (sig === saved[id]) continue;
      saved[id] = sig;
      const own = ownRow(id);
      const row = answerRow(d.q, draft[id], { at: stampOf(), day: today, slot: d.slot, note: notes[id] });
      if (row) {
        rows.push(own ? { ...row, id: own.id } : row);
        if (d.on) hold.push(id);
      } else if (own) await db.abAnswers.delete(own.id); // taken back with a second tap
    }
    if (rows.length) await saveAnswers(rows);
    if (hold.length) await saveSnooze({ ...(data?.snooze ?? {}), ...Object.fromEntries(hold.map((id) => [id, `${today}T23:58`])) });
  }

  const skip = (d) => {
    delete draft[d.q.id];
    delete notes[d.q.id];
    return saveSnooze(skipToday(data?.snooze, d.q.id, `${today}T12:00`));
  };
  // «Never again» (the random question): it is not picked any more, and no other one comes today (like in the window)
  const never = (d) => {
    delete draft[d.q.id];
    delete notes[d.q.id];
    return saveDataCfg(neverAgain(data?.dataCfg, d.q.id, today));
  };
  const skipBack = () => {
    const next = { ...(data?.snooze ?? {}) };
    for (const d of list) if (next[d.q.id] === skippedKey) delete next[d.q.id];
    return saveSnooze(next);
  };

  // yesterday's answer marked quietly
  const yday = $derived(((d) => (d.setUTCDate(d.getUTCDate() - 1), d.toISOString().slice(0, 10)))(new Date(`${today}T12:00:00Z`)));
  const yesterdayOf = (qid) => lastAnswer([...(data ? fromChecks(data.checks) : []), ...(data?.answers ?? [])].filter((a) => a.day === yday), qid)?.value ?? null;

  // Noah 13.12.2026 «2a» (Morgenfragen besser machen): «Bearbeiten» on the page itself: order with the arrows, ⋯ (change, hide, delete),
  // an own question, and questions of the bank («More questions») put on the page. Everything is the same list as «Deine Fragen».
  let editing = $state(false);
  let ownFor = $state(undefined); // undefined: closed; null: a new one; a question: change it
  const cfgNow = () => configOf(data?.cfg);
  const orderIds = $derived(shown.filter((d) => !d.random).map((d) => d.q.id));
  const stepRound = (from, to) => saveConfig(moveRound(cfgNow(), part, orderIds, from, to));
  const roundHm = $derived(configOf(data?.cfg).rounds[part === 'evening' ? 'evening' : 'morning']);
  async function hideQ(q) {
    const before = cfgNow();
    await saveConfig(setOn(before, q.id, false, stampOf()));
    offerDone(t('«{q}» is hidden. «More questions» brings it back.', { q: qText(q) }), () => saveConfig(before));
  }
  async function removeQ(q) {
    const name = qText(q);
    const answer = await askDelete({ title: t('Delete «{q}»?', { q: name }), text: q.own ? t('Your own question goes. Its answers stay in the history.') : t('The question no longer asks. Its answers stay in the history. «Deleted questions» brings it back.') });
    if (answer !== 'delete') return;
    await deleteWithUndo({
      name,
      text: t('«{q}» deleted.', { q: name }),
      run: async () => {
        const before = cfgNow();
        await saveConfig(deleteQuestion(before, q.id));
        return before;
      },
      undo: (before) => saveConfig(before),
    });
  }
  const sheetAreas = $derived([...areasOf(configOf(data?.cfg)).map((a) => ({ key: a.key, name: areaName(a.key, data?.cfg) })), { key: OWN_AREA, name: areaName(OWN_AREA, data?.cfg) }]);
  const saveSheet = (x) => saveConfig(applySheet(cfgNow(), x, x.id ? allQuestions(cfgNow()).find((y) => y.id === x.id) : null));
  const bankAdd = (d) => saveConfig(addToPage(cfgNow(), d.q, roundHm));
</script>

{#if data?.stored}
  <div class="rq" data-round-questions={part}>
    {#each shown as d, i (d.q.id)}
      {@const qid = `rq-${part}-${i}`}
      <div class="dq" data-q={d.q.id}>
        <div class="dqh">
          {#if d.random}
            <b id={qid}>{askText(d.q, today, data?.cfg)}</b>
          {:else}
            <ItemMenu name={qText(d.q)} button={editing} verbs={{ rename: () => (ownFor = d.q), hide: { run: () => hideQ(d.q), explain: 'Off this page, «More questions» brings it back' }, remove: () => removeQ(d.q) }}>
              <b id={qid}>{askText(d.q, today, data?.cfg)}</b>
            </ItemMenu>
          {/if}
          <span class="meta">
            {#if editing && !d.random}<SortArrows name={qText(d.q)} i={orderIds.indexOf(d.q.id)} n={orderIds.length} onstep={(dir) => stepRound(orderIds.indexOf(d.q.id), orderIds.indexOf(d.q.id) + dir)} />{/if}
            {#if d.q.own}{everyShort(settingOf(data.cfg, d.q).every)}{:else}{areaName(d.q.area, data.cfg)}{/if}
            {#if d.random}· <span data-random>{t('a random question')}</span><button type="button" class="skip" onclick={() => never(d)} data-never>{t('Never again|question')}</button>{/if}
            <button type="button" class="skip" onclick={() => skip(d)} aria-label={t('Skip «{q}»', { q: askText(d.q, today, data?.cfg) })} data-ab-skip>{t('Skip|question')}</button>
          </span>
        </div>
        <AnswerInput links={linksOf(d.q.id)} hint={hintOf(d.q.id)} q={d.q} bind:value={draft[d.q.id]} bind:note={notes[d.q.id]} id="{qid}-in" label={askText(d.q, today, data?.cfg)} quick last={yesterdayOf(d.q.id)} />
        {#if auto[d.q.id] && hints[d.q.id] && draft[d.q.id] === prefill[d.q.id]}<small class="hint" data-auto={d.q.id}>{hints[d.q.id]}</small>{/if}
      </div>
    {/each}
    {#if skippedN}
      <button type="button" class="lk" onclick={skipBack} data-skip-back>{tn(skippedN, 'Show {n} skipped question again', 'Show {n} skipped questions again')}</button>
    {/if}
    {#if more.length}
      <div class="more" data-more-questions={part}>
        <button type="button" class="lk" aria-expanded={moreOpen} onclick={() => (moreOpen = !moreOpen)} data-more-toggle>{t('More questions')}<span class="num cnt">{more.length}</span></button>
        {#if moreOpen}
          <small class="hint">{t('Answer any of them once. This does not switch the question on.')}</small>
          {#each moreAreas as a (a.key)}
            <details class="marea" open={!!areaOpen[a.key]} ontoggle={(e) => (areaOpen[a.key] = e.currentTarget.open)} data-more-area={a.key}>
              <KlappZeile>{areaName(a.key, data.cfg)}<span class="num cnt">{a.items.length}</span></KlappZeile>
              {#if areaOpen[a.key]}
                {#each a.items as d, i (d.q.id)}
                  {@const qid = `rq-${part}-${a.key}-${i}`}
                  <div class="dq" data-q={d.q.id} data-more-q>
                    <div class="dqh">
                      <b id={qid}>{askText(d.q, today, data?.cfg)}</b>
                      <span class="meta">{#if d.q.own}{everyShort(settingOf(data.cfg, d.q).every)}{/if}{#if !d.on}<span>{d.q.own ? '· ' : ''}{t('switched off|question')}</span>{/if}</span>
                    </div>
                    <AnswerInput links={linksOf(d.q.id)} hint={hintOf(d.q.id)} q={d.q} bind:value={draft[d.q.id]} bind:note={notes[d.q.id]} id="{qid}-in" label={askText(d.q, today, data?.cfg)} quick last={yesterdayOf(d.q.id)} />
                    {#if editing && !d.on}<button type="button" class="lk" onclick={() => bankAdd(d)} data-bank-add={d.q.id}><Plus size={16} aria-hidden="true" />{t('Ask this every day on this page')}</button>{/if}
                  </div>
                {/each}
              {/if}
            </details>
          {/each}
        {/if}
      </div>
    {/if}
    {#if editing}
      <p class="hint" data-rq-edit-hint>{t('Move a question with the arrows. The ⋯ changes, hides or deletes it. Under «More questions» you can take more questions onto this page.')}</p>
      <button type="button" class="lk" onclick={() => (ownFor = null)} data-rq-own><Plus size={16} aria-hidden="true" />{t('Create your own question')}</button>
    {/if}
    <div class="rq-foot">
      <button type="button" class="lk" aria-pressed={editing} onclick={() => (editing = !editing)} data-rq-edit>{#if editing}<Check size={16} aria-hidden="true" />{t('Done|edit')}{:else}<Pencil size={16} aria-hidden="true" />{t('Edit|questions')}{/if}</button>
      <a class="lk" href="#/me/abfragen" data-ab-adjust>{t('Adjust your questions')}</a>
    </div>
  </div>
  {#if ownFor !== undefined}
    <OwnSheet
      question={ownFor}
      area={ownFor ? ownFor.area : OWN_AREA}
      every={ownFor ? settingOf(data.cfg, ownFor).every : { kind: 'daily', time: roundHm }}
      areas={sheetAreas}
      onsave={saveSheet}
      ondelete={(id) => {
        const q = allQuestions(data.cfg).find((y) => y.id === id);
        if (q) removeQ(q);
      }}
      onclose={() => (ownFor = undefined)}
    />
  {/if}
{/if}

<style>
  .rq {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .dq {
    padding-top: 12px;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .dq:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .dqh {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 10px;
    margin-bottom: 8px;
  }
  .dqh b {
    flex: 1 1 260px;
    min-width: 0;
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .meta {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .skip {
    position: relative;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink-3);
    font: 400 var(--fs-tiny) / 1.2 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .skip::after {
    content: '';
    position: absolute;
    inset: -14px -8px;
  }
  .skip:hover {
    color: var(--ink-2);
  }
  .hint {
    display: block;
    margin-top: 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .more {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .rq-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 20px;
  }
  .marea {
    min-width: 0;
    border-top: 1px solid var(--line);
  }
  .marea > :global(.dq) {
    margin-top: 4px;
  }
  .cnt {
    margin-left: 6px;
    color: var(--ink-3);
    font-weight: 400;
  }
  .dqh > :global(.im) {
    flex: 1 1 260px;
    min-width: 0;
  }
  .lk {
    gap: 6px;
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
</style>
