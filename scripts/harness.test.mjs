#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const GUARD_SCRIPT = path.join(__dirname, 'pre_tool_guard.mjs');
const LINT_SCRIPT = path.join(__dirname, 'workflow_lint.mjs');
const INSTALL_SCRIPT = path.join(REPO_ROOT, 'install.mjs');

function runGuard(payload, extraEnv = {}) {
  const res = spawnSync(process.execPath, [GUARD_SCRIPT], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv },
  });
  assert.equal(res.status, 0, `Guard exited ${res.status}: ${res.stderr}`);
  return JSON.parse(res.stdout.trim());
}

function makeTempRepo({ activeBodySize = 200, dmiBodySize = 200, readme = '# Test Repo\n' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cec-harness-test-'));
  fs.writeFileSync(path.join(dir, 'AGENTS.template.md'), '# Agents\n- Keep lean.\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'mcp_config.example.json'), JSON.stringify({ mcpServers: {} }, null, 2), 'utf8');
  fs.writeFileSync(path.join(dir, 'mcp_config.profiles.example.json'), JSON.stringify({ servers: {}, profiles: {} }, null, 2), 'utf8');
  fs.writeFileSync(path.join(dir, 'README.md'), readme, 'utf8');

  const activeDir = path.join(dir, 'skills', 'demo-active');
  fs.mkdirSync(activeDir, { recursive: true });
  const activeHead = '---\nname: demo-active\ndescription: Synthetic active skill for linter testing.\nlicense: MIT\n---\n\n# Demo Active\n';
  const activePad = activeBodySize > activeHead.length ? 'a'.repeat(activeBodySize - activeHead.length) : '';
  fs.writeFileSync(path.join(activeDir, 'SKILL.md'), activeHead + activePad, 'utf8');

  const dmiDir = path.join(dir, 'skills', 'demo-dmi');
  fs.mkdirSync(dmiDir, { recursive: true });
  const dmiHead = '---\nname: demo-dmi\ndescription: Synthetic DMI skill for linter testing.\ndisable-model-invocation: true\nlicense: MIT\n---\n\n# Demo DMI\n';
  const dmiPad = dmiBodySize > dmiHead.length ? 'b'.repeat(dmiBodySize - dmiHead.length) : '';
  fs.writeFileSync(path.join(dmiDir, 'SKILL.md'), dmiHead + dmiPad, 'utf8');

  return dir;
}

function runLint(rootDir) {
  const res = spawnSync(process.execPath, [LINT_SCRIPT, '--root', rootDir], {
    encoding: 'utf8',
  });
  return {
    status: res.status,
    json: JSON.parse(res.stdout.trim()),
    stderr: res.stderr,
  };
}

// ---------------------------------------------------------------------------
// 1. pre_tool_guard.mjs tests
// ---------------------------------------------------------------------------

test('pre_tool_guard allows multi-statement PowerShell when rg and node_modules are separate statements', () => {
  const cmd = [
    'rg -n "version" "skills/diagram-design/SKILL.md" "skills/impeccable/SKILL.md" | Select-Object -First 10;',
    '$pkg = "C:\\vendor\\npm\\node_modules\\codebase-memory-mcp\\package.json";',
    'if (Test-Path $pkg) { Get-Content $pkg -Raw }',
  ].join('\n');
  const out = runGuard({ toolCall: { name: 'run_command', args: { CommandLine: cmd } } });
  assert.equal(out.decision, 'allow');
});

test('pre_tool_guard blocks single-statement rg scanning node_modules without exclusion glob', () => {
  const out = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'rg -n "token" ./node_modules/pkg' } },
  });
  assert.equal(out.decision, 'deny');
  assert.match(out.reason, /Scan Scope Guard/i);
});

test('pre_tool_guard allows rg when --glob "!node_modules" is provided', () => {
  const out = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'rg -n "token" --glob "!node_modules" ./node_modules/pkg' } },
  });
  assert.equal(out.decision, 'allow');
});

test('pre_tool_guard blocks PowerShell 5.1 python -c escaped quotes', () => {
  const out = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'python -c "print(\\"hello\\")"' } },
  });
  assert.equal(out.decision, 'deny');
  assert.match(out.reason, /PowerShell 5\.1 Guard/i);
});

test('pre_tool_guard blocks unbounded Get-ChildItem -Recurse on AppData but allows with -Depth', () => {
  const blocked = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'Get-ChildItem "C:\\Users\\example\\AppData" -Recurse' } },
  });
  assert.equal(blocked.decision, 'deny');

  const allowed = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'Get-ChildItem "C:\\Users\\example\\AppData" -Recurse -Depth 1' } },
  });
  assert.equal(allowed.decision, 'allow');
});

test('pre_tool_guard blocks destructive SQL even when piped across statements', () => {
  const out = runGuard({
    toolCall: { name: 'run_command', args: { CommandLine: 'echo "DROP TABLE accounts;" | psql -d prod' } },
  });
  assert.equal(out.decision, 'deny');
  assert.match(out.reason, /Non-Destructive Data Guard/i);
});

