#!/usr/bin/env node
/**
 * Cross-platform transactional installer for cec-harness.
 * - Supports --dry-run, --target <dir>, --pack <core|ui|security|browseros-neo|active-only|all>,
 *   --with-scripts, --force-policy, --uninstall <manifest.json>
 * - Rejects symlinks, Windows junctions, reserved names, and path-traversal escapes
 * - Blocks relaxing a local manual-only (disable-model-invocation: true) skill unless --force-policy
 * - Stages copies into .cec-harness-backups/<stamp>/new/, verifies tree SHA-256 digests,
 *   writes a v2 manifest BEFORE swapping live folders, and auto-rolls back on error
 * - Preflights drift checks on --uninstall so rollback never clobbers post-install edits
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = __dirname;
const SRC_SKILLS_DIR = path.join(REPO_ROOT, 'skills');
const SRC_SCRIPTS_DIR = path.join(REPO_ROOT, 'scripts');

const RESERVED_WIN_NAMES = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;

function assertPlainPath(targetPath) {
  let stat;
  try {
    stat = fs.lstatSync(targetPath);
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }
  if (stat.isSymbolicLink()) {
    throw new Error(`Linked or junction path rejected: ${targetPath}`);
  }
  if (!stat.isDirectory() && !stat.isFile()) {
    throw new Error(`Unsupported file type: ${targetPath}`);
  }
}

function safeChildPath(parentDir, name) {
  if (typeof name !== 'string' || !name || name === '.' || name === '..') {
    throw new Error(`Unsafe skill name: ${JSON.stringify(name)}`);
  }
  if (
    path.isAbsolute(name) ||
    path.basename(name) !== name ||
    /[/\\:]/.test(name) ||
    name.endsWith('.') ||
    RESERVED_WIN_NAMES.test(name)
  ) {
    throw new Error(`Unsafe skill name: ${JSON.stringify(name)}`);
  }
  const parentResolved = path.resolve(parentDir);
  const childResolved = path.resolve(parentResolved, name);
  const rel = path.relative(parentResolved, childResolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path escapes target directory: ${JSON.stringify(name)}`);
  }
  assertPlainPath(childResolved);
  return childResolved;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function hashTree(rootDir, { skipGit = false } = {}) {
  assertPlainPath(rootDir);
  if (!fs.existsSync(rootDir)) return null;
  if (!fs.lstatSync(rootDir).isDirectory()) {
    throw new Error(`Expected directory for skill: ${rootDir}`);
  }
  const treeHash = crypto.createHash('sha256');
  let fileCount = 0;

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      if (skipGit && entry.name === '.git') continue;
      const full = path.join(currentDir, entry.name);
      assertPlainPath(full);
      const relPosix = path.relative(rootDir, full).split(path.sep).join('/');
      const keyBuf = Buffer.from(relPosix, 'utf8');
      const lenBuf = Buffer.alloc(4);
      lenBuf.writeUInt32BE(keyBuf.length, 0);
      treeHash.update(lenBuf);
      treeHash.update(keyBuf);
      if (entry.isDirectory()) {
        treeHash.update('D');
        walk(full);
      } else {
        fileCount += 1;
        treeHash.update('F');
        treeHash.update(sha256File(full));
      }
    }
  }

  walk(rootDir);
  return { digest: treeHash.digest('hex'), fileCount };
}

function treeDigest(dirPath, opts = {}) {
  const res = hashTree(dirPath, opts);
  return res ? res.digest : null;
}

function copyTreeClean(srcDir, dstDir) {
  fs.cpSync(srcDir, dstDir, {
    recursive: true,
    filter: (src) => path.basename(src) !== '.git',
  });
}

function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    forcePolicy: false,
    target: path.join(os.homedir(), '.gemini', 'config', 'skills'),
    pack: 'all',
    withScripts: false,
    uninstall: '',
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--with-scripts') opts.withScripts = true;
    else if (a === '--force-policy') opts.forcePolicy = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--target' && argv[i + 1]) opts.target = path.resolve(argv[++i]);
    else if (a === '--pack' && argv[i + 1]) opts.pack = argv[++i];
    else if (a === '--uninstall' && argv[i + 1]) opts.uninstall = path.resolve(argv[++i]);
  }
  return opts;
}

function isDmiSkill(skillDir) {
  const sm = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(sm)) return false;
  const raw = fs.readFileSync(sm, 'utf8');
  return /^disable-model-invocation:\s*true\s*$/m.test(raw);
}

function assertDigest(dirPath, expected, label) {
  const actual = treeDigest(dirPath);
  if (actual !== expected) {
    throw new Error(
      `Content drift or missing files at ${label} (${dirPath}). Preserve local edits and reconcile manually.`
    );
  }
}

function runUninstall(manifestPath, dryRun) {
  assertPlainPath(manifestPath);
  if (!fs.existsSync(manifestPath)) {
    console.error(`[ERROR] Manifest not found: ${manifestPath}`);
    return 1;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    console.error(`[ERROR] Invalid manifest JSON: ${err.message}`);
    return 1;
  }

  if (!data || typeof data !== 'object' || typeof data.target_dir !== 'string') {
    console.error('[ERROR] Invalid manifest structure.');
    return 1;
  }

  const targetDir = path.resolve(data.target_dir);
  assertPlainPath(targetDir);

  // Legacy v1 manifest check: validate skill names first so traversal payloads fail cleanly
  if (data.format !== 2) {
    const installed = Array.isArray(data.installed) ? data.installed : [];
    for (const name of installed) {
      safeChildPath(targetDir, name);
    }
    console.error('[ERROR] Unverified legacy manifest (format < 2). Inspect backup and restore manually.');
    return 1;
  }

  const manifestDir = path.dirname(path.resolve(manifestPath));
  const backupsParent = path.dirname(manifestDir);
  const expectedBackupsParent = path.join(path.dirname(targetDir), '.cec-harness-backups');

  // Resolve realpath for parent comparison to support Windows 8.3 temp aliases
  let realBackupsParent;
  let realExpectedParent;
  try {
    realBackupsParent = fs.realpathSync(backupsParent);
    realExpectedParent = fs.realpathSync(expectedBackupsParent);
  } catch {
    console.error('[ERROR] Unexpected backup location for manifest.');
    return 1;
  }
  if (realBackupsParent.toLowerCase() !== realExpectedParent.toLowerCase()) {
    console.error('[ERROR] Misplaced manifest: backup root does not match target_dir parent.');
    return 1;
  }
  if (path.basename(manifestPath) !== 'install_manifest.json') {
    console.error('[ERROR] Manifest file must be named install_manifest.json.');
    return 1;
  }

  const oldRoot = path.join(manifestDir, 'old');
  const removedRoot = path.join(manifestDir, 'removed');
  assertPlainPath(backupsParent);
  assertPlainPath(manifestDir);
  assertPlainPath(oldRoot);
  assertPlainPath(removedRoot);

  const skills = Array.isArray(data.skills) ? data.skills : [];
  const seen = new Set();
  const steps = [];

  // Preflight EVERY entry before moving a single folder
  for (const row of skills) {
    if (!row || typeof row.name !== 'string') {
      throw new Error('Invalid skill entry in manifest.');
    }
    const lower = row.name.toLowerCase();
    if (seen.has(lower)) throw new Error(`Duplicate skill in rollback manifest: ${row.name}`);
    seen.add(lower);

    const dest = safeChildPath(targetDir, row.name);
    const oldDir = safeChildPath(oldRoot, row.name);
    const removedDir = safeChildPath(removedRoot, row.name);

    const before = row.before ?? null;
    const after = row.after;
    if (typeof after !== 'string' || !/^[0-9a-f]{64}$/.test(after)) {
      throw new Error(`Invalid after digest for ${row.name}`);
    }
    if (before !== null && (typeof before !== 'string' || !/^[0-9a-f]{64}$/.test(before))) {
      throw new Error(`Invalid before digest for ${row.name}`);
    }
    if (before === after) throw new Error(`No-op rollback entry for ${row.name}`);

    const live = treeDigest(dest);
    if (live === before) continue; // Already restored or never swapped

    assertDigest(oldDir, before, `backup old/${row.name}`);
    if (live !== null) {
      assertDigest(dest, after, `live ${row.name}`);
      assertDigest(removedDir, null, `removed/${row.name}`);
    } else if (fs.existsSync(removedDir)) {
      assertDigest(removedDir, after, `removed/${row.name}`);
    }

    steps.push({ name: row.name, dest, oldDir, removedDir, before, after });
  }

  console.log(`=== cec-harness Rollback (${dryRun ? 'DRY-RUN' : 'APPLY'}) ===`);
  console.log(`Target   : ${targetDir}`);
  console.log(`Manifest : ${manifestPath}`);

  for (const step of steps.reverse()) {
    console.log(`  [${step.before ? 'RESTORE' : 'RETIRE'}] ${step.name}`);
    if (dryRun) continue;
    fs.mkdirSync(removedRoot, { recursive: true });
    if (fs.existsSync(step.dest)) {
      assertDigest(step.dest, step.after, `live ${step.name}`);
      fs.renameSync(step.dest, step.removedDir);
    }
    if (step.before !== null) {
      assertDigest(step.oldDir, step.before, `backup old/${step.name}`);
      fs.renameSync(step.oldDir, step.dest);
    }
    assertDigest(step.dest, step.before, `restored ${step.name}`);
  }

  console.log(dryRun ? '[DRY-RUN COMPLETE]' : '[UNINSTALL COMPLETE]');
  return 0;
}

const NAMED_PACKS = {
  core: new Set([
    'task-skill-router', 'ponytail', 'diagnosing-bugs', 'blast-radius', 'code-review',
    'security-review', 'tdd', 'de-ai-writing', 'icm-architect', 'cook',
    'codebase-memory', 'local-memory', 'hindsight', 'grilling', 'research',
    'resolving-merge-conflicts', 'ast-grep', 'codebase-design', 'domain-modeling',
    'improve-codebase-architecture', 'prototype', 'writing-for-agents',
  ]),
  ui: new Set([
    'task-skill-router', 'frontend-design', 'compact-interface-design', 'impeccable',
    'frontend-a11y', 'web-design-evidence', 'web-design-guidelines', 'ui-auto-verifier',
    'hallmark', 'ui-ux-pro-max', 'emil-design-eng', 'mobile-native', 'modern-web-guidance',
    'motion-graphics', 'cook', 'logo-design', 'apple-design', 'vercel-react-view-transitions',
    'bang-motion', 'diagram-design', 'neo-responsive-ui-qa',
  ]),
  security: new Set([
    'task-skill-router', 'security-review', 'cloudflare-security-audit',
    'gold-standard-security-foundation', 'blast-radius', 'code-review',
    'agent-architecture-audit', 'offline-sync-integrity', 'fast-content-hash-verifier',
  ]),
  'browseros-neo': new Set([
    'task-skill-router', 'web-design-evidence', 'neo-responsive-ui-qa',
    'neo-site-health-sweep', 'neo-flow-smoke-test', 'neo-brand-token-extract',
    'neo-reference-batch-capture', 'neo-public-launch-audit',
  ]),
};
const VALID_PACKS = ['core', 'ui', 'security', 'browseros-neo', 'active-only', 'all'];

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      'Usage: node install.mjs [--dry-run] [--target <skills-dir>] ' +
      '[--pack core|ui|security|browseros-neo|active-only|all] [--with-scripts] ' +
      '[--force-policy] [--uninstall <manifest.json>]'
    );
    return 0;
  }
  if (opts.uninstall) return runUninstall(opts.uninstall, opts.dryRun);

  if (!VALID_PACKS.includes(opts.pack)) {
    console.error(`[ERROR] Unknown pack "${opts.pack}". Use one of: ${VALID_PACKS.join(', ')}.`);
    return 1;
  }
  if (!fs.existsSync(SRC_SKILLS_DIR)) {
    console.error(`[ERROR] Skills directory missing: ${SRC_SKILLS_DIR}`);
    return 1;
  }

  const targetDir = path.resolve(opts.target);
  assertPlainPath(targetDir);
  if (targetDir === path.dirname(targetDir) || path.basename(targetDir) === '.cec-harness-backups') {
    console.error('[ERROR] Choose a dedicated skills directory as --target.');
    return 1;
  }

  const allDirs = fs.readdirSync(SRC_SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(SRC_SKILLS_DIR, d.name, 'SKILL.md')))
    .map((d) => d.name)
    .sort();

  const selected = allDirs.filter((name) => {
    if (opts.pack === 'all') return true;
    if (opts.pack === 'active-only') return !isDmiSkill(path.join(SRC_SKILLS_DIR, name));
    return NAMED_PACKS[opts.pack].has(name);
  });

  const activeCount = selected.filter((n) => !isDmiSkill(path.join(SRC_SKILLS_DIR, n))).length;
  const dmiCount = selected.length - activeCount;

  const stamp = `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${crypto.randomBytes(4).toString('hex')}`;
  const backupParent = path.join(path.dirname(targetDir), '.cec-harness-backups');
  const backupDir = path.join(backupParent, stamp);

  console.log(`=== cec-harness Installer (${opts.dryRun ? 'DRY-RUN' : 'APPLY'}) ===`);
  console.log(`Pack        : ${opts.pack} (${selected.length} skills: ${activeCount} active, ${dmiCount} DMI)`);
  console.log(`Destination : ${targetDir}`);
  console.log(`Backup Root : ${backupDir} (outside skills/)`);

  // Plan every change and validate invariants before touching disk
  const plan = [];
  const policyBlocks = [];
  let sameCount = 0;

  for (const name of selected) {
    const src = path.join(SRC_SKILLS_DIR, name);
    const dest = safeChildPath(targetDir, name);

    const srcResolved = path.resolve(src);
    const destRelToSrc = path.relative(srcResolved, dest);
    const srcRelToDest = path.relative(dest, srcResolved);
    if (
      (!destRelToSrc.startsWith('..') && !path.isAbsolute(destRelToSrc)) ||
      (!srcRelToDest.startsWith('..') && !path.isAbsolute(srcRelToDest))
    ) {
      throw new Error(`Source and target overlap for skill ${name}`);
    }

    const incoming = hashTree(src, { skipGit: true });
    const before = treeDigest(dest);

    if (before === incoming.digest) {
      sameCount += 1;
      continue;
    }

    if (before !== null) {
      if (!fs.existsSync(path.join(dest, 'SKILL.md')) || fs.existsSync(path.join(dest, '.git'))) {
        throw new Error(`${name}: refusing to replace a non-skill directory or git checkout.`);
      }
      if (isDmiSkill(dest) && !isDmiSkill(src) && !opts.forcePolicy) {
        policyBlocks.push(name);
        console.log(`  [BLOCKED] ${name}: local skill is manual-only (DMI); pass --force-policy to relax.`);
        continue;
      }
    }

    plan.push({
      name,
      src,
      dest,
      before,
      after: incoming.digest,
      fileCount: incoming.fileCount,
    });
  }

  if (policyBlocks.length > 0) {
    console.error(`[ERROR] Refusing to relax DMI policy for: ${policyBlocks.join(', ')}. Use --force-policy to override.`);
    return 1;
  }

  if (opts.dryRun) {
    const createCount = plan.filter((p) => p.before === null).length;
    const updateCount = plan.length - createCount;
    console.log(`Plan        : ${createCount} CREATE, ${updateCount} UPDATE, ${sameCount} SAME`);
    if (opts.withScripts) {
      const scriptsDst = path.join(path.dirname(targetDir), 'scripts');
      console.log(`Scripts Dst : ${scriptsDst} (workflow_lint.mjs, mcp_profile.mjs, pre_tool_guard.mjs, leak_scan.mjs, eval_routing.mjs)`);
    }
    console.log('\n[DRY-RUN COMPLETE] No files were modified.');
    return 0;
  }

  if (plan.length === 0 && !opts.withScripts) {
    console.log(`\n[OK] All ${selected.length} skills already up to date (${sameCount} SAME).`);
    return 0;
  }

  fs.mkdirSync(targetDir, { recursive: true });

  let manifestPath = null;
  let totalFiles = 0;

  if (plan.length > 0) {
    assertPlainPath(backupParent);
    fs.mkdirSync(path.join(backupDir, 'new'), { recursive: true });
    fs.mkdirSync(path.join(backupDir, 'old'), { recursive: true });
    fs.mkdirSync(path.join(backupDir, 'removed'), { recursive: true });

    // 1. Stage all incoming skills and verify tree hashes before swapping
    for (const item of plan) {
      const staged = safeChildPath(path.join(backupDir, 'new'), item.name);
      copyTreeClean(item.src, staged);
      assertDigest(staged, item.after, `staged new/${item.name}`);
      totalFiles += item.fileCount;
    }

    // 2. Write v2 recovery manifest BEFORE mutating targetDir
    manifestPath = path.join(backupDir, 'install_manifest.json');
    atomicWriteJson(manifestPath, {
      format: 2,
      installed_at: stamp,
      pack: opts.pack,
      target_dir: targetDir,
      backup_dir: backupDir,
      skills: plan.map((p) => ({
        name: p.name,
        before: p.before,
        after: p.after,
      })),
    });

    // 3. Perform transactional directory swaps; auto-rollback on error
    try {
      for (const item of plan) {
        const staged = safeChildPath(path.join(backupDir, 'new'), item.name);
        const oldDest = safeChildPath(path.join(backupDir, 'old'), item.name);
        assertDigest(item.dest, item.before, `live ${item.name}`);
        if (item.before !== null) {
          fs.renameSync(item.dest, oldDest);
        }
        fs.renameSync(staged, item.dest);
        assertDigest(item.dest, item.after, `installed ${item.name}`);
      }
      fs.writeFileSync(path.join(backupDir, 'complete'), `${stamp}\n`, { encoding: 'utf8', flag: 'wx' });
    } catch (err) {
      console.error(`[ERROR] Install swap failed (${err.message}). Initiating automatic rollback...`);
      try {
        runUninstall(manifestPath, false);
      } catch (rbErr) {
        console.error(`[ERROR] Automatic rollback failed: ${rbErr.message}`);
      }
      throw err;
    }
  }

  if (opts.withScripts && fs.existsSync(SRC_SCRIPTS_DIR)) {
    const scriptsDst = path.join(path.dirname(targetDir), 'scripts');
    assertPlainPath(scriptsDst);
    fs.mkdirSync(scriptsDst, { recursive: true });
    for (const f of fs.readdirSync(SRC_SCRIPTS_DIR)) {
      if (f.endsWith('.test.mjs')) continue;
      if (!f.endsWith('.mjs') && f !== 'routing-cases.json') continue;
      const srcFile = path.join(SRC_SCRIPTS_DIR, f);
      const dstFile = safeChildPath(scriptsDst, f);
      fs.copyFileSync(srcFile, dstFile);
    }
  }

  console.log(`\n[OK] Installed and SHA-256 verified ${plan.length} skills (${totalFiles} files, ${sameCount} unchanged).`);
  if (manifestPath) {
    console.log(`[OK] Recovery manifest: ${manifestPath}`);
    console.log(`Rollback: node install.mjs --uninstall "${manifestPath}"`);
  }
  console.log('Next step: Open a fresh chat so your host reloads skill discovery.');
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
}
