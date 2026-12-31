// The line «Keep listening» on Heute (HoerenWeiter.svelte) says whether it is on the page; then the small player pill stays away from Heute, so
// the same episode is not shown twice (Noah 31.12.2026 «a»; «Jede Sache nur einmal» on Heute).
export const weiterHeute = $state({ on: false });
