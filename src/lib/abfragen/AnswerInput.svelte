<script>
  /**
   * AB3 / AB5 «Deine Abfragen»: the answer of one question, one tap where it can be (Noah «je ein Tipp,
   * alles überspringbar»). 1–10 as numbers or as a battery, chips (emoji as round buttons), ja / nein,
   * a number with its unit, a sentence; a scale or chips can have a sentence besides («+ 1 Satz»).
   * value and note are bindable; a second tap on the chosen answer takes it back.
   */
  import { t } from '../i18n.svelte.js';
  import { optText, unitText } from './words.js';
  import { withLink } from './verbindungen.js';
  import { scaleEnds } from './skala.js';
  import { FaceSlightlyFrowning, FaceExpressionless, FaceNeutral, FaceSlightlySmiling, FaceGrinning } from '@lucide/svelte';

  // UI-Ziele #12 (Noah 20.10.2026 «freigabe»): `quick` draws a scale as 5 steps with words (stored as 2, 4 … 10 of the
  // 1–10 scale), `last` (yesterday's value) is marked quietly, `onanswer` runs after a pick (the check moves on)
  // «Verbindungen»: `links` = [{ kind, label, items }] what the app knows (to-dos, goals …) as one-tap answers of a sentence; `hint` = a quiet line above (this morning's goal)
  // `faces` (Noah «b» 28.12.2026, round of the day card): a face above each of the five steps, as big answers; only where the question has no «A oder B» ends
  let { q, value = $bindable(), note = $bindable(), id, label = '', quick = false, last = null, onanswer = null, links = [], hint = '', faces = false } = $props();
  const FACES = [FaceSlightlyFrowning, FaceExpressionless, FaceNeutral, FaceSlightlySmiling, FaceGrinning];
  const STEPS = [
    { v: 2, w: 'bad|step' },
    { v: 4, w: 'rather bad|step' },
    { v: 6, w: 'okay|step' },
    { v: 8, w: 'good|step' },
    { v: 10, w: 'very good|step' },
  ];
  // an older answer of the 10 steps marks its nearest word
  const lastStep = $derived(last == null ? null : Math.min(10, Math.max(2, Math.round(Number(last) / 2) * 2)));
  function pickStep(v) {
    pick(v);
    if (value != null) onanswer?.();
  }
  const form = $derived(q.form);
  // Noah 13.12.2026 «1a»: «A oder B» questions show 1–5 with their two ends instead of «Schlecht … Sehr gut»
  const ends = $derived(quick && q.form.kind === 'scale' ? scaleEnds(q.id, label) : null);
  const faceOn = $derived(faces && !!quick && q.form.kind === 'scale' && !ends);
  const EMOJI = { laugh: 'laughing', cool: 'cool', crazy: 'crazy', sleepy: 'sleepy', upsideDown: 'upside down', starstruck: 'star-struck' };

  const pick = (v) => (value = value === v ? null : v);
  function toggle(k) {
    const list = Array.isArray(value) ? value : [];
    const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
    value = next.length ? next : null;
  }
  const pressed = (k) => (form.multi ? Array.isArray(value) && value.includes(k) : value === k);
</script>

