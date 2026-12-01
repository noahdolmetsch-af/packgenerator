// Bereich: Aussehen und Bedienung
// The smallest height a button or row must have on this page: the value of --tap (44 px on touch, 36 px with a mouse, Noah «1-5a» 01.12.2026,
// docs/decisions/dichte-mausmodus.md; the square «…» button asks for '--tap-sq', 32 px with a mouse). A spec that checks a tap target asks here instead of writing 44.
export const tapMin = (page, name = '--tap') => page.evaluate((n) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)) || 44, name);
