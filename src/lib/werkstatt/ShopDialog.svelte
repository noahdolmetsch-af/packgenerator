<script>
  /**
   * «Meine Werkstatt» (Noah «1a» 01.01.2027): the window of one bike shop: name, phone, mail, address, a note. Phone, mail and map are one tap
   * away. Saving makes the record in the settings list `shops` (werkstatt/shops.js); a new name is also written on the visits that carried
   * the old one, so the visits and the shop stay one thing. Escape and ✕ do not lose what you typed (keepTyped).
   */
  import { db } from '../db.js';
  import { backClose } from '../ui/backclose.js';
  import { keepTyped } from '../ui/keeptyped.js';
  import Btn from '../ui/Btn.svelte';
  import { t } from '../i18n.svelte.js';
  import { changeSetting } from '../griffdb.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { SHOPS_KEY, newShopId, nameKey, telHref, mailHref, mapHref } from './shops.js';
  import '../bikes/velo-dlg.css';
  import '../ui/daumen.css';

  /** shop: { name, record } from shopsOf (record null = only written on visits so far); new: a blank one */
  let { shop = null, onclose } = $props();
  let dialog;
  // svelte-ignore state_referenced_locally
  const start = shop?.record ?? { id: newShopId(), name: shop?.name ?? '', phone: '', email: '', address: '', note: '' };
  // svelte-ignore state_referenced_locally
  let f = $state({ name: start.name ?? '', phone: start.phone ?? '', email: start.email ?? '', address: start.address ?? '', note: start.note ?? '' });
  let msg = $state('');
  let busy = false;

  $effect(() => {
    dialog.showModal();
  });

  async function save(e) {
    e?.preventDefault();
    if (busy) return;
    const name = f.name.trim();
    if (!name) return (msg = t('Give it a name.'));
    busy = true;
    try {
      const was = shop?.name ?? '';
      const rec = { id: start.id, name, phone: f.phone.trim(), email: f.email.trim(), address: f.address.trim(), note: f.note.trim() };
      const renamed = !!was && nameKey(was) !== nameKey(name);
      // another saved shop with this name: two records of one shop would lose details, so say so and stay open
      const all = (await db.settings.get(SHOPS_KEY))?.value ?? [];
      if (all.some((s) => s.id !== rec.id && nameKey(s.name) === nameKey(name))) return (msg = t('You already have a shop with this name.'));
      let moved = [];
      await db.transaction('rw', db.settings, db.visits, async () => {
        await changeSetting(SHOPS_KEY, [], (all) => {
          const list = (all ?? []).filter((s) => s.id !== rec.id && nameKey(s.name) !== nameKey(name));
          return [...list, rec];
        });
        if (renamed) {
          const rows = (await db.visits.toArray()).filter((v) => nameKey(v.shop) === nameKey(was));
          moved = rows.map((v) => ({ id: v.id, shop: v.shop }));
          for (const v of rows) await db.visits.update(v.id, { shop: name });
        }
      });
      dialog.close();
      if (renamed) {
        const before = shop?.record ?? null;
        offerDone(t('«{name}» is the new name of the shop.', { name }), async () => {
          await db.transaction('rw', db.settings, db.visits, async () => {
            await changeSetting(SHOPS_KEY, [], (all) => [...(all ?? []).filter((s) => s.id !== rec.id), ...(before ? [before] : [])]);
            for (const m of moved) await db.visits.update(m.id, { shop: m.shop });
          });
        });
      }
    } catch (err) {
      msg = err.message || t('This could not be saved.');
    } finally {
      busy = false;
    }
  }
</script>

<dialog use:backClose use:keepTyped={'shop:' + start.id} class="sheet" bind:this={dialog} onclose={onclose} aria-labelledby="shop-h" data-shop-dialog>
  <form onsubmit={save}>
    <h2 id="shop-h" class="title">{shop?.name ? shop.name : t('Add a bike shop')}</h2>
    {#if shop?.visits}<p class="hint">{t('{n} visits · the visits carry the name of the shop.', { n: shop.visits })}</p>{/if}
    <label class="field"><span class="flbl">{t('Name of the bike shop')}</span><input class="inp" type="text" bind:value={f.name} autocomplete="off" data-shop-name /></label>
    <label class="field"><span class="flbl">{t('Phone number')}</span><input class="inp" type="tel" inputmode="tel" bind:value={f.phone} autocomplete="off" data-shop-phone /></label>
    <label class="field"><span class="flbl">{t('Mail')}</span><input class="inp" type="email" inputmode="email" bind:value={f.email} autocomplete="off" data-shop-mail /></label>
    <label class="field"><span class="flbl">{t('Address')}</span><input class="inp" type="text" bind:value={f.address} autocomplete="off" data-shop-address /></label>
    <label class="field"><span class="flbl">{t('Note')}</span><textarea class="inp" rows="2" bind:value={f.note} placeholder={t('Opening hours, who to ask for …')} data-shop-note></textarea></label>
    {#if telHref(f.phone) || mailHref(f.email) || mapHref(f.address)}
      <p class="go">
        {#if telHref(f.phone)}<a class="btn btn-link" href={telHref(f.phone)} data-shop-call>{t('Call')}</a>{/if}
        {#if mailHref(f.email)}<a class="btn btn-link" href={mailHref(f.email)} data-shop-write>{t('Write a mail')}</a>{/if}
        {#if mapHref(f.address)}<a class="btn btn-link" href={mapHref(f.address)} target="_blank" rel="noopener noreferrer" data-shop-map>{t('Show on the map')}</a>{/if}
      </p>
    {/if}
    {#if msg}<p class="err" role="alert">{msg}</p>{/if}
    <div class="foot daumen-foot">
      <Btn type="submit" kind="hi" label={t('Save')} />
      <Btn kind="quiet" label={t('Cancel')} onclick={() => dialog.close()} />
    </div>
  </form>
</dialog>

<style>
  .hint {
    margin: 0 0 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 8px 0;
    min-width: 0;
  }
  .flbl {
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    color: var(--ink-3);
  }
  .field .inp {
    width: 100%;
    box-sizing: border-box;
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 8px 0 0;
  }
  .err {
    color: var(--bad);
    font-size: var(--fs-small);
    margin: 8px 0 0;
  }
  .foot {
    display: flex;
    gap: 12px;
    align-items: center;
    margin: 12px 0 4px;
  }
</style>
