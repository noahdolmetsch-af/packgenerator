<script>
  /**
   * «Abenteuer › Erlebt» (Noah 29.11.2026): what you did. The challenges first (the daily goal outdoors and your own goals), one line
   * to «Up next», the card to keep an adventure, the adventure year (kept adventures and the collection wall) and the places to look at
   * all of it (Heatmap, New ground, Sports year, Milestones). Content first: no help block on top, help is the closed line of the page.
   */
  import { liveQuery } from 'dexie';
  import { Rocket, Map as MapIcon, Compass, BarChart3, Trophy, ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import OutdoorCard from '../home/OutdoorCard.svelte';
  import FesthaltenKarte from './FesthaltenKarte.svelte';
  import AbenteuerAlbum from './AbenteuerAlbum.svelte';
  import { ABENTEUER_KEY } from './festhalten.js';

  const today = localDay();
  const valQ = liveQuery(async () => (await db.settings.get(ABENTEUER_KEY))?.value ?? null);
  const value = $derived($valQ ?? null);
  let open = $state(null);
  const LOOK = [
    { href: '#/heatmap', icon: MapIcon, label: 'Heatmap' },
    { href: '#/neuland', icon: Compass, label: 'New ground' },
    { href: '#/auswerten/sportjahr', icon: BarChart3, label: 'Sports year' },
    { href: '#/flow/milestones', icon: Trophy, label: 'Milestones' },
  ];
</script>

<div class="ev" data-abenteuer-erlebt>
  <OutdoorCard {today} />
  <a class="next" href="#/trips/abenteuer/naechstes" data-abenteuer-next><Rocket size={20} aria-hidden="true" /><span><b>{t('Next adventure')}</b> · {t('Go|los')}</span><ChevronRight size={16} aria-hidden="true" /></a>
  <FesthaltenKarte {value} {open} onopened={() => (open = null)} />
  <AbenteuerAlbum {value} onopen={(it) => (open = it)} />
  <section aria-labelledby="ev-look">
    <h2 id="ev-look" class="look">{t('To look at')}</h2>
    <ul class="links">
      {#each LOOK as l (l.href)}
        {@const Icon = l.icon}
        <li><a href={l.href} data-abenteuer-look={l.href}><Icon size={18} aria-hidden="true" /><span>{t(l.label)}</span><ChevronRight size={16} aria-hidden="true" /></a></li>
      {/each}
    </ul>
  </section>
</div>

<style>
  .ev { display: grid; gap: var(--sp-3); min-width: 0; }
  .next { display: flex; gap: 10px; align-items: center; min-height: var(--tap-m); padding: 10px 14px; border-radius: 12px; background: var(--accent-soft); color: var(--accent-ink); text-decoration: none; }
  .next span { flex: 1; min-width: 0; }
  .look { margin: 0 0 var(--sp-2); font-size: var(--fs-sub); color: var(--ink-2); }
  .links { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }
  .links a { display: flex; gap: 10px; align-items: center; min-height: var(--tap-m); padding: 10px 14px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); color: var(--ink); text-decoration: none; }
  .links a span { flex: 1; min-width: 0; }
</style>
