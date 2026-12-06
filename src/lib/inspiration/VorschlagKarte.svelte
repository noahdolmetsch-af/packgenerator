<script>
  /**
   * «Vorschläge der App» (Noah 05.12.2026 «1a»): one link the app picked, as a card like one of your own links:
   * the theme, the site, the title, one sentence why, «EN» for a page in English, the button to the page, and the two
   * quiet choices «Keep as my link» and «Not for me». Never a photo or a text from the page (vorschlaege.js).
   */
  import { t } from '../i18n.svelte.js';
  import { domainOf } from '../rig.js';
  import { THEME } from './appvorschlaege.js';
  import { ExternalLink } from '@lucide/svelte';

  let { item, onkeep, onhide } = $props();
  const site = $derived(domainOf(item.url));
</script>

<article class="vk" data-vorschlag={item.id} data-lang={item.lang}>
  <div class="vk-top">
    <span class="vk-badge">{t(THEME[item.theme]?.name ?? 'Bikepacking|vs')}</span>
    <span class="vk-site">{site}</span>
    {#if item.lang === 'en'}<span class="vk-en" title={t('Page in English')}>{t('EN|insp')}</span>{/if}
    {#if item.cost === 'part'}<span class="vk-paid">{t('Partly paid')}</span>{/if}
  </div>
  <h3>{t(item.title)}</h3>
  <p class="vk-why">{t(item.why)}</p>
  <div class="vk-acts">
    <a class="btn" href={item.url} target="_blank" rel="noopener noreferrer">{t('Open {site}', { site })}<ExternalLink size={14} aria-hidden="true" /></a>
    <button type="button" class="vk-q" onclick={() => onkeep?.(item)}>{t('Keep as my link')}</button>
    <button type="button" class="vk-q" onclick={() => onhide?.(item)}>{t('Not for me|insp')}</button>
  </div>
</article>

<style>
  .vk {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    padding: 14px 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .vk-top {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    min-width: 0;
  }
  .vk-badge {
    flex: none;
    padding: 2px 8px;
    border-radius: var(--r-1);
    background: var(--hi-soft);
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.5 var(--font-body);
  }
  .vk-site {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .vk-en,
  .vk-paid {
    flex: none;
    padding: 1px 7px;
    border: 1px solid var(--line);
    border-radius: var(--r-1);
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.5 var(--font-body);
  }
  .vk-paid {
    border-color: var(--warn, var(--line));
    background: var(--warn-soft);
  }
  h3 {
    margin: 0;
    font: 600 var(--fs-card) / 1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  .vk-why {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .vk-acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    margin-top: 4px;
  }
  .vk-q {
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
</style>
