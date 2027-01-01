<script>
  /**
   * «Am Velo gemacht» (Noah 29.12.2026 «1a, b und d, 2a, 3a, 4a, 5a b c», docs/decisions/am-velo-gemacht.md): one window for what you did on a
   * bike. First what (chain lubed, bike washed, sealant, tyres pumped, something else), then the bike (the one ridden last on top), then
   * «Enter it». Optional: when (today, yesterday, two days ago, another day) and, for the chain, with what (oil or wax; the app keeps the words).
   * With only one bike a tap on a job enters it at once for today. The toast says when it was last and, for the chain, when it is due again; Undo.
   * job: a job already chosen (the tile on Heute); onclose. Rules: jobs.js; writing: record.js.
   */
  import { liveQuery } from 'dexie';
  import { X, Check } from '@lucide/svelte';
  import { db } from '../db.js';
  import { backClose } from '../ui/backclose.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { getSetting } from '../griffdb.js';
  import { chooseBike } from '../lastchoice.js';
  import { JOBS, READING_JOBS, bikeChoices, dayChoices, safeDay, otherText, productNames } from './jobs.js';
  import { recordJob, toastJob, PRODUCTS_KEY } from './record.js';
  import '../bikes/velo-dlg.css';

  let { job: preset = null, onclose } = $props();

  const today = localDay();
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const tripsQ = liveQuery(() => db.trips.toArray());
  const choices = $derived(bikeChoices($bikesQ ?? [], $tripsQ ?? [], today));
  let products = $state([]);

  // svelte-ignore state_referenced_locally
  let job = $state(preset && JOBS.some((j) => j.key === preset) ? preset : '');
  let bikeId = $state('');
  let when = $state('0');
  let otherDay = $state(today);
  let text = $state('');
  let product = $state('');
  let reading = $state('');
  let busy = $state(false);
  let error = $state('');
  let dialog;

  $effect(() => {
    dialog.showModal();
    getSetting(PRODUCTS_KEY, []).then((l) => (products = productNames(l)));
  });
  // the bike ridden last is chosen at first (and still asked: it stands on top, the others below)
  // (only when the bikes AND the trips are read: before that the first bike of the list would stand on top)
  $effect(() => {
    if (!bikeId && $bikesQ !== undefined && $tripsQ !== undefined && choices.length) bikeId = choices[0].bike.id;
  });

  const day = $derived(when === 'other' ? safeDay(otherDay, today) : (dayChoices(today).find((d) => String(d.n) === when)?.day ?? today));
  const whenOptions = $derived([
    { value: '0', label: t('Today|when') },
    { value: '1', label: t('Yesterday|when') },
    { value: '2', label: t('2 days ago|when') },
    { value: 'other', label: t('Another day|when') },
  ]);
  const needText = $derived(job === 'other' && !otherText(text));
  const ready = $derived(!!job && !!bikeId && !needText && !busy);

  async function save() {
    if (!ready) return;
    busy = true;
    error = '';
    try {
      const r = await recordJob({ bikeId, job, day, text, product, reading });
      if (!r) {
        error = t('Nothing was saved. Choose what you did and the bike.');
        busy = false;
        return;
      }
      chooseBike(bikeId);
      dialog.close();
      toastJob(r);
    } catch {
      error = t('Nothing was saved. Try again.');
      busy = false;
    }
  }

  function pick(key) {
    job = key;
    // one bike: a tap on a job enters it at once, for today (more than that has its choices below)
    if (choices.length === 1 && !READING_JOBS.includes(key)) save();
  }
</script>

<dialog class="sheet vdlg amvelo" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="av-h" data-amvelo-sheet>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="av-h">{t('Done on the bike')}</h2>
      <p class="vd-sub">{t('What did you do?')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <ul class="opts" role="radiogroup" aria-labelledby="av-h" data-amvelo-jobs>
    {#each JOBS as j (j.key)}
      <li>
        <button type="button" role="radio" aria-checked={job === j.key} class="opt" data-amvelo-job={j.key} onclick={() => pick(j.key)}>
          <b>{t(j.name)}</b>
          {#if job === j.key}<Check size={16} aria-hidden="true" />{/if}
        </button>
      </li>
    {/each}
  </ul>

  {#if job === 'other'}
    <label class="fld"><span class="flbl">{t('What was it?')}</span>
      <input class="inp" bind:value={text} maxlength="80" enterkeyhint="done" placeholder={t('e.g. brake pads cleaned')} data-amvelo-text />
    </label>
  {/if}

  {#if READING_JOBS.includes(job)}
    <div class="fld">
      <label class="flbl" for="av-read">{t('Value (optional)')}</label>
      <input id="av-read" class="inp" bind:value={reading} maxlength="24" enterkeyhint="done" placeholder={job === 'pressure' ? t('e.g. 2 bar') : t('e.g. 1 cm lower')} data-amvelo-reading />
    </div>
  {/if}

  {#if job === 'chain'}
    <div class="fld">
      <label class="flbl" for="av-prod">{t('With what? (optional)')}</label>
      <input id="av-prod" class="inp" bind:value={product} maxlength="40" enterkeyhint="done" placeholder={t('Oil or wax, e.g. the name')} data-amvelo-product />
      {#if products.length}
        <div class="prods">
          {#each products as p (p)}<button type="button" class="chip" aria-pressed={product === p} onclick={() => (product = product === p ? '' : p)}>{p}</button>{/each}
        </div>
      {/if}
    </div>
  {/if}

  {#if job && choices.length !== 1}
    <div class="fld" role="group" aria-labelledby="av-when">
      <span class="flbl" id="av-when">{t('When?')}</span>
      <ChipChoice options={whenOptions} bind:value={when} data-amvelo-when />
      {#if when === 'other'}<DateInput bind:value={otherDay} max={today} aria-label={t('Another day|when')} />{/if}
    </div>
  {/if}

  {#if choices.length > 1}
    <div class="fld" role="radiogroup" aria-labelledby="av-bike" data-amvelo-bikes>
      <span class="flbl" id="av-bike">{t('Which bike?')}</span>
      <ul class="opts">
        {#each choices as c (c.bike.id)}
          <li>
            <button type="button" role="radio" aria-checked={bikeId === c.bike.id} class="opt" data-amvelo-bike={c.bike.id} onclick={() => (bikeId = c.bike.id)}>
              <span class="txt"><b>{c.bike.name}</b>{#if c.last}<small>{t('ridden last')}</small>{/if}</span>
              {#if bikeId === c.bike.id}<Check size={16} aria-hidden="true" />{/if}
            </button>
          </li>
        {/each}
      </ul>
    </div>
  {:else if !choices.length}
    <p class="hint">{t('No bike yet. Add one under Velos first.')}</p>
  {/if}

  {#if error}<p class="err" role="alert">{error}</p>{/if}
  <div class="vd-foot">
    <button type="button" class="btn hi" disabled={!ready} onclick={save} data-amvelo-save>{t('Enter it')}</button>
  </div>
</dialog>

<style>
  .opts {
    display: grid;
    gap: 8px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
  }
  .opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: var(--row);
    padding: 8px 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-2);
    background: var(--paper);
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .opt[aria-checked='true'] {
    border-color: var(--hi);
    background: var(--hi-soft);
  }
  .txt {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .txt small {
    color: var(--ink-3);
  }
  .fld {
    display: grid;
    gap: 6px;
    margin: 0 0 12px;
    min-width: 0;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .prods {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    min-height: var(--tap);
    padding: 4px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi-soft);
    font-weight: 600;
  }
  .hint,
  .err {
    margin: 0 0 10px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .err {
    color: var(--bad);
  }
</style>
