<script>
  /**
   * The three quick taps on a bike's own page (Noah «5a» 01.01.2027): «Chain lubed», «Bike washed», «Tyres pumped» in ONE row of small
   * chips; a tap writes it for this bike, for today, with Undo. The window «Done on the bike» stays for a value or another day.
   */
  import LinkRow from '../ui/LinkRow.svelte';
  import { t } from '../i18n.svelte.js';
  import { quickJob } from './quick.js';

  let { bikeId } = $props();
  let busy = $state(false);
  async function tap(job) {
    if (busy) return;
    busy = true;
    try {
      await quickJob(job, bikeId);
    } finally {
      busy = false;
    }
  }
</script>

<LinkRow pills class="qr" data-quick-care>
  <button type="button" class="btn btn-link" data-quick-job="chain" onclick={() => tap('chain')}>{t('Chain lubed|job')}</button>
  <button type="button" class="btn btn-link" data-quick-job="wash" onclick={() => tap('wash')}>{t('Bike washed|job')}</button>
  <button type="button" class="btn btn-link" data-quick-job="pressure" onclick={() => tap('pressure')}>{t('Tyres pumped|quick')}</button>
</LinkRow>

<style>
  :global(.linkrow.qr) {
    margin: 0 0 12px;
  }
</style>
