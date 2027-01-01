<script>
  /**
   * «Meine Werkstatt» (Noah «1a» 01.01.2027): the list of the bike shops at the end of the page Workshop, one closed line. Every shop that
   * stands on a visit is in it (with its visits and what they cost), the ones with details show phone and mail. A row opens the window of
   * the shop; its ⋯ has «Change» and, for a shop with saved details, «Delete» (asks, the visits keep the name, Undo).
   * The order window uses the details: «Call» and the mail to the shop (care/OrderDialog.svelte).
   */
  import { liveQuery } from 'dexie';
  import { Plus, Phone } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { chfText } from '../money.js';
  import { changeSetting } from '../griffdb.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import ShopDialog from './ShopDialog.svelte';
  import { SHOPS_KEY, shopsOf } from './shops.js';

  let { visits = [] } = $props();
  const q = liveQuery(() => db.settings.get(SHOPS_KEY));
  const shops = $derived(shopsOf($q?.value ?? [], visits));
  let editing = $state(undefined); // undefined: closed, null: a new shop, else the shop

  const day = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const sub = (s) => [s.visits ? tn(s.visits, '{n} visit', '{n} visits') : t('no visit yet'), s.chf ? chfText(s.chf) : '', s.last ? t('last {date}', { date: day(s.last) }) : ''].filter(Boolean).join(' · ');

  async function remove(s) {
    const a = await askDelete({
      title: t('Take «{name}» off the list?', { name: s.name }),
      text: t('The visits stay and keep the name of the shop. Phone, mail and address of the shop go. You can bring them back for 8 seconds afterwards.'),
      label: t('Take off'),
    });
    if (a !== 'delete') return;
    const was = $state.snapshot(s.record);
    await deleteWithUndo({
      run: () => changeSetting(SHOPS_KEY, [], (all) => (all ?? []).filter((x) => x.id !== was.id)),
      undo: () => changeSetting(SHOPS_KEY, [], (all) => [...(all ?? []).filter((x) => x.id !== was.id), was]),
      text: t('«{name}» is off the list.', { name: s.name }),
      name: s.name,
      trash: false,
    });
  }
</script>

<details class="card shp" data-shops>
  <KlappZeile data-shops-sum>{t('My bike shops')} <small class="num">{shops.length}</small></KlappZeile>
  {#if shops.length}
    <ul class="srows">
      {#each shops as s (s.key)}
        <li data-shop-row={s.key}>
          <ItemMenu name={s.name} verbs={{ rename: { run: () => (editing = s), explain: 'Name, phone, mail, address' }, ...(s.record ? { remove: () => remove(s) } : {}) }} sheet>
            <button type="button" class="lrow" onclick={() => (editing = s)}>
              <span class="m"><span class="t">{s.name}</span><span class="s">{sub(s)}</span>{#if s.record?.phone || s.record?.email}<span class="s"><Phone size={14} aria-hidden="true" /> {[s.record.phone, s.record.email].filter(Boolean).join(' · ')}</span>{/if}</span>
            </button>
          </ItemMenu>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="quiet">{t('No shop yet. A shop you write on a visit shows up here; here you can add its phone, mail and address.')}</p>
  {/if}
  <p class="add"><button type="button" class="btn sm" onclick={() => (editing = null)} data-shop-add><Plus size={16} aria-hidden="true" />{t('Add a bike shop')}</button></p>
</details>
{#if editing !== undefined}
  <ShopDialog shop={editing} onclose={() => (editing = undefined)} />
{/if}

<style>
  .shp {
    margin: 0 0 24px;
    padding: 4px 16px;
  }
  .srows {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .srows > li {
    border-top: 1px solid var(--line);
  }
  .srows :global(.im) {
    display: flex;
    width: 100%;
  }
  .srows .lrow {
    flex: 1;
    min-width: 0;
    padding: 8px 0;
  }
  .quiet {
    margin: 4px 0 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .add {
    margin: 8px 0 12px;
  }
</style>