{#if hint}<p class="ab-hint" data-ab-hint>{hint}</p>{/if}
{#if form.kind === 'scale' && quick}
  <div class="ab-five" class:fc={faceOn} role="group" aria-label={label} data-quick-scale>
    {#each STEPS as st, i (st.v)}
      {@const Face = FACES[i]}
      <button type="button" aria-pressed={value === st.v} class:yd={lastStep === st.v} class:nr={!!ends} aria-label={ends && (i === 0 || i === 4) ? `${i + 1}: ${i === 0 ? ends.low : ends.high}` : undefined} onclick={() => pickStep(st.v)} data-step={st.v}>
        {#if faceOn}<Face size={28} aria-hidden="true" />{/if}<span class:num={!!ends}>{ends ? i + 1 : t(st.w)}</span>{#if lastStep === st.v}<small>{t('yesterday|step')}</small>{/if}
      </button>
    {/each}
    {#if ends}<div class="ab-ends" data-scale-ends aria-hidden="true"><span>{ends.low}</span><span>{ends.high}</span></div>{/if}
  </div>
{:else if form.kind === 'scale' && form.style === 'battery'}
  <div class="ab-bat" role="group" aria-label={label}>
    {#each Array.from({ length: 10 }, (_, i) => i + 1) as v (v)}
      <button type="button" class:on={value != null && v <= value} aria-pressed={value === v} aria-label={String(v)} onclick={() => pick(v)}><span class="num">{v}</span></button>
    {/each}
  </div>
  {#if value != null}<small class="ab-cap num">{t('{n} of 10 · the number is saved', { n: value })}</small>{/if}
{:else if form.kind === 'scale'}
  <div class="ab-scale" role="group" aria-label={label}>
    {#each Array.from({ length: 10 }, (_, i) => i + 1) as v (v)}
      <button type="button" class="num" aria-pressed={value === v} onclick={() => pick(v)}>{v}</button>
    {/each}
  </div>
{:else if form.kind === 'chips' && form.style === 'emoji'}
  <div class="ab-emo" role="group" aria-label={label}>
    {#each form.options as o (o.key)}
      <button type="button" aria-pressed={pressed(o.key)} aria-label={t(EMOJI[o.key] ?? o.key)} onclick={() => (form.multi ? toggle(o.key) : pick(o.key))}>{o.label}</button>
    {/each}
  </div>
{:else if form.kind === 'chips' || form.kind === 'yesno'}
  <div class="ab-opts" role="group" aria-label={label}>
    {#each form.options as o (o.key)}
      <button type="button" class="ab-opt" aria-pressed={pressed(o.key)} onclick={() => (form.multi ? toggle(o.key) : pick(o.key))}>{optText(o)}</button>
    {/each}
  </div>
{:else if form.kind === 'number'}
  <label class="ab-num">
    <span class="sr">{label}</span>
    <input class="inp num" type="text" inputmode="decimal" autocomplete="off" {id} value={value ?? ''} oninput={(e) => (value = e.currentTarget.value.trim() === '' ? null : e.currentTarget.value)} />
    {#if form.unit}<span>{unitText(form.unit)}</span>{/if}
  </label>
{:else}
  <label>
    <span class="sr">{label}</span>
    <input class="inp ab-txt" type="text" maxlength="500" {id} value={value ?? ''} oninput={(e) => (value = e.currentTarget.value)} />
  </label>
  {#each links as g (g.kind)}
    <div class="ab-links" role="group" aria-label={g.label} data-links={g.kind}>
      <small>{g.label}</small>
      {#each g.items as item (item)}
        <button type="button" class="ab-link" onclick={() => (value = withLink(value, item))}>{item}</button>
      {/each}
    </div>
  {/each}
{/if}
{#if form.note}
  <label class="ab-note">
    <span class="sr">{t('A sentence (if you like)')}</span>
    <input class="inp ab-txt" type="text" maxlength="500" placeholder={t('A sentence (if you like)')} bind:value={note} />
  </label>
{/if}

<style>
  .ab-hint {
    margin: 0 0 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ab-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
  }
  .ab-links small {
    flex: 0 0 100%;
    color: var(--ink-3);
    font-size: var(--fs-label);
  }
  .ab-link {
    max-width: 100%;
    min-height: 36px;
    padding: 4px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.2 var(--font-body);
    overflow-wrap: break-word;
    text-align: left;
    cursor: pointer;
  }
  .ab-five {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    max-width: 560px;
  }
  .ab-five button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    min-height: var(--row-m);
    padding: 4px 2px;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.15 var(--font-body);
    text-align: center;
    overflow-wrap: break-word;
    hyphens: auto;
    cursor: pointer;
  }
  .ab-five button.yd {
    border-style: dashed;
  }
  /* very small phone (320 px): five buttons in one row would be cut («Schlecht», «Eher schlecht») or too narrow to hit;
     so three on the first row and two on the second, in the order of the scale, every one at least 44 px wide */
  @media (max-width: 359px) {
    .ab-five {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
    .ab-five button {
      grid-column: span 2;
    }
    .ab-five button:nth-child(n + 4) {
      grid-column: span 3;
    }
  }
  .ab-five small {
    color: var(--ink-3);
    font-weight: 400;
    font-size: var(--fs-label);
  }
  .ab-five button[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--paper);
  }
  .ab-five button[aria-pressed='true'] small {
    color: inherit;
  }
  /* big answers with a face (the round of the day card): the whole width, white on the tinted field, no outline */
  .ab-five.fc {
    max-width: none;
    gap: 10px;
  }
  .ab-five.fc button {
    gap: 6px;
    min-height: calc(var(--row-m) + 28px);
    padding: 10px 2px;
    border-color: transparent;
    background: var(--paper);
    box-shadow: var(--shadow-1);
  }
  .ab-five.fc button :global(svg) {
    flex: none;
    color: var(--ink-2);
  }
  .ab-five.fc button.yd {
    border: 1px dashed var(--ink-3);
  }
  .ab-five.fc button[aria-pressed='true'] :global(svg) {
    color: inherit;
  }
  /* phone: five words in one row fit only in the small size (before, «Schlecht» touched the edge of its button) */
  @media (max-width: 520px) {
    .ab-five.fc {
      gap: 6px;
    }
    .ab-five:not(:has(.num)) button {
      font-size: var(--fs-tiny);
      hyphens: none;
      overflow-wrap: normal;
    }
  }
  .ab-ends {
    display: flex;
    justify-content: space-between;
    grid-column: 1 / -1;
    gap: 12px;
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ab-ends span {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .ab-ends span:last-child {
    text-align: end;
  }
  .ab-note {
    display: block;
    margin-top: 8px;
  }
</style>
