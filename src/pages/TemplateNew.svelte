<script>
  import Crumbs from '../lib/ui/Crumbs.svelte'; // P3b I2a: the full path back
  /**
   * «Ein Editor» (Noah «Ja, so umsetzen» 19.12.2026, `docs/decisions/vorlagen-ein-editor.md`): a new template
   * is only a name and a sport; «Create template» makes it and opens the one page where a template is
   * built and changed (TemplateEdit: building blocks, single items, frame). Before, this page was a
   * 3-step guide with the same questions the template page asks again.
   * The sport is the one of «New trip» (Cycling, Gravel, Cross country, Downhill, Bikepacking, Ski
   * touring, Hiking and your own areas); the template remembers it (`sport`) and packs from its area
   * (`domain`). The list's area switch preselects it (#/pack/templates/new?area=…).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { TEMPLATES_KEY, saveTemplates, blankTemplate, upsert } from '../lib/templates.js';
  import { DOMAIN, BIKEPACKING, lastDomain } from '../lib/domains.js';
  import { sportForArea } from '../lib/sports.js';
  import { kindChoices, kindLabel } from '../lib/tpl/kinds.js';
  import { tplListHref, tplOneHref } from '../lib/tpl/view.js';
  import { t } from '../lib/i18n.svelte.js';

  let { area = null } = $props();

  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const list = $derived($tplQ?.value ?? []);
  const hashNow = location.hash; // opened from «Mitnehmen» (`?von=mitnehmen`): the next page stays in Velos und Material
  const choices = $derived(kindChoices($tripsQ ?? []));

  // svelte-ignore state_referenced_locally
  const first = DOMAIN[area] && DOMAIN[area].trip !== false ? area : lastDomain();
  // A bike area starts with «Cycling» (like «New trip»), another area with its own key.
  // svelte-ignore state_referenced_locally
  let kind = $state(sportForArea(first ?? BIKEPACKING));
  let name = $state('');
  let error = $state('');
  let nameInput = $state();
  $effect(() => nameInput?.focus());

  const choice = $derived(choices.find((c) => c.key === kind) ?? choices[0] ?? null);
  const taken = (n) => list.some((x) => `${x.name}`.toLowerCase() === n.trim().toLowerCase());

  async function create(event) {
    event?.preventDefault();
    const clean = name.trim();
    if (!clean) return (error = t('Give the template a name.'));
    if (taken(clean)) return (error = t('There is already a template "{name}".', { name: clean }));
    if (!choice) return;
    const id = `tpl-${Date.now().toString(36)}`;
    const rec = await db.settings.get(TEMPLATES_KEY);
    await saveTemplates(db, upsert(rec?.value ?? [], { ...blankTemplate({ id, name: clean, domain: choice.area, sport: choice.sport }), updatedAt: new Date().toISOString() }));
    location.hash = tplOneHref(id, hashNow);
  }
</script>

<div class="tn">
  <Crumbs crumbs={[{ label: t('Trips|place'), href: '#/trips' }, { label: t('Templates'), href: tplListHref(hashNow) }]} here={t('New template')} />
  <h1 class="title big">{t('New template')}</h1>
  <form class="form" onsubmit={create}>
    <label class="field"><span class="tnlbl">{t('Name')}</span><input class="inp" bind:this={nameInput} bind:value={name} oninput={() => (error = '')} placeholder={t('e.g. Autumn overnighter')} /></label>
    <div class="field" role="group" aria-labelledby="tn-sport">
      <span class="tnlbl" id="tn-sport">{t('Sport')}</span>
      <div class="chips">
        {#each choices as c (c.key)}<button type="button" class="chip" aria-pressed={c.key === kind} onclick={() => (kind = c.key)}>{kindLabel(c, t)}</button>{/each}
      </div>
    </div>
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    <p class="note">{t('Next you put the template together on one page: building blocks, single items, bike and days.')}</p>
    <div class="sticky"><button type="submit" class="btn hi">{t('Create template')}</button></div>
  </form>
</div>

<style>
  .tn {
    max-width: var(--w-text);
  }
  .big {
    font-size: var(--fs-page);
    line-height: var(--lh-title);
    margin: 4px 0;
  }
  .form {
    display: grid;
    gap: 16px;
    margin-top: 12px;
  }
  .field {
    display: grid;
    gap: 6px;
    border: 0;
    padding: 0;
    margin: 0;
  }
  .tnlbl {
    font-weight: 600;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  /* Impeccable Vorlagen 01.01.2027: the same round chip as «Tourart» on the list (it was a 21 px flat box) */
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .err {
    margin: 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .note {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .sticky {
    position: sticky;
    bottom: calc(76px + env(safe-area-inset-bottom));
    z-index: 4;
    background: var(--ground);
    border-top: 1px solid var(--line);
    padding: 10px 0 12px;
  }
  @media (min-width: 900px) {
    .sticky {
      bottom: 0;
    }
  }
  .sticky .btn.hi {
    width: 100%;
  }
</style>