test('pre_tool_guard blocks write_file inside CEC_READONLY_DIRS', () => {
  const roDir = path.join(os.tmpdir(), 'cec-ro-guard-test');
  const out = runGuard(
    { toolCall: { name: 'write_file', args: { Path: path.join(roDir, 'secret.txt') } } },
    { CEC_READONLY_DIRS: roDir }
  );
  assert.equal(out.decision, 'deny');
  assert.match(out.reason, /Read-Only Directory Guard/i);
});

// ---------------------------------------------------------------------------
// 2. workflow_lint.mjs tests (body byte budgets + README relative link drift)
// ---------------------------------------------------------------------------

test('workflow_lint warns when active SKILL.md exceeds 10240 bytes but stays <= 14336 bytes', () => {
  const dir = makeTempRepo({ activeBodySize: 11000 });
  try {
    const res = runLint(dir);
    assert.equal(res.status, 0);
    assert.equal(res.json.status, 'PASS');
    assert.ok(res.json.warnings.some((w) => /demo-active.*> 10240/.test(w)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('workflow_lint fails when active SKILL.md exceeds 14336 bytes', () => {
  const dir = makeTempRepo({ activeBodySize: 15000 });
  try {
    const res = runLint(dir);
    assert.equal(res.status, 1);
    assert.equal(res.json.status, 'FAIL');
    assert.ok(res.json.errors.some((e) => /demo-active.*> 14336/.test(e)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('workflow_lint warns (non-failing) when DMI SKILL.md exceeds 18432 bytes', () => {
  const dir = makeTempRepo({ dmiBodySize: 19500 });
  try {
    const res = runLint(dir);
    assert.equal(res.status, 0);
    assert.equal(res.json.status, 'PASS');
    assert.ok(res.json.warnings.some((w) => /demo-dmi.*> 18432/.test(w)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('workflow_lint detects broken README.md relative links and passes valid ones', () => {
  const brokenDir = makeTempRepo({
    readme: '# Test\nSee [Broken](skills/missing-skill/SKILL.md) and [External](https://example.com).\n',
  });
  const cleanDir = makeTempRepo({
    readme: '# Test\nSee [Active](skills/demo-active/SKILL.md), [Anchor](#top), and [External](https://example.com).\n',
  });
  try {
    const broken = runLint(brokenDir);
    assert.equal(broken.status, 1);
    assert.ok(broken.json.errors.some((e) => /Broken README\.md relative link "skills\/missing-skill\/SKILL\.md"/.test(e)));

    const clean = runLint(cleanDir);
    assert.equal(clean.status, 0);
    assert.equal(clean.json.errors.length, 0);
  } finally {
    fs.rmSync(brokenDir, { recursive: true, force: true });
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 3. install.mjs tests (--dry-run + path-traversal guard)
// ---------------------------------------------------------------------------

test('install.mjs --dry-run previews install without creating target directory', () => {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'cec-install-dry-'));
  const targetDir = path.join(tmpBase, 'skills');
  try {
    const res = spawnSync(process.execPath, [INSTALL_SCRIPT, '--dry-run', '--target', targetDir], {
      encoding: 'utf8',
    });
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /\[DRY-RUN COMPLETE\]/);
    assert.equal(fs.existsSync(targetDir), false);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
});

test('install.mjs supports all named --pack slices and rejects unknown packs', () => {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'cec-install-packs-'));
  const targetDir = path.join(tmpBase, 'skills');
  try {
    for (const pack of ['core', 'ui', 'security', 'browseros-neo', 'active-only', 'all']) {
      const res = spawnSync(process.execPath, [INSTALL_SCRIPT, '--dry-run', '--pack', pack, '--target', targetDir], {
        encoding: 'utf8',
      });
      assert.equal(res.status, 0, `Pack "${pack}" failed: ${res.stderr}`);
      assert.match(res.stdout, new RegExp(`Pack\\s*:\\s*${pack}\\s+\\(\\d+ skills:`));
      assert.match(res.stdout, /\[DRY-RUN COMPLETE\]/);
    }
    const bad = spawnSync(process.execPath, [INSTALL_SCRIPT, '--dry-run', '--pack', 'nonexistent', '--target', targetDir], {
      encoding: 'utf8',
    });
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /Unknown pack/i);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
});

test('install.mjs --uninstall rejects path-traversal skill names in manifest', () => {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'cec-install-trav-'));
  const targetDir = path.join(tmpBase, 'skills');
  const backupDir = path.join(tmpBase, 'backups');
  const victimFile = path.join(tmpBase, 'keep.txt');
  fs.mkdirSync(targetDir, { recursive: true });
  fs.mkdirSync(backupDir, { recursive: true });
  fs.writeFileSync(victimFile, 'do not delete', 'utf8');

  const manifestPath = path.join(backupDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({
    target_dir: targetDir,
    backup_dir: backupDir,
    installed: ['../keep.txt'],
    backed_up: [],
  }), 'utf8');

  try {
    const res = spawnSync(process.execPath, [INSTALL_SCRIPT, '--uninstall', manifestPath], {
      encoding: 'utf8',
    });
    assert.notEqual(res.status, 0, 'Expected non-zero exit on traversal manifest');
    assert.match(res.stderr, /Unsafe skill name|Path escapes/i);
    assert.equal(fs.existsSync(victimFile), true, 'Victim file outside target must remain intact');
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
});
