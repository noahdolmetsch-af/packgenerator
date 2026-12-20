<script>
  /**
   * «Hat es geholfen?» (Noah «4b» 19.12.2026, Schritt 2 of «Meditation merkt, wann Ruhe guttut»): the morning after a calm day with a
   * meditation, one short line in the card «Für heute»: Yes / Rather not. The answer goes into the record `ruhe` (ruhe/anlass.js
   * noteHelped) and the app learns from it (ruhe/uebung.js). No meditation that day: no question. Loaded with import() by TagesSatz.svelte.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { toast } from '../flow/ui.svelte.js';
  import { tplName } from '../flow/hobby/words.js';
  import { noteHelped, RUHE_KEY } from './anlass.js';
  import { guidedOf, guidedKey } from './gefuehrt.js';
  import { t, num } from '../i18n.svelte.js';

  /** actId: the meditation; row: yesterday's row of the record; rec: the whole record; onhas(bool): the line shows. */
  let { actId, row, rec, onhas = () => {} } = $props();

  const q = $derived(
    liveQuery(async () => {
      const list = await db.flowSessions.where('day').equals(row.day).filter((s) => s.actId === actId).toArray();
      const s = list.sort((a, b) => (b.min ?? 0) - (a.min ?? 0))[0] ?? null;
      const tpl = s?.tplId ? await db.flowTemplates.get(s.tplId) : null;
      const g = s?.guided ? guidedOf(guidedKey(s.guided)) : null; // a guided exercise of Hören (Schritt 3)
      return s ? { min: Math.round(Number(s.min) || 0), name: tpl ? tplName(tpl) : g ? t(g.name) : '' } : null;
    }),
  );
  const s = $derived($q ?? null);
  $effect(() => onhas(!!s));

  async function answer(v) {
    const before = rec;
    await putSetting(db, RUHE_KEY, noteHelped(rec, row.day, v));
    toast(t('Noted, thanks.'), () => putSetting(db, RUHE_KEY, before));
  }
</script>

{#if s}
  <p class="rf" data-ruhe-frage={row.day}>
    <span class="q">{s.name ? t('Yesterday: «{name}», {min} min of calm. Did it help?', { name: s.name, min: num(s.min) }) : t('Yesterday: {min} min of calm. Did it help?', { min: num(s.min) })}</span>
    <button type="button" class="btn sm" onclick={() => answer('yes')} data-ruhe-helped="yes">{t('Yes|helped')}</button>
    <button type="button" class="btn btn-link" onclick={() => answer('no')} data-ruhe-helped="no">{t('Rather not')}</button>
  </p>
{/if}

<style>
  .rf {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin: 8px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .q {
    flex: 1 1 100%;
  }
</style>
