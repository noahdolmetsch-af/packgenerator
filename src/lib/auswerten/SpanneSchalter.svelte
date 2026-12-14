<script>
  /**
   * The switch «Verlauf» of Auswerten (Noah «5a» 13.12.2026): one switch, the same words on every page (auswerten/spanne.js):
   * 4 Wochen · 3 Monate · 1 Jahr · 2 Jahre, with «7 Tage» in front where a page shows single days. A word never breaks inside its
   * button; on a very narrow phone whole buttons wrap to a second row (the rule of Seg).
   * keys: the spans of the page; by 'key' (w4 …) or 'days' (28 …) is what `value` and `onchange` speak.
   */
  import Seg from '../ui/Seg.svelte';
  import { spannen, SPANNE_KEYS } from './spanne.js';
  import { t } from '../i18n.svelte.js';

  let { value, onchange, keys = SPANNE_KEYS, by = 'key', label = '', labelledby = null, full = false } = $props();
  const options = $derived(spannen(keys).map((s) => ({ key: by === 'days' ? String(s.days) : s.key, name: t(s.name) })));
</script>

<div class="spn" data-spanne>
  <Seg small {full} {options} value={by === 'days' ? String(value) : value} onchange={(k) => onchange?.(by === 'days' ? Number(k) : k)} label={label || (labelledby ? '' : t('Period'))} {labelledby} />
</div>

<style>
  .spn {
    min-width: 0;
    max-width: 100%;
  }
  .spn :global(button) {
    white-space: nowrap;
  }
</style>
