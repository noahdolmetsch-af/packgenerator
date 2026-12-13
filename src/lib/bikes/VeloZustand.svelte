<script>
  /**
   * «Velo-Karte: Zustand von Kette, Reifen und Bremsen» (Noah «1-5a» 13.12.2026, Idee 3, Leitsatz «wann deine Kette Öl will»):
   * three small chips on the bike card. Each says in a word, not by colour alone, how that part stands:
   * nothing added (in order), «soon» (comes due before the next trip) or «due». The whole row is one link to the care list of the
   * bike, like the pill it replaces. It reads only `bikeCare` (veloart.js zustandOf); a bike with no data gets no chips.
   */
  import { Droplet, CircleDot, Disc3 } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { z, href } = $props();
  const ROWS = $derived([
    { key: 'chain', Icon: Droplet, name: t('Chain|state') },
    { key: 'tyres', Icon: CircleDot, name: t('Tyres|state') },
    { key: 'brakes', Icon: Disc3, name: t('Brakes|state') },
  ]);
  const say = (s) => (s === 'due' ? t('due|state') : s === 'soon' ? t('soon|state') : '');
  const spoken = $derived(ROWS.map((r) => `${r.name}: ${z[r.key] === 'due' ? t('due|state') : z[r.key] === 'soon' ? t('soon|state') : t('in order|state')}`).join(', '));
</script>

<a class="vz" {href} aria-label={spoken} data-card-status data-velo-zustand>
  {#each ROWS as r (r.key)}
    <span class="chip {z[r.key]}" data-part={r.key} data-state={z[r.key]}><r.Icon size={14} strokeWidth={2} aria-hidden="true" />{r.name}{#if z[r.key] !== 'ok'}<span class="w">{say(z[r.key])}</span>{/if}</span>
  {/each}
</a>

<style>
  .vz {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-self: start;
    text-decoration: none;
  }
  /* 44 px tap area around the small chips, without moving the layout (as the pill before) */
  .vz::after {
    content: '';
    position: absolute;
    left: -6px;
    right: -6px;
    top: 50%;
    height: max(100%, 44px);
    transform: translateY(-50%);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px 3px 7px;
    border-radius: var(--r-pill);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    background: var(--accent-soft);
    color: var(--accent);
  }
  .chip.soon {
    background: var(--line);
    color: var(--ink-2);
  }
  .chip.due {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .w {
    font-weight: 500;
  }
</style>
