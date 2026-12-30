// Noah 26.10.2026 «1a»: the browser tests on GitHub run in the official Playwright image instead of
// installing Chromium each time. The image must have the same version as @playwright/test, or the
// tests would look for a browser the image does not have. When Playwright is updated, update the
// image tag in .github/workflows/deploy.yml and volle-pruefung.yml too.
// Noah 27.10.2026 «1a 2a»: pull requests run the phone tests and the Wächter on the computer (deploy.yml),
// main goes online right after the build, and the rest runs at night (volle-pruefung.yml).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const read = (f) => readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), 'utf8');
const files = { 'deploy.yml': read('deploy.yml'), 'volle-pruefung.yml': read('volle-pruefung.yml') };
const tagsOf = (s) => [...s.matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g)].map((m) => m[1]);

describe('CI Playwright image', () => {
  const want = (pkg.devDependencies?.['@playwright/test'] ?? pkg.dependencies?.['@playwright/test']).replace(/^[^\d]*/, '');

  it('the browser jobs use the image', () => {
    expect(tagsOf(files['deploy.yml']).length).toBe(2); // phone parts + Wächter on the computer
    expect(tagsOf(files['volle-pruefung.yml']).length).toBe(3); // browser tests + Gesamttest + Ausprobieren
    for (const s of Object.values(files)) expect(s).not.toContain('playwright install');
  });

  it('every image tag matches @playwright/test', () => {
    for (const [f, s] of Object.entries(files)) for (const tag of tagsOf(s)) expect(tag, `update the image tag in ${f}`).toBe(want);
  });
});

