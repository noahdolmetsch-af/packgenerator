<script>
  /**
   * «Träume mit Auslöser» (Abenteuer › Als Nächstes): the dreams of Touren › Träume that wait for the right day. A dream with a
   * trigger says whether one of the next days fits (and which), may fit (something is not known yet, e.g. fog beyond the
   * forecast of the air layers) or does not fit now. A tap opens the trigger (AusloeserSheet); a fitting dream can be sent to «Go».
   * dreams: the open dreams; lagen: tageslage() × 7; onlos(dream, lage): «Go» for a dream.
   */
  import { Sparkles, Bell, ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { DREAMS_KEY, storeOf } from '../dreams.js';
  import { t, locale } from '../i18n.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import Empty from '../ui/Empty.svelte';
  import AusloeserSheet from './AusloeserSheet.svelte';
  import { traumState, traumPasst, activeParts } from './passt.js';

  let { dreams = [], lagen = [], onlos = null } = $props();
  let editing = $state(null);
  const fits = $derived(new Map(traumPasst(dreams, lagen).map((x) => [x.dream.id, x])));
  const withTrigger = $derived(dreams.filter((d) => activeParts(d.ausloeser).length));
  const without = $derived(dreams.filter((d) => !activeParts(d.ausloeser).length).slice(0, 3));
  const wd = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', timeZone: 'UTC' });
  const sayFits = (id) => {
    const f = fits.get(id);
    return f ? t('Fits {day}', { day: f.day === lagen[0]?.day ? t('today') : wd(f.day) }) : '';
  };

  async function write(id, ausloeser) {
    const cur = (await db.settings.get(DREAMS_KEY))?.value;
    const st = storeOf(cur);
    const next = { ...st, dreams: st.dreams.map((d) => (d.id !== id ? d : ausloeser ? { ...d, ausloeser } : (({ ausloeser: _a, ...rest }) => rest)(d))) };
    await db.settings.put({ key: DREAMS_KEY, value: next });
    return () => db.settings.put({ key: DREAMS_KEY, value: cur });
  }
  async function save(ausloeser) {
    const d = editing;
    const undo = await write(d.id, ausloeser);
    offerDone(ausloeser ? t('Trigger saved for «{name}».', { name: d.title }) : t('Trigger taken off for «{name}».', { name: d.title }), undo);
  }
</script>

<section class="card pad ta" aria-labelledby="ta-h" data-traum-ausloeser>
  <h2 id="ta-h"><Sparkles size={20} aria-hidden="true" />{t('Dreams with a trigger')}</h2>
  {#if !dreams.length}
    <Empty size="klein" text={t('No dream yet. A dream can wait for fog, free hours or a fresh form and then tell you.')} action={{ label: t('Add a dream'), href: '#/trips/dreams' }} />
  {:else}
    {#if withTrigger.length}
      <ul class="rows">
        {#each withTrigger as d (d.id)}
          {@const st = traumState(d, lagen)}
          <li>
            <button type="button" class="row" onclick={() => (editing = d)} data-ausloeser-row={d.id} data-state={st}>
              <span class="tx"><b>{d.title}</b><small class={st}>{st === 'passt' ? sayFits(d.id) : st === 'moeglich' ? t('May fit: something is not known yet') : t('Does not fit this week')}</small></span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            {#if st === 'passt' && onlos}<button type="button" class="btn sm" onclick={() => onlos(d, fits.get(d.id).lage)} data-ausloeser-go>{t('Go|los')}</button>{/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="hint"><Bell size={16} aria-hidden="true" />{t('None of your dreams has a trigger yet. Pick one and say what it waits for.')}</p>
    {/if}
    {#if without.length}
      <h3>{t('Set a trigger')}</h3>
      <ul class="rows">
        {#each without as d (d.id)}
          <li><button type="button" class="row" onclick={() => (editing = d)} data-ausloeser-set={d.id}><span class="tx"><b>{d.title}</b></span><ChevronRight size={16} aria-hidden="true" /></button></li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>

{#if editing}
  <AusloeserSheet dream={editing} onsave={save} onclose={() => (editing = null)} />
{/if}

<style>
  .pad { padding: var(--sp-3); }
  .ta { display: grid; gap: var(--sp-2); }
  h2 { display: flex; gap: 8px; align-items: center; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  h2 :global(svg) { flex: none; color: var(--accent-ink); }
  h3 { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); color: var(--ink-2); }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .rows li { display: flex; gap: 8px; align-items: center; }
  .row { flex: 1; min-width: 0; min-height: var(--tap); display: flex; align-items: center; gap: 8px; text-align: left; padding: 8px 12px; border: 1px solid var(--line); border-radius: var(--r-ctl); background: var(--card); color: var(--ink); font: inherit; cursor: pointer; }
  .tx { display: grid; flex: 1; min-width: 0; }
  .tx b { overflow-wrap: break-word; }
  .tx small { color: var(--ink-3); }
  .tx small.passt { color: var(--accent-ink); font-weight: 700; }
  .hint { display: flex; gap: 6px; align-items: flex-start; margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
  .hint :global(svg) { flex: none; margin-top: 2px; }
</style>
