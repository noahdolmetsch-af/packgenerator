<script>
  /*
   * «In Worten erklären» (Noah «4b» 19.12.2026): one quiet button under the results. On a tap the AI on
   * this device («KI im Gerät», loaded in Ich › Darstellung › Bedienung) writes two or three sentences from
   * what the search found: the app's answer and the first hits. Nothing leaves the device; only on a tap,
   * because a small model on a phone needs a few seconds. Switch: Ich › Suche.
   */
  import { Cpu } from '@lucide/svelte';
  import { t, isDe } from '../i18n.svelte.js';
  import { canRunLocal } from '../localai/models.js';
  import { askModel } from '../localai/engine.js';
  import { local, refreshLocal } from '../localai/localai.svelte.js';
  import { explainChat } from './erklaeren.js';

  let { q = '', lines = [] } = $props();
  const able = canRunLocal();
  if (able && !local.checked) refreshLocal();

  const shown = $derived(able && local.ready && q.trim().length >= 3 && lines.length > 0);
  let busy = $state(false);
  let pct = $state(null);
  let text = $state('');
  let fail = $state(false);
  let asked = $state('');

  async function explain() {
    if (busy) return;
    const question = q.trim();
    asked = question;
    busy = true;
    fail = false;
    text = '';
    pct = null;
    try {
      const r = await askModel(local.model, explainChat(question, lines, { de: isDe() }), { max: 140, onText: (s) => q.trim() === question && (text = s), onprogress: (p) => (pct = p) });
      if (q.trim() === question) text = r.text;
    } catch {
      if (q.trim() === question) fail = true;
    } finally {
      busy = false;
      pct = null;
    }
  }
</script>

{#if shown}
  <div class="ex" data-search-explain>
    {#if asked !== q.trim() || (!busy && !text && !fail)}
      <button type="button" class="btn sm" onclick={explain} data-search-explain-go><Cpu size={16} aria-hidden="true" />{t('Explain in words')}</button>
      <span class="ex-note">{t('The AI on this device sums up what was found; nothing leaves the device.')}</span>
    {:else}
      <div class="ex-ans" role="status">
        {#if busy && !text}{pct != null && pct < 100 ? t('Loading the AI: {p} %', { p: pct }) : t('The AI is thinking …')}
        {:else if fail}{t('No answer this time. Try again later.')}
        {:else}
          <p class="ex-from">{t('AI on this device (small; check what matters)')}</p>
          <p class="ex-a">{text}</p>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .ex {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 8px 12px;
  }
  .ex .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .ex-note {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .ex-ans {
    flex: 1 1 100%;
    padding: 10px 12px;
    border-radius: var(--r-3);
    background: var(--paper-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .ex-from {
    margin: 0 0 4px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .ex-a {
    margin: 0;
    white-space: pre-wrap;
    color: var(--ink);
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
</style>
