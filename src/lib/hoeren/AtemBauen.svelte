<script>
  /**
   * «Eigene Atemübung bauen» (Noah 20.12.2026 «5a»): a small form inside the list «Breathing» on Hören › Exercises. A name, the seconds of
   * in · hold · out · hold (− and +), the minutes; one line says how long a round is. «Save» keeps it in the settings of Hören (atem.js) and
   * it shows in the list with «Start» like the others; «Cancel» leaves everything as it was. The same form changes one (⋯ › Change).
   */
  import { Minus, Plus, Check } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Btn from '../ui/Btn.svelte';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { PHASES, OWN_MINUTES, OWN_DEFAULT, NAME_MAX, rhythmOf, minutesOf, roundOf } from './atem.js';

  let { start = null, onsave, oncancel } = $props();

  // svelte-ignore state_referenced_locally
  const from = start ?? OWN_DEFAULT;
  let name = $state(from.name ?? '');
  let breath = $state(rhythmOf(from.breath));
  let min = $state(minutesOf(from.min));
  let tried = $state(false);
  let field;

  $effect(() => {
    field?.focus();
  });
  const round = $derived(roundOf(breath));
  const rounds = $derived(Math.max(1, Math.floor((min * 60) / (round || 1))));
  const minOptions = $derived([...new Set([...OWN_MINUTES, min])].sort((a, b) => a - b).map((m) => ({ value: m, label: t('{n} min', { n: m }) })));

  function step(i, d) {
    const p = PHASES[i];
    breath = breath.map((x, j) => (j === i ? Math.min(p.max, Math.max(p.min, x + d)) : x));
  }
  function save(ev) {
    ev?.preventDefault();
    tried = true;
    if (!name.trim()) return field?.focus();
    onsave({ id: start?.id ?? '', name: name.trim(), breath: [...breath], min });
  }
</script>

<form class="bau" onsubmit={save} aria-labelledby="ab-h" data-atem-bauen>
  <h3 id="ab-h">{start?.id ? t('Change your breathing exercise') : t('Your own breathing exercise')}</h3>
  <label class="nm">
    <span>{t('Name')}</span>
    <input bind:this={field} bind:value={name} maxlength={NAME_MAX} placeholder={t('e.g. Before the race')} aria-invalid={tried && !name.trim()} enterkeyhint="done" data-atem-name />
  </label>
  {#if tried && !name.trim()}<p class="bad" role="alert">{t('Give it a name, so you find it again.')}</p>{/if}

  <div class="ph">
    {#each PHASES as p, i (p.key)}
      <div class="st" data-atem-phase={p.key}>
        <span class="lb">{t(p.label)}</span>
        <span class="ctl">
          <button type="button" class="pm" onclick={() => step(i, -1)} disabled={breath[i] <= p.min} aria-label={t('{what}: one second less', { what: t(p.label) })}><Minus size={16} aria-hidden="true" /></button>
          <b class="num" aria-live="polite" data-atem-sec>{t('{n} s', { n: breath[i] })}</b>
          <button type="button" class="pm" onclick={() => step(i, 1)} disabled={breath[i] >= p.max} aria-label={t('{what}: one second more', { what: t(p.label) })}><Plus size={16} aria-hidden="true" /></button>
        </span>
      </div>
    {/each}
  </div>

  <div class="len">
    <span class="lb" id="ab-len">{t('How long')}</span>
    <ChipChoice options={minOptions} bind:value={min} aria-labelledby="ab-len" data-atem-minutes />
  </div>
  <p class="sum" data-atem-sum>{t('One round takes {s} s, that makes about {n} in {m} min.', { s: round, n: rounds, m: min })}</p>

  <div class="acts">
    <Btn kind="hi" type="submit" icon={Check} label={t('Save')} explain={t('Keeps the exercise in the list «Breathing»')} data-atem-save />
    <Btn kind="quiet" label={t('Cancel')} explain={t('Leaves everything as it was')} onclick={oncancel} />
  </div>
</form>

<style>
  .bau {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3);
  }
  h3 {
    margin: 0;
    font-size: var(--fs-body);
  }
  .nm {
    display: grid;
    gap: var(--sp-1);
  }
  .nm span,
  .lb,
  .sum {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nm input {
    min-height: var(--tap);
    max-width: var(--w-text);
  }
  .bad {
    margin: 0;
    color: var(--danger, var(--brand));
    font-size: var(--fs-small);
  }
  .ph {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: var(--sp-2);
  }
  .st {
    display: grid;
    gap: var(--sp-1);
  }
  .ctl {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
  }
  .ctl b {
    min-width: 4.5ch;
    text-align: center;
    white-space: nowrap;
  }
  .pm {
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 1px solid var(--line);
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  .pm:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .len {
    display: grid;
    gap: var(--sp-1);
  }
  .sum {
    margin: 0;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
</style>
