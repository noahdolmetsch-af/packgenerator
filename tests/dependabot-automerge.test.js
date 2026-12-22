// Bereich: Tests, Regeln und Doku
// Dependabot auto-merge (Noah 22.12.2026 «Dependapot verbessern»): the update merges only after the REAL checks are green.
// A skipped check (the «labeled» runs of deploy.yml skip «build» and «e2e (desktop)» on purpose) is not a green one.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const w = readFileSync(new URL('../.github/workflows/dependabot-automerge.yml', import.meta.url), 'utf8');

describe('Dependabot auto-merge waits for the real checks', () => {
  it('does not turn on GitHub auto-merge (its switch merged PR 2631 on skipped checks, 22.12.2026)', () => {
    expect(w).not.toMatch(/gh pr merge[^\n]*--auto/);
  });
  it('asks the check runs of the head commit and wants a «success» for «build» and «e2e (desktop)»', () => {
    expect(w).toContain('check-runs');
    expect(w).toContain('HEAD_SHA: ${{ github.event.pull_request.head.sha }}');
    expect(w).toContain('.conclusion == "success"');
    expect(w).toContain('ok "build" && ok "e2e (desktop)"');
    expect(w).toMatch(/permissions:[\s\S]*checks: read/);
  });
  it('stops on a red real check, merges only then, and starts deploy.yml on main', () => {
    expect(w).toContain('bad "build" || bad "e2e (desktop)"');
    expect(w).toContain('.conclusion == "failure" or .conclusion == "timed_out"');
    expect(w.indexOf('gh pr merge --merge')).toBeGreaterThan(w.indexOf('ok "build" && ok "e2e (desktop)"'));
    expect(w).toContain('gh workflow run deploy.yml --ref main');
  });
});
