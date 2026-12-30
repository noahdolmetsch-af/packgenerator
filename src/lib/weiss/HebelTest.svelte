<script>
  /**
   * «Lern-Journal», der Test (Noah «5c» 29.12.2026, Idee 9): under a lever of «Was die App über dich weiss» one of three things:
   * the try runs (link), a finished try with its result (`VersuchErgebnis`, the result stays in «Experiment mit Ende»), or the button
   * «Test it for 14 days». The try is the same as in Zusammenhänge (`startLeverTry`, the same question, so both places find it).
   */
  import { Check, FlaskConical } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { settingQ } from '../ruhig/store.js';
  import { EXP_KEY, expsOf, expState } from '../ruhig/versuche.js';
  import { lastDoneTry } from '../ruhig/nachpruefung.js';
  import { xText, askOfLever } from '../erkenntnisse/words.js';
  import { expMetricOf } from '../erkenntnisse.js';
  import VersuchErgebnis from '../ruhig/VersuchErgebnis.svelte';
  import { startLeverTry } from './hebeltest.js';

  let { x } = $props();
  const today = localDay();
  const expQ = settingQ(EXP_KEY);
  const exps = $derived(expsOf($expQ));
  const v = (n) => num(n);
  const ownName = () => '';
  const q = $derived(askOfLever(t, v, ownName, x));
  const open = $derived(exps.find((e) => e.q === q && ['soon', 'running', 'review'].includes(expState(e, today))));
  const done = $derived(lastDoneTry(exps, q, today));
  let started = $state(false);
  async function start() {
    if (open) return;
    started = await startLeverTry({ q, change: t('Aim for: {x}', { x: xText(t, v, ownName, x.x, x.cut) }), today, metric: expMetricOf(x.y) });
  }
</script>

<div class="ht" data-weiss-test={x.id}>
  {#if open || started}
    <p class="tried" data-try-running><Check size={16} aria-hidden="true" /><span>{t('Your try runs.')} <a href="#/me/ruhig/versuche">{t('Open the try')}</a></span></p>
  {:else if done}
    <VersuchErgebnis e={done} />
  {:else}
    <button type="button" class="btn sm" onclick={start} data-try-start><FlaskConical size={14} aria-hidden="true" /> {t('Test it for 14 days')}</button>
  {/if}
</div>

<style>
  .ht {
    margin-top: 8px;
  }
  .tried {
    display: flex;
    gap: 6px;
    align-items: center;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
