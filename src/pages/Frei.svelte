<script>
  import Lead from '../lib/ui/Lead.svelte';
  /**
   * Paket T «Freie Zeit» (Noah 19.10.2026, «alle bauen»): Ich › Freie Zeit (#/me/frei) and its eight
   * pages. One entry in App.svelte (the hot file stays small); each page loads on its first visit.
   * «Impulse» also opens at its old address #/flow/impulse; since Noah 21.11.2026 («2a») it stands here, no longer in Auswerten.
   */
  import { ChevronRight, Sparkles, Library, Dices, Moon, Heart, Plane, Tent, Repeat } from '@lucide/svelte';
  import Crumb from '../lib/flow/kit/Crumb.svelte';
  import LazyPage from '../lib/nav/LazyPage.svelte';
  import { PAGES as FREI_PAGES, PAGE_GROUPS, freiPart, pageHref } from '../lib/frei.js';
  import { t } from '../lib/i18n.svelte.js';
  import AreaIntro from '../lib/intro/AreaIntro.svelte'; // «Anleitungen überall»: the guide of this page (lib/guides.js)
  import '../lib/frei/frei.css';

  let { hash = '' } = $props();
  const PARTS = {
    impulse: () => import('../lib/frei/Impulse.svelte'),
    sammlungen: () => import('../lib/frei/Sammlungen.svelte'),
    sammlung: () => import('../lib/frei/Sammlungen.svelte'),
    lust: () => import('../lib/frei/Lust.svelte'),
    abend: () => import('../lib/frei/Abend.svelte'),
    wesentlich: () => import('../lib/frei/Wesentlich.svelte'),
    reise: () => import('../lib/frei/Reise.svelte'),
    nacht: () => import('../lib/frei/Nacht.svelte'),
    naechstes: () => import('../lib/frei/Naechstes.svelte'),
  };
  const ICONS = { sparkles: Sparkles, library: Library, dice: Dices, moon: Moon, heart: Heart, plane: Plane, tent: Tent, repeat: Repeat };
  const part = $derived(freiPart(hash));
</script>

{#if part}
  {#key part}<LazyPage load={PARTS[part]} {hash} />{/key}
{:else}
  <div class="fz" data-page="frei">
    <Crumb path={[{ href: '#/week', label: t('Plan|place') }]} here={t('Free time')} />
    <h1 class="fz-h1" tabindex="-1" data-page-title>{t('Free time')}</h1>
    <p class="fz-intro"><Lead text={t('Ideas for the hours between trips: small adventures, good evenings, things worth keeping. Everything is a suggestion; change it, hide it or add your own.')} /></p>
    <AreaIntro place="frei" />
    {#each PAGE_GROUPS as g (g.key)}
      <h2 class="fz-gh" data-frei-group={g.key}>{t(g.title)}</h2>
      <ul class="fz-box fz-list" aria-label={t(g.title)}>
        {#each g.pages as key (key)}
          {@const p = FREI_PAGES.find((x) => x.key === key)}
          {@const Icon = ICONS[p.icon]}
          <li>
            <a class="fz-row" href={pageHref(p.key)} data-frei-page={p.key}>
              <span class="fz-icon" aria-hidden="true"><Icon size={20} /></span>
              <span class="fz-row-main"><b>{t(p.title)}</b><small>{t(p.sub)}</small></span>
              <ChevronRight size={20} aria-hidden="true" />
            </a>
          </li>
        {/each}
      </ul>
    {/each}
  </div>
{/if}

<style>
  a.fz-row {
    color: var(--ink);
    text-decoration: none;
  }
  .fz-gh {
    margin: 18px 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
    letter-spacing: 0.02em;
  }
</style>
