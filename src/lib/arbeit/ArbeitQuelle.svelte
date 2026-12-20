<script>
  /**
   * «Arbeit» in «Auch verglichen» of Zusammenhänge (Noah «1-5a» 19.12.2026, Frage 3a, Thread «Lücken in meinen Daten erfassen»): where the
   * hours of work come from (the activity «Arbeit», appointments with your words, your fixed tennis lessons), the last 7 days as one line,
   * the button that makes the activity (with Undo) and the words of the calendar to change. Rules in arbeit.js; nothing is ticked here.
   */
  import { liveQuery } from 'dexie';
  import { Briefcase } from '@lucide/svelte';
  import { db } from '../db.js';
  import { localDay } from '../localday.js';
  import { t, tn } from '../i18n.svelte.js';
  import { dauer } from '../dauer.js';
  import { putActs, deleteAct } from '../flowdb.js';
  import { actFromTemplate } from '../flowsugg.js';
  import { toast } from '../flow/ui.svelte.js';
  import { WORK_ACT, ARBEIT_KEY, loadWork, workSum, parseWords, addDays } from './arbeit.js';

  const today = localDay();
  const q = liveQuery(() => loadWork(db, addDays(today, -7), addDays(today, -1), today));
  const sum = $derived($q ? workSum($q.days) : null);
  let editing = $state(false);
  let typed = $state('');

  async function makeAct() {
    const acts = await db.flowActs.toArray();
    if (acts.some((a) => a.id === WORK_ACT.id)) return;
    const a = actFromTemplate(WORK_ACT, acts);
    await putActs(db, [{ ...a, goals: [] }]);
    toast(t('{name} added', { name: t('Work|act') }), () => deleteAct(db, a.id));
  }
  function edit() {
    typed = ($q?.words ?? []).join(', ');
    editing = true;
  }
  async function saveWords(e) {
    e.preventDefault();
    await db.settings.put({ key: ARBEIT_KEY, value: { words: parseWords(typed) } });
    editing = false;
  }
  const parts = (s) =>
    [s.own ? t('ticks {d}', { d: dauer(s.own) }) : '', s.cal ? t('calendar {d}', { d: dauer(s.cal) }) : '', s.lessons ? t('lessons {d}', { d: dauer(s.lessons) }) : ''].filter(Boolean).join(' · ');
</script>

{#if $q}
  <div class="ar" data-arbeit>
    <b class="wh"><Briefcase size={16} aria-hidden="true" /> {t('Work|act')}</b>
    <p class="ich-hs">{t('Your hours of work are compared with the sleep, HRV and resting pulse of the night after and with your mood and battery: the ticks of the activity «Work», appointments whose title holds one of your words, and your fixed tennis lessons.')}</p>
    {#if sum?.min}
      <p class="ich-hs" data-arbeit-woche>{`${t('Last 7 days: {d} on {n}', { d: dauer(sum.min), n: tn(sum.days, '{n} day|work', '{n} days|work') })}${parts(sum) ? ` (${parts(sum)})` : ''}`}</p>
    {:else}
      <p class="ich-hs" data-arbeit-leer>{t('No hours of work in the last 7 days yet.')}</p>
    {/if}
    {#if $q.lessons}<p class="ich-hs" data-arbeit-lektionen>{tn($q.lessons, 'Your fixed tennis lesson counts on its weekday.', 'Your {n} fixed tennis lessons count on their weekday.')}</p>{/if}
    {#if editing}
      <form class="words" onsubmit={saveWords} data-arbeit-form>
        <label class="lbl" for="arbeit-words">{t('Words in the calendar, separated by commas')}</label>
        <input class="inp" id="arbeit-words" type="text" bind:value={typed} maxlength="300" data-arbeit-input />
        <span class="acts"><button type="submit" class="btn primary" data-arbeit-save>{t('Save')}</button><button type="button" class="btn" onclick={() => (editing = false)}>{t('Cancel')}</button></span>
      </form>
    {:else}
      <p class="ich-hs wrow" data-arbeit-words>{t('Words in the calendar: {w}', { w: $q.words.join(', ') || '–' })} <button type="button" class="btn btn-link" onclick={edit} data-arbeit-edit>{t('Change')}</button></p>
    {/if}
    {#if $q.act}
      <p class="ich-hs"><a href="#/flow" data-arbeit-aktiv>{t('Tick work in Aktiv, with its duration ›')}</a></p>
    {:else}
      <p class="acts"><button type="button" class="btn" onclick={makeAct} data-arbeit-make><Briefcase size={16} aria-hidden="true" />{t('New activity «Work»')}</button></p>
    {/if}
  </div>
{/if}

<style>
  .ar {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  .wh {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .ar p {
    margin: 0;
  }
  .wrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 var(--sp-2);
  }
  .words {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
</style>
