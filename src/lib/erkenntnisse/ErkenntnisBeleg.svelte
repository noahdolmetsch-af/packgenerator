<script>
  /**
   * «Erkenntniskarten» (P1 Soll-Ist, Noah «3b» 16.12.2026): the one proof line under a finding of Auswerten, the same on Stand
   * (Deine Fragen), Wochenblick, Verlauf and Gut tut: how sure (Sicherheit) and how many days, nights or weeks stand behind it.
   * b: { level, key, vars } from erkenntnis/beleg.js; numbers in vars are formatted here.
   */
  import Sicherheit from '../flow/form/Sicherheit.svelte';
  import { t, num } from '../i18n.svelte.js';

  let { b, level = null } = $props();
  const vars = $derived(Object.fromEntries(Object.entries(b?.vars ?? {}).map(([k, v]) => [k, typeof v === 'number' ? num(v) : v])));
</script>

{#if b}
  <p class="eb" data-beleg={b.level ?? level}>
    {#if b.level ?? level}<Sicherheit level={b.level ?? level} data />{/if}
    <span class="num">{t(b.key, vars)}</span>
  </p>
{/if}

<style>
  .eb {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px var(--sp-2);
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
</style>
