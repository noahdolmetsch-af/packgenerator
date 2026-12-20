// «Runden-Zeile» (Noah «3a» 20.12.2026): the line of the open round, shared between the block that draws it (heute/bausteine/RundenZeile.svelte) and the
// single question under the greeting (FrageDesMoments.svelte), which stays away while the line stands. Set by the block, read by `show`.
export const rundenZeile = $state({ line: null });
