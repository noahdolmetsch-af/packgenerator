<script>
  /**
   * Paket C «Ruhig und persönlich» (Noah 24.10.2026, 996 Ideen «5a»), seit dem Navigationstest 13.12.2026 (Vorschlag 5,
   * Noah «2b» 13.12.2026 14:41, `docs/decisions/ruhig-erinnerungen-eine-seite.md`) EINE Seite: zehn Klappzeilen statt zehn Unterseiten.
   * Eine Zeile öffnet ihren Teil an Ort und Stelle (Inhalt wird erst beim Öffnen geladen). Jede Zeile ist ein echter Link auf ihre
   * Adresse #/me/ruhig/<key> (Zurück-Taste, Adresse kopieren und die Tipp-Zählung der App sehen sie); die Adresse bestimmt, welche Zeile
   * offen ist (immer nur eine). Alte Adressen #/me/ruhig/<key>?open=<teil> öffnen die Seite mit der passenden Zeile offen (und scrollen hin).
   * Ohne Zeile in der Adresse steht «Weniger App für den Moment» offen, die vier einfachen Schalter sind dort gleich zu sehen;
   * ein Tipp auf die offene Zeile schliesst sie (#/me/ruhig?zu=1; der Link selbst nennt immer die eigene Adresse).
   */
  import { tick } from 'svelte';
  import { ChevronRight, Leaf, FlaskConical, Search, Mail, Heart, Award, Share2, Ruler, MessageCircle, EyeOff } from '@lucide/svelte';
    import { t } from '../i18n.svelte.js';
  import { SUBS, subKeyOf, subHash, RUHIG_HASH } from './subs.js';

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
  const named = $derived(subKeyOf(hash));
  const current = $derived(named || (/[?&]zu=1(&|$)/.test(hash) ? '' : 'weniger'));
  // the link always names its own address (copy it, open it in a tab); a tap on the OPEN row closes it instead
  function close(e, open) {
    if (!open || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    location.hash = `${RUHIG_HASH}?zu=1`;
  }
  let box = $state(null);
  // a row named in the address: the page scrolls to it once it stands (also when a tap on another row opens it)
  $effect(() => {
    const key = named;
    if (!key || !box) return;
    tick().then(() => box?.querySelector(`[data-ruhig-row="${key}"]`)?.scrollIntoView({ block: 'start' }));
  });
</script>

<div class="card rh-hub" data-ruhig-hub bind:this={box}>
  {#each SUBS as s (s.key)}
    {@const Icon = ICON[s.icon]}
    {@const open = current === s.key}
    <section class="rh-row" data-ruhig-row={s.key} data-open={open}>
      <a class="lrow klapp rh-head" href={subHash(s.key)} aria-expanded={open} data-sub={s.key} onclick={(e) => close(e, open)}>
        <span class="m t">
          <span class="rh-ic"><Icon size={18} aria-hidden="true" /></span>
          <span class="rh-t"><b>{t(s.title)}</b><small>{t(s.sub)}</small></span>
        </span>
        <ChevronRight class="chev" size={16} aria-hidden="true" />
      </a>
      {#if open}
        <div class="rh-in" data-ruhig-part={s.key}>
          {#await LOAD[s.key]() then m}<m.default {hash} />{/await}
        </div>
      {/if}
    </section>
  {/each}
</div>

<style>
  .rh-hub {
    padding: 4px var(--sp-4);
  }
  .rh-row + .rh-row {
    border-top: 1px solid var(--line);
  }
  .rh-row > .rh-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    min-height: var(--row);
  }
  .rh-row > .rh-head[aria-expanded='true'] :global(.chev) {
    transform: rotate(90deg);
  }
  .rh-row > .rh-head :global(.m) {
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
