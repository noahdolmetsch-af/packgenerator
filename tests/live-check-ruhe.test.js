// Bereich: Ganze App
// Live-Check calmer (Noah 01.12.2026 «jede rote Meldung kostet Aufmerksamkeit»): only the second red in a row speaks, and a single
// failed answer of GitHub Pages during the first start does not fail the run. No test was loosened: the run stays red on a single slip.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const yml = readFileSync(new URL('../.github/workflows/live.yml', import.meta.url), 'utf8');
const spec = readFileSync(new URL('./e2e/live/live.spec.js', import.meta.url), 'utf8');

describe('Live-Check: only the second red in a row opens an issue', () => {
  it('looks at the run before (finished green or red, not this run) and stays quiet after a green one', () => {
    expect(yml).toContain('gh run list --workflow live.yml');
    expect(yml).toContain('select(.databaseId != $RUN_ID)');
    expect(yml).toContain('select(.conclusion == \\"success\\" or .conclusion == \\"failure\\")');
    expect(yml).toContain('[ -z "$num" ] && [ "$prev" != "failure" ]');
  });
  it('an open issue still gets its comment, and the issue still closes when all is fine again', () => {
    expect(yml).toContain('gh issue comment "$num"');
    expect(yml).toContain('gh issue close');
  });
  it('the test steps are not softened: the playwright step is not continue-on-error and keeps one retry', () => {
    expect(yml).not.toContain('continue-on-error');
    expect(yml).toContain('--retries=1');
  });
});

describe('Live-Check: a failed install is tried again like the next start of a person', () => {
  it('visits again after a not-OK answer when no registration is left, three visits at most, and still demands «active»', () => {
    expect(spec).toContain('visits < 3 && installBad.length > 0');
    expect(spec).toContain("(await registrationState(page)) === 'no registration'");
    expect(spec).toContain('.toBe(true)');
    expect(spec).toContain('timeout: 180_000');
  });
});