describe('Schnellspur (Weg zu online)', () => {
  const deploy = files['deploy.yml'];

  it('main goes online in one job (one wait for a free computer), and never cancels a running publish', () => {
    const online = deploy.slice(deploy.indexOf('\n  online:'));
    expect(online).toContain("if: github.ref == 'refs/heads/main'");
    expect(online).not.toMatch(/\n    needs:/);
    for (const step of ['npm test', 'npm run build', 'actions/upload-pages-artifact', 'actions/deploy-pages']) expect(online).toContain(step);
    expect(deploy.slice(deploy.indexOf('\njobs:')).match(/\n  [\w-]+:\n/g).map((s) => s.trim())).toEqual(['build:', 'scope:', 'e2e-part:', 'e2e-phone:', 'e2e-desktop:', 'online:']);
    expect(deploy).toContain("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}");
  });

  it('the phone browser tests of a PR run only with the label «ok» (Noah 28.10.2026 «1a»)', () => {
    const job = (name) => deploy.slice(deploy.indexOf(`\n  ${name}:`), deploy.indexOf('\n\n', deploy.indexOf(`\n  ${name}:`)));
    expect(deploy).toContain('types: [opened, synchronize, reopened, labeled]');
    for (const name of ['scope', 'e2e-part', 'e2e-phone']) {
      expect(job(name)).toContain("contains(github.event.pull_request.labels.*.name, 'ok')");
      expect(job(name)).toContain("github.event.label.name == 'ok'");
    }
    // the label run never builds or runs the Wächter again, and never cancels the running code check
    for (const name of ['build', 'e2e-desktop']) expect(job(name)).toContain("github.event.action != 'labeled'");
    expect(deploy).toMatch(/group: pages-\$\{\{ github\.ref \}\}\$\{\{ github\.event\.action == 'labeled'/);
  });

  it('a «Schwer» PR runs everything only with the label «voll», and «e2e (phone)» stays red without it (Noah 24.11.2026 «a»)', () => {
    const job = (name) => deploy.slice(deploy.indexOf(`\n  ${name}:`), deploy.indexOf('\n\n', deploy.indexOf(`\n  ${name}:`)));
    for (const name of ['scope', 'e2e-part', 'e2e-phone']) {
      expect(job(name)).toContain("contains(github.event.pull_request.labels.*.name, 'voll')");
      expect(job(name)).toContain("github.event.label.name == 'voll'");
    }
    // the light scope job gets the label; the gate asks the scope whether the PR is Schwer
    expect(job('scope')).toContain("contains(github.event.pull_request.labels.*.name, 'voll') && '--voll'");
    expect(job('e2e-phone')).toContain('steps.scope.outputs.schwer == \'yes\' && !contains(github.event.pull_request.labels.*.name, \'voll\')');
    expect(job('e2e-phone')).toContain('exit 1');
  });

  it('keeps the check names the branch rule asks for', () => {
    expect(deploy).toContain('name: e2e (phone)');
    expect(deploy).toContain('name: e2e (desktop)');
    expect(deploy).toMatch(/\n  build:\n/);
  });

  it('the full tests run once a night (not after every merge) and report a red one', () => {
    const v = files['volle-pruefung.yml'];
    expect(v).toContain('schedule:');
    expect(v).not.toContain('workflow_run');
    expect(v).toContain('tests/e2e/gesamttest');
    expect(v).toContain('gh issue create');
  });

  it('a red night run names what is red and the PRs merged since the last green run', () => {
    const v = files['volle-pruefung.yml'];
    expect(v).toContain('Name the suspects');
    expect(v).toContain('gh run list --workflow volle-pruefung.yml --status success');
    expect(v).toContain('actions: read');
  });
});

describe('the night run says what is NEW red (Noah 21.11.2026 «d plus b»)', () => {
  const v = files['volle-pruefung.yml'];
  it('every job leaves the names of its failed tests and the report job compares them with the night before', () => {
    expect(v).toContain('rot-e2e-');
    expect(v).toContain('rot-gesamttest-');
    expect(v).toContain('scripts/nacht-vergleich.mjs');
    expect(v).toContain('name: rot-liste');
  });
  it('an issue that is already open gets a comment (a mail) only for something new', () => {
    expect(v).toContain('NEU');
    expect(v).toContain('Nothing new red since the night before');
  });
});

describe('the night run has as many browser parts as it divides the specs into (Noah 21.11.2026 «1a»)', () => {
  const v = files['volle-pruefung.yml'];
  it('the matrix, the --shard=n/N and the number of lists the report expects agree', () => {
    const n = (/shard: \[([\d, ]+)\]\n    steps:/.exec(v)?.[1] ?? '').split(',').length;
    expect(n).toBe(7);
    expect(v).toContain(`--shard=\${{ matrix.shard }}/${n}`);
    // the Gesamttest: phone and computer; since 26.11.2026 six parts (every address of the code is opened at night), its matrix and its --shard=n/N agree
    const gesamt = 6 * 2;
    expect(/shard: \[1, 2, 3, 4, 5, 6\]\n    steps:\n(?:.*\n)*?      - run: npx playwright test tests\/e2e\/gesamttest /.test(v)).toBe(true);
    expect(v).toContain('npx playwright test tests/e2e/gesamttest --project=${{ matrix.project }} --shard=${{ matrix.shard }}/6');
    const ausprobieren = (/shard: \[1, 2, 3\]\n    steps:\n(?:.*\n)*?      - run: npx playwright test tests\/e2e\/ausprobieren\.spec\.js/.test(v) ? 3 : 0) * 2; // phone and computer
    expect(ausprobieren).toBe(6);
    expect(v).toContain(`rot-liste.txt ${n * 2 + gesamt + ausprobieren} >`);
  });
});

describe('Stau-Regel: veraltete Läufe abbrechen, leichte PRs leicht prüfen (Noah 06.12.2026 «a und b»)', () => {
  const deploy = files['deploy.yml'];
  const job = (name) => deploy.slice(deploy.indexOf(`\n  ${name}:`), deploy.indexOf('\n\n', deploy.indexOf(`\n  ${name}:`)));
  it('every phone part has a group per PR and part, a newer push cancels the older run, and a label (also «ok» and «voll») cancels nothing', () => {
    const part = job('e2e-part');
    expect(part).toMatch(/concurrency:\n\s+group: e2e-part-\$\{\{ github\.event\.pull_request\.number \}\}-\$\{\{ matrix\.shard \}\}/);
    // a push cancels the old head's parts; a label (ok, voll) on the same head only waits, else the gate of the cancelled run stays red (Noah 28.12.2026)
    expect(part).toContain("cancel-in-progress: ${{ github.event.action != 'labeled' }}");
    expect(part).not.toContain('cancel-in-progress: true');
    expect(part).toContain("github.event.label.name != 'ok' && github.event.label.name != 'voll'");
  });
  it('a full phone check runs in three parts: the list of parts, the cap of the scope script and --shard=n/N agree (Noah 29.12.2026 «Auf drei Teile»)', () => {
    const scope = job('scope');
    expect(scope).toContain("all) shards='[1,2,3]' ;;");
    expect(scope).toContain('Math.min(3, Math.max(1,');
    expect(job('e2e-part')).toContain('--project=phone --shard=${{ matrix.shard }}/3');
    // the job's own time limit (a computer limit, not a test limit) has room for a full part of about 60 to 80 minutes
    expect(Number(/timeout-minutes: (\d+)\n    # Noah 26.10.2026/.exec(deploy)?.[1])).toBeGreaterThanOrEqual(110);
  });
  it('main and the night run are never cancelled', () => {
    expect(deploy).toContain("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}");
    expect(deploy.slice(deploy.indexOf('\n  online:'))).not.toContain('cancel-in-progress: true');
    for (const f of ['volle-pruefung.yml', 'nacht.yml', 'waechter.yml', 'live.yml']) expect(read(f)).not.toContain('cancel-in-progress: true');
  });
  it('a light job decides what runs; no part starts when there is nothing to run, and the gate counts that as green only for «none»', () => {
    expect(job('scope')).not.toContain('container:');
    expect(job('scope')).toContain('node scripts/ci-scope.mjs');
    expect(job('e2e-part')).toContain("needs.scope.outputs.mode != 'none'");
    expect(job('e2e-part')).toContain("fromJSON(needs.scope.outputs.shards || '[1]')");
    const gate = job('e2e-phone');
    expect(gate).toContain('needs: [scope, e2e-part]');
    expect(gate).toContain('"skipped" && test "${{ needs.scope.outputs.mode }}" = "none"');
  });
});

describe('Probe specs stay out of the CI runs', () => {
  // tests/e2e/tmp-durchklick came onto main with #990 by mistake: 9 probes with 30 to 60 minute timeouts that
  // slowed every phone part. They run only by hand (TMP_DURCHKLICK=1).
  const config = readFileSync(new URL('../playwright.config.js', import.meta.url), 'utf8');
  it('playwright.config.js ignores tmp-durchklick unless TMP_DURCHKLICK is set', () => {
    expect(config).toMatch(/process\.env\.TMP_DURCHKLICK \? \[\] : \['\*\*\/tmp-durchklick\/\*\*'\]/);
  });
  it('no workflow sets TMP_DURCHKLICK', () => {
    for (const s of Object.values(files)) expect(s).not.toContain('TMP_DURCHKLICK');
  });
});

describe('Online-Rot melden (online-rot.yml)', () => {
  // Noah 21.11.2026 «ja»: a red going-online run of main sends a mail at once, a green one closes the issue again.
  const w = read('online-rot.yml');
  it('watches only the finished run of «Build and deploy» on main, never a cancelled one', () => {
    expect(w).toMatch(/workflow_run:\s*\n\s*workflows: \['Build and deploy'\]\s*\n\s*types: \[completed\]\s*\n\s*branches: \[main\]/);
    expect(w).toContain("github.event.workflow_run.event == 'push'");
    expect(w).toContain("conclusion != 'cancelled'");
    expect(readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8')).toMatch(/^name: Build and deploy$/m);
  });
  it('opens or comments on a labelled issue when red, closes it when green, with GITHUB_TOKEN only', () => {
    expect(w).toContain('gh issue create');
    expect(w).toContain('gh issue comment');
    expect(w).toContain('gh issue close');
    expect(w).toMatch(/if: env\.CONCLUSION != 'success'/);
    expect(w).toMatch(/if: env\.CONCLUSION == 'success'/);
    expect(w).toMatch(/issues: write/);
    expect(w).not.toMatch(/secrets\./);
  });
  it('never puts the commit text into the script (it goes through the environment)', () => {
    const scripts = w.split('\n').filter((l) => !/^\s*(#|COMMIT_MESSAGE:)/.test(l)).join('\n');
    expect(scripts).not.toContain('head_commit.message');
    expect(w).toMatch(/COMMIT_MESSAGE: \$\{\{ github\.event\.workflow_run\.head_commit\.message \}\}/);
  });
});

describe('the night run keeps a wobbly list (Noah 21.11.2026 «4»)', () => {
  const v = files['volle-pruefung.yml'];
  it('every job leaves the names of its flaky tests next to the red ones, in the same artifact', () => {
    for (const kind of ['e2e', 'gesamttest', 'ausprobieren']) {
      expect(v).toMatch(new RegExp(`test-summary\\.mjs pw-report\\.json [^\\n]*rot-${kind}-[^\\n]* wackel-${kind}-`));
      expect(v).toMatch(new RegExp(`path: \\|\\n\\s+rot-${kind}-[^\\n]*\\n\\s+wackel-${kind}-`));
    }
  });
  it('the report job counts the nights per test, keeps the list between runs, and opens an issue only for a repeated wobbler', () => {
    expect(v).toContain('scripts/wackel-liste.mjs');
    expect(v).toContain('name: wackel-liste');
    expect(v).toContain('gh run download "$id" -n wackel-liste');
    expect(v).toContain('gh issue create --title \'Wackel-Tests');
    expect(v).toContain('[ "${NEU2:-0}" != "0" ] && gh issue comment'); // a mail only when a test reaches its second night
    expect(v).toContain('gh issue close');
  });
  it('the list does not disturb the comparison of the red ones (it counts only rot-*.txt files)', () => {
    expect(v).toContain('rot-liste.txt 32 >');
    expect(readFileSync(new URL('../scripts/nacht-vergleich.mjs', import.meta.url), 'utf8')).toContain("/^rot-.*\\.txt$/");
  });
});

describe('the night run cuts «Ausprobieren» out of part 1 (24.11.2026, thread «Tests schneller machen»)', () => {
  const v = files['volle-pruefung.yml'];
  it('the 7 parts skip the spec and a job of its own runs it in 3 parts per project', () => {
    expect(v).toContain("E2E_SKIP_AUSPROBIEREN: '1'");
    expect(v).toContain('npx playwright test tests/e2e/ausprobieren.spec.js --project=${{ matrix.project }} --shard=${{ matrix.shard }}/3');
    expect(v).toContain('needs: [e2e-part, gesamttest, ausprobieren]');
  });
  it('the report counts the new job in «red» and in «green again», and the config knows the switch', () => {
    expect(v.match(/needs\.ausprobieren\.result/g).length).toBeGreaterThanOrEqual(5);
    expect(readFileSync(new URL('../playwright.config.js', import.meta.url), 'utf8')).toContain("process.env.E2E_SKIP_AUSPROBIEREN ? ['**/ausprobieren.spec.js']");
  });
  it('no spec limit was raised for it: the spec keeps its 5 minute limit per part', () => {
    expect(readFileSync(new URL('./e2e/ausprobieren.spec.js', import.meta.url), 'utf8')).toContain('test.setTimeout(300_000);');
  });
});

describe('the night run is not lost when GitHub drops its start (01.12.2026)', () => {
  const v = files['volle-pruefung.yml'];
  it('has two safety starts in the morning next to the evening start', () => {
    expect(v).toContain("cron: '17 21 * * *'");
    expect(v).toContain("cron: '47 4 * * *'");
    expect(v).toContain("cron: '47 6 * * *'");
  });
  it('a guard lets a scheduled start through only when no other run started in the last 10 hours, and every job waits for it', () => {
    expect(v).toContain("'10 hours ago'");
    expect(v).toContain("select(.conclusion != \\\"cancelled\\\")");
    for (const j of ['e2e-part', 'gesamttest', 'ausprobieren']) {
      // since 21.12.2026 every part also waits for the shared build, but runs without it (old way) and still only when the guard says go
      expect(new RegExp(`\\n  ${j}:\\n    needs: \\[guard, build\\]\\n(    #[^\\n]*\\n)?    if: \\$\\{\\{ !cancelled\\(\\) && needs\\.guard\\.outputs\\.go == 'true' \\}\\}`).test(v)).toBe(true);
    }
    expect(v).toContain("if: always() && needs.e2e-part.result != 'skipped'"); // no report for a start that was not needed
  });
});

describe('the night run builds the app once (21.12.2026, Noah «b ja»)', () => {
  const v = files['volle-pruefung.yml'];
  const cfg = readFileSync(new URL('../playwright.config.js', import.meta.url), 'utf8');
  it('has a build job after the guard, without the container, that uploads dist for the parts', () => {
    const job = v.slice(v.indexOf('\n  build:\n'), v.indexOf('\n  e2e-part:\n'));
    expect(job).toContain('needs: guard');
    expect(job).toContain("vars.NACHT_EIN_BAU != 'aus'");
    expect(job).toContain('npm run build');
    expect(job).toContain('name: app-dist');
    expect(job).toContain('if-no-files-found: error');
    expect(job).not.toContain('container:');
  });
  it('every part takes the shared build when it is there and builds for itself when not (switch: variable NACHT_EIN_BAU = aus)', () => {
    expect(v.match(/name: app-dist\n\s+path: dist/g).length).toBe(4); // one upload and three downloads
    expect(v.match(/E2E_PREBUILT=1/g).length).toBe(3);
    expect(v.match(/continue-on-error: true/g).length).toBeGreaterThanOrEqual(3);
  });
  it('the config only starts the server when the build is there and keeps its own build and its 480 s otherwise', () => {
    expect(cfg).toContain('process.env.E2E_PREBUILT');
    expect(cfg).toContain('`npm run build && npx vite preview --port ${PORT} --strictPort`');
    expect(cfg).toContain('timeout: 480_000');
  });
});
