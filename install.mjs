#!/usr/bin/env node
/**
 * Cross-platform installer for cec-harness.
 * - Supports --dry-run, --target <dir>, --pack <core|ui|security|browseros-neo|active-only|all>, --with-scripts, --uninstall <manifest.json>
 * - Validates every skill folder against path-traversal escapes
 * - Stores non-destructive timestamped backups OUTSIDE the skills directory
 * - Verifies SHA-256 checksums on every copied file
 * - Never silently modifies host configs or downloads external binaries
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

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function safeChildPath(parentDir, name) {
  if (typeof name !== 'string' || !name || name === '.' || name === '..') {
    throw new Error(`Unsafe skill name: ${JSON.stringify(name)}`);
  }
  if (path.isAbsolute(name) || path.basename(name) !== name || /[/\\:]/.test(name)) {
    throw new Error(`Unsafe skill name: ${JSON.stringify(name)}`);
  }
  const parentResolved = path.resolve(parentDir);
  const childResolved = path.resolve(parentResolved, name);
  const rel = path.relative(parentResolved, childResolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path escapes target directory: ${JSON.stringify(name)}`);
  }
  return childResolved;
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function copyDirVerified(srcDir, dstDir) {
  if (fs.existsSync(dstDir)) fs.rmSync(dstDir, { recursive: true, force: true });
  fs.cpSync(srcDir, dstDir, { recursive: true });
  const files = walkFiles(srcDir);
  for (const srcFile of files) {
    const rel = path.relative(srcDir, srcFile);
    const dstFile = path.join(dstDir, rel);
    if (!fs.existsSync(dstFile) || sha256File(srcFile) !== sha256File(dstFile)) {
      throw new Error(`SHA-256 verification failed for ${dstFile}`);
    }
  }
  return files.length;
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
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

function runUninstall(manifestPath, dryRun) {
  if (!fs.existsSync(manifestPath)) {
    console.error(`[ERROR] Manifest not found: ${manifestPath}`);
    return 1;
  }
  const data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const targetDir = path.resolve(data.target_dir);
  const backupDir = path.resolve(data.backup_dir);
  const installed = Array.isArray(data.installed) ? data.installed : [];
  const backedUp = new Set(Array.isArray(data.backed_up) ? data.backed_up : []);

  console.log(`=== cec-harness Uninstall (${dryRun ? 'DRY-RUN' : 'APPLY'}) ===`);
  console.log(`Target   : ${targetDir}`);
  console.log(`Manifest : ${manifestPath}`);

  for (const name of installed) {
    const dest = safeChildPath(targetDir, name);
    const bakSrc = safeChildPath(backupDir, name);
    if (backedUp.has(name) && fs.existsSync(bakSrc)) {
      console.log(`  [RESTORE] ${dest} <- ${bakSrc}`);
      if (!dryRun) copyDirVerified(bakSrc, dest);
    } else {
      console.log(`  [REMOVE]  ${dest}`);
      if (!dryRun && fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
    }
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
    console.log('Usage: node install.mjs [--dry-run] [--target <skills-dir>] [--pack core|ui|security|browseros-neo|active-only|all] [--with-scripts] [--uninstall <manifest.json>]');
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

  const targetDir = path.resolve(opts.target);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const backupDir = path.join(path.dirname(targetDir), '.cec-harness-backups', stamp);

  console.log(`=== cec-harness Installer (${opts.dryRun ? 'DRY-RUN' : 'APPLY'}) ===`);
  console.log(`Pack        : ${opts.pack} (${selected.length} skills: ${activeCount} active, ${dmiCount} DMI)`);
  console.log(`Destination : ${targetDir}`);
  console.log(`Backup Root : ${backupDir} (outside skills/)`);

  if (opts.dryRun) {
    let createCount = 0;
    let updateCount = 0;
    for (const name of selected) {
      const dest = safeChildPath(targetDir, name);
      if (fs.existsSync(dest)) updateCount++;
      else createCount++;
    }
    console.log(`Plan        : ${createCount} CREATE, ${updateCount} UPDATE`);
    if (opts.withScripts) {
      const scriptsDst = path.join(path.dirname(targetDir), 'scripts');
      console.log(`Scripts Dst : ${scriptsDst} (workflow_lint.mjs, mcp_profile.mjs, pre_tool_guard.mjs, leak_scan.mjs)`);
    }
    console.log('\n[DRY-RUN COMPLETE] No files were modified.');
    return 0;
  }

  fs.mkdirSync(targetDir, { recursive: true });
  fs.mkdirSync(backupDir, { recursive: true });

  const backedUp = [];
  let totalFiles = 0;
  for (const name of selected) {
    const src = path.join(SRC_SKILLS_DIR, name);
    const dest = safeChildPath(targetDir, name);
    if (fs.existsSync(dest)) {
      const bakDest = safeChildPath(backupDir, name);
      copyDirVerified(dest, bakDest);
      backedUp.push(name);
    }
    totalFiles += copyDirVerified(src, dest);
  }

  if (opts.withScripts && fs.existsSync(SRC_SCRIPTS_DIR)) {
    const scriptsDst = path.join(path.dirname(targetDir), 'scripts');
    fs.mkdirSync(scriptsDst, { recursive: true });
    for (const f of fs.readdirSync(SRC_SCRIPTS_DIR)) {
      if (!f.endsWith('.mjs') || f.endsWith('.test.mjs')) continue;
      fs.copyFileSync(path.join(SRC_SCRIPTS_DIR, f), path.join(scriptsDst, f));
    }
  }

  const manifestPath = path.join(backupDir, 'install_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({
    installed_at: stamp,
    pack: opts.pack,
    target_dir: targetDir,
    backup_dir: backupDir,
    installed: selected,
    backed_up: backedUp,
  }, null, 2) + '\n', 'utf8');

  console.log(`\n[OK] Installed and SHA-256 verified ${selected.length} skills (${totalFiles} files).`);
  console.log(`[OK] Backup & manifest: ${manifestPath}`);
  console.log(`Rollback: node install.mjs --uninstall "${manifestPath}"`);
  console.log('Next step: Open a fresh chat so your host reloads skill discovery.');
  return 0;
}

process.exit(main());
