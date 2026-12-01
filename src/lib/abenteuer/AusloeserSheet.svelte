<script>
  /**
   * «Träume mit Auslöser» (Abenteuer › Als Nächstes): the window of one dream's trigger. Every part is a switch: fog under a line,
   * free hours, a free start before a time, a form that is not a rest day. The dream reports (on Heute and on the card) when a day
   * fits all switches that are on. Saved on «Save»; «Take off the trigger» removes it again (Undo).
   * dream: the dream; onsave(ausloeser | null) may be async.
   */
  import { backClose } from '../ui/backclose.js';
  import Form from '../ui/Form.svelte';
  import Field from '../ui/Field.svelte';
  import { checkAll } from '../ui/formchecks.js';
  import { t } from '../i18n.svelte.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';

  let { dream, onsave, onclose } = $props();
  let dialog;
  // svelte-ignore state_referenced_locally
  const a = dream.ausloeser ?? {};
  // svelte-ignore state_referenced_locally
  let nebel = $state(!!a.nebel);
  // svelte-ignore state_referenced_locally
  let unter = $state(String(a.nebelUnter ?? 1000));
  // svelte-ignore state_referenced_locally
  let zeit = $state(Number(a.stunden) > 0);
  // svelte-ignore state_referenced_locally
  let stunden = $state(String(a.stunden ?? 4));
  // svelte-ignore state_referenced_locally
  let licht = $state(!!a.vor);
  // svelte-ignore state_referenced_locally
  let vor = $state(a.vor || '10:00');
  // svelte-ignore state_referenced_locally
  let form = $state(!!a.form);
  let errors = $state({});
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const check = () =>
    checkAll(
      {
        ...(nebel ? { unter: [unter, { field: t('the fog line|field'), example: '1000', kind: 'int', min: 100, max: 3000, required: true }] } : {}),
        ...(zeit ? { stunden: [stunden, { field: t('the hours|field'), example: '4', kind: 'int', min: 1, max: 12, required: true }] } : {}),
        ...(licht ? { vor: [vor, { field: t('a time|field'), example: '10:00', kind: 'choice', required: true }] } : {}),
      },
      t,
    );
  const value = () => ({ nebel, nebelUnter: Number(unter) || 1000, stunden: zeit ? Number(stunden) || 0 : 0, vor: licht ? vor : '', form });
  async function save() {
    const v = value();
    const on = v.nebel || v.stunden > 0 || v.vor || v.form;
    await onsave?.(on ? v : null);
    dialog.close();
  }
  async function off() {
    await onsave?.(null);
    dialog.close();
  }
</script>

<dialog use:backClose class="sheet vdlg ausheet" bind:this={dialog} {onclose} aria-labelledby="au-h" data-ausloeser-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="au-h" class="title">{dream.title}</h2><p class="vd-sub">{t('The dream reports when a day fits everything you switch on. Dry weather is always needed.')}</p></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <Form {check} bind:errors onsave={save} oncancel={() => dialog.close()} saveLabel={t('Save')}>
    <label class="chk" data-au="nebel"><input type="checkbox" bind:checked={nebel} /><span>{t('Fog under a line (a fog sea to ride above)')}</span></label>
    {#if nebel}
      <Field id="au-unter" label={t('Fog top at most (m)')} example={t('1000 is a fog sea you can ride up out of.')} error={errors.unter}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={unter} />{/snippet}
      </Field>
    {/if}
    <label class="chk" data-au="zeit"><input type="checkbox" bind:checked={zeit} /><span>{t('Free hours in the calendar')}</span></label>
    {#if zeit}
      <Field id="au-std" label={t('At least (hours)')} example={t('The free time between sunrise and the lamp counts.')} error={errors.stunden}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={stunden} />{/snippet}
      </Field>
    {/if}
    <label class="chk" data-au="licht"><input type="checkbox" bind:checked={licht} /><span>{t('Free early: the free time starts before a time')}</span></label>
    {#if licht}
      <Field id="au-vor" label={t('Start before')} error={errors.vor}>
        {#snippet children(f)}<input class="inp" type="time" {...f.attrs} bind:value={vor} />{/snippet}
      </Field>
    {/if}
    <label class="chk" data-au="form"><input type="checkbox" bind:checked={form} /><span>{t('My form is no rest day')}</span></label>
    {#if dream.ausloeser}
      <button type="button" class="btn" onclick={off} data-au-off>{t('Take off the trigger')}</button>
    {/if}
  </Form>
</dialog>

<style>
  .chk { display: flex; gap: 10px; align-items: flex-start; min-height: var(--tap); }
  .chk span { overflow-wrap: break-word; min-width: 0; }
</style>
