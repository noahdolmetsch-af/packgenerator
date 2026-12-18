<script>
  /**
   * «Teil per Foto» (Noah 17.12.2026 «1a 2b 3a 4a 5a», docs/decisions/teil-per-foto.md): a new item starts
   * with a photo. The app reads the photo on the device (bar code with the browser's own detector, printed
   * text with tesseract) and only suggests brand, model, item number and category; every field stays
   * editable and only the name is a must. The photo kept on the item is small (about 600 px).
   * Comes up from below on a phone, centred on a computer (shared window «.sheet .vdlg»).
   *
   * items: all items. onsaved(item): after a save (the page says «saved» and opens the category). onplain(): «Without photo» (the normal window).
   * onclose(): the window closed.
   */
  import { Camera, ImagePlus, X, ScanLine, TriangleAlert } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import CameraButton from '../ui/CameraButton.svelte';
  import { db } from '../db.js';
  import { choosable } from '../gear.js';
  import { shrinkImage } from '../photo.js';
  import { FORMATS } from '../tools/barcode.js';
  import { readText } from '../docs/ocr.js';
  import { saveFailed } from '../ui/ask.js';
  import { t, nameOf } from '../i18n.svelte.js';
  import { ITEM_PHOTO_MAX, ITEM_PHOTO_QUALITY, READ_MAX, readLabel, codeOf, suggestCategory, findOwned, nameFrom, fotoItem } from './fototeil.js';
  import '../bikes/velo-dlg.css';

  let { items = [], onsaved, onplain, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });

  const blank = () => ({ name: '', brand: '', model: '', artNo: '', category: '', code: '', mah: '' });
  let photo = $state(null); // the small photo that is kept
  let form = $state(blank());
  let touched = $state({}); // fields the person changed: the reading never overwrites them
  let step = $state('start'); // 'start' | 'form'
  let reading = $state(''); // '' | 'code' | 'text'
  let found = $state({ brand: false, model: false, artNo: false, code: false, mah: false });
  let printedG = $state(null);
  let catWhy = $state('');
  let textRead = $state(true); // false: the text reading was not possible (offline)
  let busy = $state(false);
  let error = $state('');
  let savedName = $state('');
  let run = 0;

  const phone = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const canScan = typeof window !== 'undefined' && 'BarcodeDetector' in window;
  const cats = choosable();
  const owned = $derived(findOwned(form, items));
  const touch = (k) => (touched[k] = true);

  function fill(k, v) {
    if (v == null || v === '' || touched[k] || String(form[k] ?? '').trim()) return;
    form[k] = v;
    found[k] = true;
  }

  async function pick(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    error = '';
    const my = ++run;
    try {
      photo = await shrinkImage(file, ITEM_PHOTO_MAX, ITEM_PHOTO_QUALITY);
    } catch (err) {
      error = err.message;
      return;
    }
    step = 'form';
    found = { brand: false, model: false, artNo: false, code: false, mah: false };
    printedG = null;
    catWhy = '';
    textRead = true;
    // 1) the bar code, from the full photo
    if (canScan) {
      reading = 'code';
      try {
        const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const hits = await new window.BarcodeDetector({ formats: FORMATS }).detect(bmp);
        bmp.close?.();
        if (my !== run) return;
        fill('code', codeOf(hits));
      } catch {
        /* no code in the picture, or the detector failed: the photo is still fine */
      }
    }
    // 2) the printed text, from a bigger copy of the photo (not stored)
    reading = 'text';
    try {
      const big = await shrinkImage(file, READ_MAX, 0.85);
      const text = await readText([big]);
      if (my !== run) return;
      if (!text) textRead = false;
      const r = readLabel(text, items);
      fill('brand', r.brand);
      fill('model', r.model);
      fill('artNo', r.artNo);
      fill('mah', r.mah);
      printedG = r.weightG ?? null;
      fill('name', nameFrom({ brand: form.brand, model: form.model }));
    } catch {
      textRead = false;
    }
    if (my !== run) return;
    reading = '';
    suggest();
  }

  /** The category suggestion: from your other items of the brand, else from the name. Only while the person did not choose. */
  function suggest() {
    if (touched.category) return;
    const s = suggestCategory({ name: form.name, brand: form.brand }, items);
    form.category = s?.category ?? form.category;
    catWhy = s ? s.why : '';
  }

  const whyText = $derived(
    catWhy === 'brand' ? t('Suggestion: your other items of this brand are here.') : catWhy === 'name' || catWhy === 'text' ? t('Suggestion from the name. Change it if it is wrong.') : '',
  );

  async function save(next) {
    if (!form.name.trim()) return (error = t('Please type a name.'));
    busy = true;
    error = '';
    try {
      const all = await db.items.toArray();
      const item = fotoItem({ ...$state.snapshot(form), photo }, all);
      await db.items.add(item);
      await onsaved?.(item);
      if (next) {
        savedName = nameOf(item);
        form = blank();
        touched = {};
        photo = null;
        step = 'start';
        catWhy = '';
      } else dialog.close();
    } catch (err) {
      error = saveFailed(err);
    } finally {
      busy = false;
    }
  }
  function plain() {
    dialog.close();
    onplain?.();
  }
</script>

