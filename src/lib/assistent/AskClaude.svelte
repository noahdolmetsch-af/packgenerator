<script>
  /*
   * «Mit Claude besprechen» (Noah 19.10.2026 «1a»): on Packliste, Velo-Pflege and Rückblick one link opens
   * claude.ai with a question about this page, through your own Claude subscription (nothing is paid by
   * the app). The tick «Send what this page shows along» is off each time (Noah «2a»); only with it the
   * page's content (`lines`, a few short lines) goes along. `ask`: the question, already in the app's
   * language.
   */
  import { MessageCircle } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { claudeUrl } from './elsewhere.js';
  import LocalAsk from '../localai/LocalAsk.svelte'; // «KI im Gerät» (Noah 20.10.2026 «5b»)
  import { canRunLocal } from '../localai/models.js';
  import { local } from '../localai/localai.svelte.js';

  let { ask = '', lines = [], name = '' } = $props();
  let withPage = $state(false);
  const clean = $derived(lines.filter(Boolean));
  // the «load the AI once» link lives in the same line as the note, not in a second line below (Noah «5a» 01.01.2027)
  const setup = $derived(canRunLocal() && local.checked && !local.ready && String(ask).trim().length >= 3);
  const href = $derived(claudeUrl(ask, withPage ? clean : []));
</script>

{#if ask}
  <div class="acl" data-ask-claude={name}>
    <a class="btn sm acl-go" {href} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />{t('Talk it through with Claude')}</a>
    <label class="acl-tick"><input type="checkbox" bind:checked={withPage} data-ask-claude-page />{t('Send what this page shows along ({n} lines)', { n: clean.length })}</label>
    <p class="acl-note">{t('Opens claude.ai with your own subscription. The answer comes there.')}{#if setup}{' '}<a href="#/me/look" data-local-setup>{t('Without internet: load the small AI once')}</a>{/if}</p>
    <div class="acl-local"><LocalAsk q={ask} lines={clean} {name} hideSetup /></div>
  </div>
{/if}

<style>
  .acl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: 12px 0;
  }
  .acl-go {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    text-decoration: none;
  }
  .acl-tick {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .acl-local {
    flex: 1 1 100%;
  }
  .acl-note {
    flex: 1 1 100%;
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
</style>
