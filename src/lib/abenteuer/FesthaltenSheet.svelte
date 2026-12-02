<script>
  /**
   * «Abenteuer festhalten» (Abenteuer › Erlebt): the window to keep one adventure: name, day, km, a photo, a line and
   * «Would you do it again?». A kept adventure can be changed or deleted here (a question first, then Undo).
   * item: a prefilled draft ({ name, day, km, rideId }) or a kept one (with id); onsave(fields); onremove(item) for a kept one.
   */
  import { backClose } from '../ui/backclose.js';
  import Form from '../ui/Form.svelte';
  import Field from '../ui/Field.svelte';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import DateInput from '../ui/DateInput.svelte';
  import PhotoPick from '../ui/PhotoPick.svelte';
  import { checkAll } from '../ui/formchecks.js';
  import { shrinkImage } from '../photo.js';
  import { t } from '../i18n.svelte.js';
  import { X, Trash2 } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';

  let { item, onsave, onremove = null, onclose } = $props();
  let dialog;
  // svelte-ignore state_referenced_locally
  let name = $state(item.name ?? '');
  // svelte-ignore state_referenced_locally
  let day = $state(item.day ?? '');
  // svelte-ignore state_referenced_locally
  let km = $state(item.km != null ? String(item.km) : '');
  // svelte-ignore state_referenced_locally
  let note = $state(item.note ?? '');
  // svelte-ignore state_referenced_locally
  let again = $state(item.again ?? null);
  // svelte-ignore state_referenced_locally
  let photo = $state(item.photo ?? null);
  let reading = $state(false);
  let photoMsg = $state('');
  let errors = $state({});
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const check = () =>
    checkAll(
      {
        name: [name, { field: t('a name|field'), example: t('Fog sea ride'), required: true, maxLen: 80 }],
        day: [day, { field: t('a day|field'), kind: 'date', required: true }],
        km: [km, { field: t('the km|field'), example: '62', kind: 'number', min: 0, max: 2000 }],
      },
      t,
    );
  async function pickPhoto(file) {
    reading = true;
    try {
      photo = await shrinkImage(file, 900, 0.75);
      photoMsg = '';
    } catch (err) {
      photoMsg = err.message || t('This photo could not be read.');
    } finally {
      reading = false;
    }
  }
  async function save() {
    const k = String(km).replace(',', '.').trim();
    await onsave?.({ name: name.trim(), day, km: k === '' ? null : Number(k), note: note.trim(), again, photo });
    dialog.close();
  }
  async function remove() {
    if (await onremove?.(item)) dialog.close();
  }
</script>

<dialog use:backClose class="sheet vdlg festsheet" bind:this={dialog} {onclose} aria-labelledby="fh-h" data-festhalten-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="fh-h" class="title">{item.id ? t('Your adventure') : t('Keep the adventure')}</h2><p class="vd-sub">{t('Name, a photo and one line. The ride itself stays as it is.')}</p></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <Form {check} bind:errors onsave={save} oncancel={() => dialog.close()} saveLabel={t('Done')}>
    <Field id="fh-name" label={t('Name')} error={errors.name}>
      {#snippet children(f)}<input class="inp" type="text" {...f.attrs} bind:value={name} autocomplete="off" maxlength="80" />{/snippet}
    </Field>
    <div class="two">
      <Field id="fh-day" label={t('Day')} error={errors.day}>
        {#snippet children(f)}<DateInput {...f.attrs} bind:value={day} />{/snippet}
      </Field>
      <Field id="fh-km" label={t('km')} optional example={t('Kept from the ride when there is one.')} error={errors.km}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="decimal" {...f.attrs} bind:value={km} />{/snippet}
      </Field>
    </div>
    <Field id="fh-photo" group label={t('Photo')} optional>
      {#snippet children(f)}
        <div {...f.attrs} class="ph">
          {#if photo}<img src={photo} alt={t('Photo of the adventure')} class="thumb" data-festhalten-photo />{/if}
          <PhotoPick onfile={pickPhoto} busy={reading} has={!!photo} />
          {#if photo}<button type="button" class="btn sm" onclick={() => (photo = null)}>{t('Take the photo away')}</button>{/if}
          {#if photoMsg}<p class="err" role="alert">{photoMsg}</p>{/if}
        </div>
      {/snippet}
    </Field>
    <Field id="fh-note" label={t('One line')} optional example={t('How it felt, what you saw.')}>
      {#snippet children(f)}<textarea class="inp" rows="2" {...f.attrs} bind:value={note} maxlength="400"></textarea>{/snippet}
    </Field>
    <Field id="fh-again" group label={t('Would you do it again?')} optional>
      {#snippet children(f)}<ChipChoice {...f.attrs} options={[{ value: 'yes', label: t('Yes') }, { value: 'other', label: t('Differently') }, { value: 'no', label: t('Rather not') }]} bind:value={again} />{/snippet}
    </Field>
    {#if item.id && onremove}
      <button type="button" class="btn" onclick={remove} data-festhalten-delete><Trash2 size={16} aria-hidden="true" />{t('Delete')}</button>
    {/if}
  </Form>
</dialog>

<style>
  .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(12em, 1fr)); gap: 0 12px; }
  .ph { display: grid; gap: 8px; justify-items: start; }
  .thumb { max-width: 100%; max-height: 180px; border-radius: var(--r-ctl); object-fit: cover; }
  .err { margin: 0; }
</style>