<dialog use:backClose class="sheet vdlg from-below ft" bind:this={dialog} {onclose} aria-labelledby="ft-h" data-foto-teil>
  <div class="vd-head">
    <div class="vd-t"><h2 id="ft-h"><Camera size={20} aria-hidden="true" />&nbsp;{t('Item from a photo')}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if step === 'start'}
    {#if savedName}<p class="ft-done" role="status" data-foto-done>{t('"{name}" is saved. Next item:', { name: savedName })}</p>{/if}
    <p class="ft-lead">{t('Put the item flat on a plain background and take one photo. The app reads the bar code and the printing on your phone and only suggests. Nothing leaves your phone.')}</p>
    <div class="ft-pick">
      <CameraButton onchange={pick} label="Take photo" />
      <label class="btn sm ft-gal">
        <ImagePlus size={20} aria-hidden="true" />{phone ? t('From gallery') : t('Choose a photo')}<input type="file" accept="image/*" onchange={pick} hidden data-foto-file />
      </label>
    </div>
    {#if error}<p class="ft-err" role="alert">{error}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn" onclick={plain}>{t('Without photo')}</button>
    </div>
  {:else}
    <form onsubmit={(e) => (e.preventDefault(), save(false))} novalidate>
      <div class="ft-top">
        {#if photo}<img class="ft-photo" src={photo} alt={t('Photo of the item')} />{/if}
        <div class="ft-state" aria-live="polite">
          {#if reading === 'code'}<p><ScanLine size={16} aria-hidden="true" />{t('Looking for a bar code …')}</p>
          {:else if reading === 'text'}<p>{t('Reading the printing … the first time this takes a moment.')}</p>
          {:else if found.brand || found.model || found.artNo || found.code || found.mah}<p data-foto-read>{t('Read from the photo: {list}. Check it and change what is wrong.', { list: [found.code && t('bar code'), found.brand && t('brand'), found.model && t('model'), found.artNo && t('item number'), found.mah && t('battery')].filter(Boolean).join(', ') })}</p>
          {:else}<p data-foto-read>{textRead ? t('Nothing could be read from the photo. Type what you know.') : t('The printing could not be read now (no connection the first time). Type what you know.')}</p>{/if}
          <label class="btn sm ft-again">{t('Other photo')}<input type="file" accept="image/*" onchange={pick} hidden /></label>
        </div>
      </div>

      {#if owned.length}
        <div class="ft-dup" role="status" data-foto-dup>
          <TriangleAlert size={16} aria-hidden="true" />
          <span>{t('You may own this already:')} {#each owned as o, n (o.item.id)}{n ? ', ' : ''}<a href={`#/gear?item=${encodeURIComponent(o.item.id)}`} onclick={() => dialog.close()}>{nameOf(o.item)}</a>{/each}</span>
        </div>
      {/if}

      <div class="ft-grid">
        <label class="ft-f wide"><span>{t('Name|item')}</span>
          <input class="inp" bind:value={form.name} oninput={() => (touch('name'), suggest())} autocomplete="off" enterkeyhint="done" data-foto-name /></label>
        <label class="ft-f"><span>{t('Brand')}</span>
          <input class="inp" bind:value={form.brand} oninput={() => (touch('brand'), suggest())} autocomplete="off" data-foto-brand /></label>
        <label class="ft-f"><span>{t('Model / colour')}</span>
          <input class="inp" bind:value={form.model} oninput={() => touch('model')} autocomplete="off" data-foto-model /></label>
        <label class="ft-f"><span>{t('Item number')}</span>
          <input class="inp" bind:value={form.artNo} oninput={() => touch('artNo')} autocomplete="off" data-foto-artno /></label>
        <label class="ft-f"><span>{t('Bar code')}</span>
          <input class="inp" inputmode="numeric" bind:value={form.code} oninput={() => touch('code')} autocomplete="off" /></label>
        <label class="ft-f wide"><span>{t('Category')}</span>
          <select class="sel" bind:value={form.category} onchange={() => ((touched.category = true), (catWhy = ''))} data-foto-cat>
            <option value="">{t('Choose a category')}</option>
            {#each cats as c (c.key)}<option value={c.key}>{t(c.name)}</option>{/each}
          </select>
          {#if whyText}<small data-foto-why>{whyText}</small>{/if}</label>
      </div>
      {#if printedG}<p class="ft-hint">{t('The printing says about {g} g. Weighing is more exact: do that later in «Weigh items».', { g: printedG })}</p>{/if}
      <p class="ft-hint">{t('Only the name is a must. The rest can follow later, for example with «Change several».')}</p>
      {#if error}<p class="ft-err" role="alert">{error}</p>{/if}
      <div class="vd-foot">
        <button type="button" class="btn" disabled={busy} onclick={() => save(true)} data-foto-next>{t('Save, next item')}</button>
        <button type="submit" class="btn hi" disabled={busy} data-foto-save>{t('Save')}</button>
      </div>
    </form>
  {/if}
</dialog>

<style>
  .ft-lead,
  .ft-hint,
  .ft-done {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .ft-done {
    padding: 8px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink);
  }
  .ft-pick {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .ft-gal,
  .ft-again {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .ft-top {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    margin-bottom: 10px;
  }
  .ft-photo {
    flex: none;
    width: 96px;
    height: 96px;
    object-fit: cover;
    border-radius: var(--r-ctl);
    border: 1px solid var(--line);
  }
  .ft-state {
    min-width: 0;
    display: grid;
    gap: 6px;
    justify-items: start;
  }
  .ft-state p {
    margin: 0;
    display: flex;
    gap: 6px;
    align-items: center;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .ft-dup {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0 0 10px;
    padding: 8px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .ft-dup :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .ft-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 8px;
  }
  .ft-f {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .ft-f.wide {
    grid-column: 1 / -1;
  }
  .ft-f span {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .ft-f small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ft-err {
    margin: 0 0 8px;
    color: var(--bad);
  }
  @media (max-width: 430px) {
    .ft-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
