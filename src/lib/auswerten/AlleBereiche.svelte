<script>
  /**
   * «Alle Auswertungen» (Noah «a» 01.12.2026, Vereinfachungen): at the top of Auswerten one line that opens the five areas of everything
   * the app evaluates, each with a few ways in. Nothing is moved; the lines at the end of an evaluation lead back here
   * (MehrInAuswerten.svelte). The list is src/lib/auswerten/alle.js.
   */
  import { ChevronRight } from '@lucide/svelte';
  import CardFold from '../ui/CardFold.svelte';
  import { t } from '../i18n.svelte.js';
  import { areas } from './alle.js';
  import { WAY_ICON } from './alle-symbole.js'; // «Symbole in Alle Auswertungen» (Noah «1-5a» 13.12.2026, Idee 2)

  const list = areas();
</script>

<CardFold id="au:alle" label={t('All analyses')} always>
  <section class="card alle" data-alle-bereiche aria-labelledby="h-alle">
    <h2 id="h-alle">{t('All analyses')}</h2>
    <p class="lead">{t('Everything the app evaluates, in five areas. Nothing is moved: each evaluation stays where you need it.')}</p>
    {#each list as a (a.key)}
      <h3 id={`al-${a.key}`}>{t(a.title)}</h3>
      <ul aria-labelledby={`al-${a.key}`}>
        {#each a.ways as w (w.id)}
          <li><a href={w.href} data-alle-way={w.id}>{#if WAY_ICON[w.id]}{@const Icon = WAY_ICON[w.id]}<span class="wi" aria-hidden="true"><Icon size={16} strokeWidth={2} /></span>{/if}{t(w.title)}<ChevronRight size={16} aria-hidden="true" /></a></li>
        {/each}
      </ul>
    {/each}
  </section>
</CardFold>

<style>
  .alle {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
    margin: 0 0 var(--sp-3);
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  h3 {
    margin: var(--sp-2) 0 0;
    color: var(--ink-3);
    font: 600 var(--fs-label) / 1.3 var(--font-body);
  }
  .lead {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink);
    font: 500 var(--fs-body) / 1.2 var(--font-body);
    text-decoration: none;
  }
  .wi {
    display: inline-flex;
    margin-right: var(--sp-1);
    color: var(--pc);
  }
  a:visited {
    color: var(--ink);
  }
</style>
