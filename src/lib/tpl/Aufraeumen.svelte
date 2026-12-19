<script>
  /**
   * «Aufräumen» (Noah «1-5a» 19.12.2026, Packvorlagen auffindbar): what the app found to tidy in templates and
   * building blocks, one row per step, each done with one tap and undone with «Undo». Items are never deleted.
   * The rules are in aufraeumen.js; this card only shows them. It stands at the end of the page (content first)
   * and only when there is something to tidy.
   */
  import { Sparkles } from '@lucide/svelte';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import { db } from '../db.js';
  import { cleanupFindings, applyFinding } from './aufraeumen.js';
  import { offer } from './toast.svelte.js';
  import { t, tn } from '../i18n.svelte.js';

  let { items = [], setsValue = [], templates = [], trips = [] } = $props();

  const found = $derived(cleanupFindings({ items, setsValue, templates, trips }));
  // what the person typed per row (a name or a description); empty → the suggestion
  let typed = $state({});
  let error = $state({});
  const valueOf = (f) => typed[f.id] ?? (f.kind === 'tplname' || f.kind === 'tpldesc' ? f.suggested : f.name);

  const DONE = {
    name: 'Building block named «{name}».',
    drop: 'Building block «{name}» left out. Its items stay.',
    split: '«{name}» split into its building blocks.',
    merge: 'Templates put together as «{name}».',
    tpldel: 'Template «{name}» deleted.',
    tplname: 'Template renamed to «{name}».',
    tpldesc: 'Description of «{name}» changed.',
  };

  async function go(f) {
    const text = valueOf(f);
    const out = await applyFinding(db, $state.snapshot(f), { name: text });
    if (out.error) {
      error = { ...error, [f.id]: out.error === 'taken' ? t('This name is taken. Choose another one.') : out.error === 'empty' ? t('Give it a name.') : t('This has changed meanwhile.') };
      return;
    }
    error = { ...error, [f.id]: '' };
    const shown = f.kind === 'name' || f.kind === 'merge' || f.kind === 'tplname' ? text : f.name;
    offer(t(DONE[f.kind], { name: shown }), out.snap);
  }

  const why = (f) =>
    f.kind === 'name' ? tn(f.n, 'Only lives on {n} item and shows its technical name. Give it a name:', 'Only lives on {n} items and shows its technical name. Give it a name:')
    : f.kind === 'drop' && f.why === 'temp' ? tn(f.n, 'A temperature kit with {n} item: the weather already brings warm or cool clothes by itself.', 'A temperature kit with {n} items: the weather already brings warm or cool clothes by itself.')
    : f.kind === 'drop' ? t('Looks like a test. Its items stay.')
    : f.kind === 'split' ? t('Holds exactly the blocks {parts}. Templates then take these blocks, with the same items.', { parts: f.parts.map((p) => `«${p.name}»`).join(', ') })
    : f.kind === 'merge' ? t('«{a}» and «{b}» have almost the same items. One stays; trips made from either stay.', { a: f.keepName, b: f.dropName })
    : f.kind === 'tpldel' ? t('Looks like a test. Trips made from it stay.')
    : f.kind === 'tplname' ? t('A technical name. A readable one:')
    : t('The description is in English. Made from the frame, change it as you like:');
  const title = (f) =>
    f.kind === 'name' ? t('Building block without a name') : f.kind === 'drop' || f.kind === 'split' ? `«${f.name}»` : f.kind === 'merge' ? t('Two templates, almost the same') : `«${f.name}»`;
  const label = (f) =>
    ({ name: t('Name|tidy'), drop: t('Leave out|tidy'), split: t('Split|tidy'), merge: t('Put together|tidy'), tpldel: t('Delete|tidy'), tplname: t('Rename|tidy'), tpldesc: t('Take over|tidy') })[f.kind];
  const typing = (f) => ['name', 'merge', 'tplname', 'tpldesc'].includes(f.kind);
</script>

{#if found.length}
  <Section title={t('Tidy up')} sub={tn(found.length, '{n} suggestion · items are never deleted', '{n} suggestions · items are never deleted')} id="tpl-tidy-h">
    <ul class="card slist tidy" data-tidy>
      {#each found as f (f.id)}
        <li class="trow" data-tidy-row={f.id}>
          <span class="sib" aria-hidden="true"><Sparkles size={20} /></span>
          <div class="tm">
            <b>{title(f)}</b>
            {#if f.kind === 'name'}<small class="key">{f.key}</small>{/if}
            {#if f.kind === 'tpldesc'}<small class="old">«{f.note}»</small>{/if}
            <small>{why(f)}</small>
            <form class="tact" onsubmit={(e) => (e.preventDefault(), go(f))}>
              {#if typing(f)}
                <input class="inp" aria-label={f.kind === 'tpldesc' ? t('Description|tidy') : t('Name')} value={valueOf(f)} oninput={(e) => (typed = { ...typed, [f.id]: e.currentTarget.value })} />
              {/if}
              <Btn kind="normal" type="submit" label={label(f)} />
            </form>
            {#if error[f.id]}<p class="err" role="alert">{error[f.id]}</p>{/if}
          </div>
        </li>
      {/each}
    </ul>
  </Section>
{/if}

<style>
  .tidy { list-style: none; margin: 0; padding: 0; }
  .trow { display: flex; gap: var(--sp-3); align-items: flex-start; padding: var(--sp-3) var(--sp-4); border-top: 1px solid var(--line); }
  .trow:first-child { border-top: 0; }
  .tm { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; overflow-wrap: break-word; }
  .tm small { color: var(--ink-2); font-size: var(--fs-small); }
  .tm .key, .tm .old { color: var(--ink-3); }
  .tact { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; margin-top: var(--sp-2); }
  .tact .inp { flex: 1 1 12rem; min-width: 0; }
  .err { margin: 2px 0 0; color: var(--bad); font-size: var(--fs-small); }
</style>
