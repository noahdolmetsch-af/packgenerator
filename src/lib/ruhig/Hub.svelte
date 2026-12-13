<script>
  /**
   * Paket C «Ruhig und persönlich» (Noah 24.10.2026, 996 Ideen «5a»), seit dem Navigationstest 13.12.2026 (Vorschlag 5,
   * Noah «2b» 13.12.2026 14:41, `docs/decisions/ruhig-erinnerungen-eine-seite.md`) EINE Seite: zehn Klappzeilen statt zehn Unterseiten.
   * Eine Zeile öffnet ihren Teil an Ort und Stelle (Inhalt wird erst beim Öffnen geladen). Die alten Adressen
   * #/me/ruhig/<key>?open=<teil> bleiben gültig: sie öffnen diese Seite mit der passenden Zeile offen (und scrollen hin).
   * Ohne Zeile in der Adresse steht «Weniger App für den Moment» offen, die vier einfachen Schalter sind dort gleich zu sehen.
   */
  import { tick } from 'svelte';
  import { Leaf, FlaskConical, Search, Mail, Heart, Award, Share2, Ruler, MessageCircle, EyeOff } from '@lucide/svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { t } from '../i18n.svelte.js';
  import { SUBS, subKeyOf } from './subs.js';

  let { hash = '' } = $props();
  const ICON = { leaf: Leaf, flask: FlaskConical, search: Search, mail: Mail, heart: Heart, award: Award, share: Share2, ruler: Ruler, message: MessageCircle, eyeoff: EyeOff };
  const LOAD = {
    weniger: () => import('./Weniger.svelte'),
    versuche: () => import('./Versuche.svelte'),
    herkunft: () => import('./Herkunft.svelte'),
    spaeter: () => import('./Spaeter.svelte'),
    bedeutung: () => import('./Bedeutung.svelte'),
    koennen: () => import('./Koennen.svelte'),
    teilen: () => import('./Teilen.svelte'),
    zahlen: () => import('./Zahlen.svelte'),
    belege: () => import('./Belege.svelte'),
    aus: () => import('./Aus.svelte'), // Einzelideen 33 und 36
  };
  const named = subKeyOf(hash);
  const first = named || 'weniger';
  let opened = $state({ [first]: true });
  let box = $state(null);
  // an old address names its row: the page scrolls to it once it stands
  $effect(() => {
    if (!named || !box) return;
    tick().then(() => box?.querySelector(`[data-ruhig-row="${named}"]`)?.scrollIntoView({ block: 'start' }));
  });
</script>

<div class="card rh-hub" data-ruhig-hub bind:this={box}>
  {#each SUBS as s (s.key)}
    {@const Icon = ICON[s.icon]}
    <details class="rh-row" data-ruhig-row={s.key} open={!!opened[s.key]} ontoggle={(e) => (opened[s.key] = e.currentTarget.open)}>
      <KlappZeile data-sub={s.key}>
        <span class="rh-ic"><Icon size={18} aria-hidden="true" /></span>
        <span class="rh-t"><b>{t(s.title)}</b><small>{t(s.sub)}</small></span>
      </KlappZeile>
      {#if opened[s.key]}
        <div class="rh-in" data-ruhig-part={s.key}>
          {#await LOAD[s.key]() then m}<m.default {hash} />{/await}
        </div>
      {/if}
    </details>
  {/each}
</div>

<style>
  .rh-hub {
    padding: 4px var(--sp-4);
  }
  .rh-row + .rh-row {
    border-top: 1px solid var(--line);
  }
  .rh-row > :global(summary) {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    min-height: var(--row);
  }
  .rh-row > :global(summary .m) {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
  }
  .rh-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .rh-t {
    flex: 1;
    min-width: 0;
  }
  .rh-t b {
    display: block;
    font-weight: 600;
  }
  .rh-row .rh-t small {
    display: block;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .rh-in {
    padding: 4px 0 var(--sp-4);
  }
</style>
