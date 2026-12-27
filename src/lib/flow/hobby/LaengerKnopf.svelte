<script>
  /**
   * «Länger gesessen?» (Noah 23.12.2026 «1a»): for an hour after the gong a quiet line under the start (Meditation) and on the page after the session. It counts the time
   * since the gong; one tap on «Jetzt aufgestanden» adds exactly that time to the session (minutes and seconds) and asks the watch for the pulse of the whole time again.
   * It shows only for a session the gong saved a short while ago and that has not grown yet; whoever did not sit longer ignores it and it goes by itself.
   */
  import { onMount } from 'svelte';
  import { sitLonger } from '../ui.svelte.js';
  import { canSitLonger, clockOf, MIN_EXTRA_SEC } from '../laenger.js';
  import { t } from '../../i18n.svelte.js';

  let { sess = null } = $props();

  let now = $state(Date.now());
  onMount(() => {
    const id = setInterval(() => (now = Date.now()), 1000);
    return () => clearInterval(id);
  });
  const show = $derived(canSitLonger(sess, now));
  const since = $derived(show ? Math.max(0, Math.round((now - Date.parse(sess.endAt)) / 1000)) : 0);
  let busy = $state(false);
  async function go() {
    busy = true;
    try {
      await sitLonger(sess.id);
    } finally {
      busy = false;
    }
  }
</script>

{#if show}
  <div class="lk" data-laenger>
    <span class="lt"><b>{t('Sat longer?')}</b><small class="num" data-laenger-seit>{t('Since the gong: {time}', { time: clockOf(since) })}</small></span>
    <button type="button" class="lgbtn" onclick={go} disabled={busy || since < MIN_EXTRA_SEC} data-laenger-go>{t('Stood up now')}</button>
  </div>
{/if}

<style>
  .lk {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 8px 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .lt {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .lt small {
    color: var(--ink-2);
  }
  .lgbtn {
    min-height: var(--tap);
  }
</style>
