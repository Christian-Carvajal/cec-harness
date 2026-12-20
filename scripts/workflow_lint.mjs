#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = { sync: false, root: '', extraRoots: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--sync') opts.sync = true;
    else if (argv[i] === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[++i]);
    } else if (argv[i] === '--extra-root' && argv[i + 1]) {
      opts.extraRoots.push(path.resolve(argv[++i]));
    }
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const ROOT_DIR = opts.root || (
  fs.existsSync(path.join(REPO_ROOT, 'AGENTS.template.md'))
    ? REPO_ROOT
    : path.join(os.homedir(), '.gemini', 'config')
);
const IS_REPO_MODE = fs.existsSync(path.join(ROOT_DIR, 'AGENTS.template.md')) && !fs.existsSync(path.join(ROOT_DIR, 'AGENTS.md'));
const AGENTS_MD = path.join(ROOT_DIR, IS_REPO_MODE ? 'AGENTS.template.md' : 'AGENTS.md');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const INVENTORY_MD = path.join(SKILLS_DIR, 'INVENTORY.md');
const INVENTORY_JSON = path.join(SKILLS_DIR, 'inventory.json');

const MAX_AGENTS_BYTES = 4000;
const MAX_ACTIVE_SKILLS = 23;
const MAX_ACTIVE_DESC_CHARS = 180;
const MAX_ACTIVE_BODY_BYTES_WARN = 10240;
const MAX_ACTIVE_BODY_BYTES_FAIL = 14336;
const MAX_DMI_BODY_BYTES_WARN = 18432;
const EXTERNALLY_MANAGED_SKILLS = new Set(['browseros-neo']);

function extractFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return { name: '', description: '', disableModelInvocation: false, hasFrontmatter: false };
  const fm = m[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const dmiMatch = /^disable-model-invocation:\s*true\s*$/m.test(fm);
  let desc = '';
  const descIdx = fm.search(/^description:/m);
  if (descIdx !== -1) {
    const rest = fm.slice(descIdx + 'description:'.length);
    const lines = rest.split(/\r?\n/);
    const first = lines[0].trim();
    if (first && !['>', '>-', '|', '|-'].includes(first)) {
      desc = first.replace(/^["']|["']$/g, '');
    } else {
      const collected = [];
      for (let i = 1; i < lines.length; i++) {
        if (/^\s+/.test(lines[i])) collected.push(lines[i].trim());
        else break;
      }
      desc = collected.join(' ');
    }
  }
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '',
    description: desc.trim(),
    disableModelInvocation: dmiMatch,
    hasFrontmatter: true,
  };
}

function getAllSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  const dirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort();
  const list = [];
  for (const dir of dirs) {
    const sm = path.join(SKILLS_DIR, dir, 'SKILL.md');
    if (!fs.existsSync(sm)) continue;
    const raw = fs.readFileSync(sm, 'utf8');
    const fm = extractFrontmatter(raw);
    const hasLicense =
      /^license:/m.test(raw) ||
      fs.existsSync(path.join(SKILLS_DIR, dir, 'LICENSE')) ||
      fs.existsSync(path.join(SKILLS_DIR, dir, 'LICENSE.txt'));
    list.push({
      dir,
      name: fm.name || dir,
      description: fm.description,
      descLen: fm.description.length,
      dmi: fm.disableModelInvocation,
      hasFrontmatter: fm.hasFrontmatter,
      bytes: Buffer.byteLength(raw, 'utf8'),
      hasLicense,
    });
  }
  return list;
}

function syncInventory(skills) {
  const today = new Date().toISOString().slice(0, 10);
  const active = skills.filter((s) => !s.dmi);
  const dmi = skills.filter((s) => s.dmi);
  const jsonOut = skills.map((s) => ({
    name: s.name,
    directory: s.dir,
    invocation_policy: s.dmi ? 'explicit_only_dmi' : 'automatic_when_relevant',
    description_chars: s.descLen,
    description: s.description,
    has_license: s.hasLicense,
  }));
  fs.writeFileSync(INVENTORY_JSON, JSON.stringify(jsonOut, null, 2) + '\n', 'utf8');

  const lines = [
    '# Skills Inventory',
    '',
    `> **Synced on**: ${today}`,
    `> **Total Skills**: ${skills.length} (${active.length} active auto-discoverable, ${dmi.length} \`/slash\` DMI)`,
    '',
    '| Skill Name | Policy | Desc Chars | Description |',
    '| :--- | :--- | ---: | :--- |',
  ];
  for (const s of jsonOut) {
    const shortDesc = s.description.replace(/\|/g, '/').slice(0, 115) + (s.description.length > 115 ? '...' : '');
    lines.push(`| \`${s.name}\` | \`${s.invocation_policy}\` | ${s.description_chars} | ${shortDesc} |`);
  }
  fs.writeFileSync(INVENTORY_MD, lines.join('\n') + '\n', 'utf8');
}

function checkLocalLinksAndScripts(skillDir, isDmi, errors, warnings) {
  const toScan = [];
  const rootSkill = path.join(skillDir, 'SKILL.md');
  if (fs.existsSync(rootSkill)) toScan.push({ file: rootSkill, isRef: false });
  const refDir = path.join(skillDir, 'references');
  if (fs.existsSync(refDir) && fs.statSync(refDir).isDirectory()) {
    for (const f of fs.readdirSync(refDir)) {
      if (f.endsWith('.md')) toScan.push({ file: path.join(refDir, f), isRef: true });
    }
  }
  const missingVendorScripts = new Set();
  for (const { file: mdPath, isRef } of toScan) {
    const txt = fs.readFileSync(mdPath, 'utf8');
    const stripped = txt.replace(/```[\s\S]*?```/g, '');
    const re = /\[[^\]\n]*\]\(([^)\n]+)\)/g;
    let match;
    while ((match = re.exec(stripped)) !== null) {
      let target = match[1].trim().replace(/^<|>$/g, '');
      if (!target || target.startsWith('#') || /^[a-z]+:/i.test(target) || target.startsWith('/')) continue;
      const cleanTarget = decodeURIComponent(target.split('#')[0].split('?')[0]);
      if (!cleanTarget) continue;
      const resolvedRel = path.resolve(path.dirname(mdPath), cleanTarget);
      const resolvedRoot = path.resolve(skillDir, cleanTarget);
      if (!fs.existsSync(resolvedRel) && !fs.existsSync(resolvedRoot)) {
        errors.push(`Broken local link "${target}" in ${path.relative(ROOT_DIR, mdPath)}`);
      }
    }
    const scriptRe = /`(?:<[^`>]+>\/)?((?:[a-z0-9-]+\/)?scripts\/[A-Za-z0-9._/-]+\.(?:py|sh|mjs|js|ps1|cmd))`/g;
    const seen = new Set();
    let sMatch;
    while ((sMatch = scriptRe.exec(stripped)) !== null) {
      const ref = sMatch[1];
      if (!ref || ref.includes('*') || ref.includes('<') || seen.has(ref)) continue;
      seen.add(ref);
      const inSkill = path.resolve(skillDir, ref);
      const inGlobalSkills = path.resolve(SKILLS_DIR, ref);
      if (!fs.existsSync(inSkill) && !fs.existsSync(inGlobalSkills)) {
        if (isDmi && isRef && /^scripts\/(?:verify-|test-verify-|build-|lint-)/.test(ref)) {
          // Upstream repo-checkout maintainer/CI scripts referenced in vendored docs (not shipped in distributed skills)
          continue;
        }
        if (isDmi && isRef) missingVendorScripts.add(ref);
        else errors.push(`Missing inline script reference "${ref}" in ${path.relative(ROOT_DIR, mdPath)}`);
      }
    }
  }
  if (missingVendorScripts.size > 0) {
    warnings.push(`${path.basename(skillDir)}: ${missingVendorScripts.size} unbundled upstream script ref(s) in DMI references/.`);
  }
}

const errors = [];
const warnings = [];

// 1. Check AGENTS size
let agentsBytes = 0;
if (!fs.existsSync(AGENTS_MD)) {
  errors.push(`Missing ${path.basename(AGENTS_MD)} in ${ROOT_DIR}`);
} else {
  agentsBytes = fs.statSync(AGENTS_MD).size;
  if (agentsBytes > MAX_AGENTS_BYTES) {
    errors.push(`${path.basename(AGENTS_MD)} size is ${agentsBytes} bytes (> ${MAX_AGENTS_BYTES} byte Good-Fit Core limit).`);
  }
}

// 2. Validate JSON configs
const jsonFiles = IS_REPO_MODE
  ? ['mcp_config.example.json', 'mcp_config.profiles.example.json']
  : ['config.json', 'hooks.json', 'mcp_config.json', 'mcp_config.profiles.json'];

let enabledPlugins = [];
let activeMcpServers = [];
for (const jf of jsonFiles) {
  const jp = path.join(ROOT_DIR, jf);
  if (!fs.existsSync(jp)) {
    errors.push(`Missing config file: ${jf}`);
    continue;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(jp, 'utf8'));
    if (jf === 'config.json') {
      enabledPlugins = Object.entries(parsed.plugins || {})
        .filter(([, v]) => v && v.enabled === true)
        .map(([k]) => k);
    }
    if (jf === 'mcp_config.json' || jf === 'mcp_config.example.json') {
      activeMcpServers = Object.keys(parsed.mcpServers || {});
    }
  } catch (e) {
    errors.push(`Invalid JSON in ${jf}: ${e.message}`);
  }
}

// 3. Skills checks + inventory sync
const skills = getAllSkills();
const activeSkills = skills.filter((s) => !s.dmi);
const dmiSkills = skills.filter((s) => s.dmi);

if (activeSkills.length > MAX_ACTIVE_SKILLS) {
  errors.push(`Active auto-discoverable skills (${activeSkills.length}) exceed cap (${MAX_ACTIVE_SKILLS}).`);
}

for (const s of skills) {
  if (!s.hasFrontmatter) errors.push(`${s.dir}: missing YAML frontmatter.`);
  if (s.name !== s.dir) errors.push(`${s.dir}: frontmatter name "${s.name}" != directory name.`);
  if (!s.dmi && s.descLen > MAX_ACTIVE_DESC_CHARS) {
    if (EXTERNALLY_MANAGED_SKILLS.has(s.dir)) {
      warnings.push(`${s.dir}: externally app-managed description (${s.descLen} chars > ${MAX_ACTIVE_DESC_CHARS}).`);
    } else {
      errors.push(`${s.dir}: active description is ${s.descLen} chars (> ${MAX_ACTIVE_DESC_CHARS} char cap).`);
    }
  }
  if (!s.dmi) {
    if (s.bytes > MAX_ACTIVE_BODY_BYTES_FAIL) {
      errors.push(`${s.dir}: active SKILL.md body is ${s.bytes} bytes (> ${MAX_ACTIVE_BODY_BYTES_FAIL} byte fail cap). Split into references/ or demote to DMI.`);
    } else if (s.bytes > MAX_ACTIVE_BODY_BYTES_WARN) {
      warnings.push(`${s.dir}: active SKILL.md body is ${s.bytes} bytes (> ${MAX_ACTIVE_BODY_BYTES_WARN} byte warn threshold).`);
    }
  } else if (s.bytes > MAX_DMI_BODY_BYTES_WARN) {
    warnings.push(`${s.dir}: DMI SKILL.md body is ${s.bytes} bytes (> ${MAX_DMI_BODY_BYTES_WARN} byte warn threshold).`);
  }
  checkLocalLinksAndScripts(path.join(SKILLS_DIR, s.dir), s.dmi, errors, warnings);
}

// 3b. README.md relative link-drift verification (repo mode)
if (IS_REPO_MODE) {
  const readmePath = path.join(ROOT_DIR, 'README.md');
  if (fs.existsSync(readmePath)) {
    const readmeRaw = fs.readFileSync(readmePath, 'utf8');
    const stripped = readmeRaw.replace(/```[\s\S]*?```/g, '');
    const linkRe = /\[[^\]\n]*\]\(([^)\n]+)\)/g;
    let m;
    while ((m = linkRe.exec(stripped)) !== null) {
      const target = m[1].trim().replace(/^<|>$/g, '');
      if (!target || target.startsWith('#') || /^[a-z]+:/i.test(target) || target.startsWith('/')) continue;
      const cleanTarget = decodeURIComponent(target.split('#')[0].split('?')[0]);
      if (!cleanTarget) continue;
      const resolved = path.resolve(ROOT_DIR, cleanTarget);
      const rel = path.relative(ROOT_DIR, resolved);
      if (rel.startsWith('..') || path.isAbsolute(rel) || !fs.existsSync(resolved)) {
        errors.push(`Broken README.md relative link "${target}"`);
      }
    }
  }
}

if (opts.sync) {
  syncInventory(skills);
} else if (fs.existsSync(INVENTORY_JSON)) {
  const inv = JSON.parse(fs.readFileSync(INVENTORY_JSON, 'utf8'));
  if (inv.length !== skills.length) {
    errors.push(`inventory.json count (${inv.length}) != disk skills (${skills.length}). Run workflow_lint.mjs --sync.`);
  } else {
    const invMap = new Map(inv.map((i) => [i.directory || i.name, i.invocation_policy]));
    const drift = skills
      .filter((s) => invMap.get(s.dir) !== (s.dmi ? 'explicit_only_dmi' : 'automatic_when_relevant'))
      .map((s) => s.dir);
    if (drift.length > 0) {
      errors.push(`inventory.json invocation_policy drift (${drift.length}): ${drift.join(', ')}. Run workflow_lint.mjs --sync.`);
    }
  }
}

function resolveSkillsDir(candidateRoot) {
  const nested = path.join(candidateRoot, 'skills');
  if (fs.existsSync(nested) && fs.statSync(nested).isDirectory()) return nested;
  return candidateRoot;
}

function scanSkillsInDir(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => (d.isDirectory() || d.isSymbolicLink()) && !d.name.startsWith('.'))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const out = [];
  for (const entry of entries) {
    const folder = path.join(dirPath, entry.name);
    const sm = path.join(folder, 'SKILL.md');
    if (!fs.existsSync(sm)) continue;
    let realFolder = folder;
    try {
      realFolder = fs.realpathSync(folder);
    } catch {
      // keep logical path
    }
    const raw = fs.readFileSync(sm, 'utf8');
    const fm = extractFrontmatter(raw);
    out.push({
      dir: entry.name,
      name: fm.name || entry.name,
      dmi: fm.disableModelInvocation,
      root: dirPath,
      realPath: realFolder,
    });
  }
  return out;
}

function checkExtraRoots(primarySkills, extraRoots, errors, warnings) {
  const duplicates = [];
  if (!extraRoots || extraRoots.length === 0) return duplicates;

  const byName = new Map();
  const seenRealPaths = new Set();

  for (const s of primarySkills) {
    const folder = path.join(SKILLS_DIR, s.dir);
    let realFolder = folder;
    try {
      realFolder = fs.realpathSync(folder);
    } catch {
      // keep logical path
    }
    seenRealPaths.add(realFolder.toLowerCase());
    const key = s.name.toLowerCase();
    byName.set(key, [{ name: s.name, dmi: s.dmi, root: SKILLS_DIR, realPath: realFolder }]);
  }

  for (const rawRoot of extraRoots) {
    if (!fs.existsSync(rawRoot)) {
      errors.push(`Missing --extra-root directory: ${rawRoot}`);
      continue;
    }
    const extraSkillsDir = resolveSkillsDir(rawRoot);
    for (const s of scanSkillsInDir(extraSkillsDir)) {
      const realKey = s.realPath.toLowerCase();
      if (seenRealPaths.has(realKey)) continue; // same folder via symlink/junction
      seenRealPaths.add(realKey);
      const key = s.name.toLowerCase();
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(s);
    }
  }

  for (const [, group] of byName.entries()) {
    if (group.length < 2) continue;
    const policies = new Set(group.map((g) => (g.dmi ? 'explicit_only_dmi' : 'automatic_when_relevant')));
    const conflict = policies.size > 1;
    const roots = group.map((g) => g.root);
    duplicates.push({ name: group[0].name, roots, policy_conflict: conflict });
    if (conflict) {
      errors.push(`Cross-root policy conflict for skill "${group[0].name}" across: ${roots.join(', ')}`);
    } else {
      warnings.push(`Cross-root duplicate skill "${group[0].name}" across: ${roots.join(', ')}`);
    }
  }
  return duplicates;
}

const crossRootDuplicates = checkExtraRoots(skills, opts.extraRoots, errors, warnings);

// 4. Scan AGENTS & SKILL.md for deprecated / stale tokens
const bannedPatterns = [
  { label: 'navigate.py', re: /\bnavigate\.py\b/ },
  { label: 'inspector.py', re: /\binspector\.py\b/ },
  { label: 'write_to_file', re: /\bwrite_to_file\b/ },
  { label: 'replace_file_content', re: /\breplace_file_content\b/ },
  { label: 'stale .gemini/skills/impeccable', re: /\.gemini\/skills\/impeccable/ },
  { label: 'chatty Initial Response trap', re: /^## Initial Response$/m },
];

const filesToCheck = [
  ...(fs.existsSync(AGENTS_MD) ? [AGENTS_MD] : []),
  ...skills.map((s) => path.join(SKILLS_DIR, s.dir, 'SKILL.md')),
];
for (const fp of filesToCheck) {
  const txt = fs.readFileSync(fp, 'utf8');
  for (const bp of bannedPatterns) {
    if (bp.re.test(txt)) {
      errors.push(`Stale token "${bp.label}" found in ${path.relative(ROOT_DIR, fp)}`);
    }
  }
}

// 5. Compute Turn-0 Telemetry
const activeDescChars = activeSkills.reduce((acc, s) => acc + s.descLen, 0);
const estSkillsBlockChars = activeSkills.reduce(
  (acc, s) => acc + `- ${s.name} (~/.gemini/config/skills/${s.dir}/SKILL.md): ${s.description}\n`.length,
  0
);
const estMcpChars = activeMcpServers.length * 360;
const estTurn0Chars = agentsBytes + estSkillsBlockChars + estMcpChars;

console.log(JSON.stringify({
  mode: IS_REPO_MODE ? 'repo' : 'live_config',
  root: ROOT_DIR,
  agents_file: path.basename(AGENTS_MD),
  agents_bytes: agentsBytes,
  total_skills: skills.length,
  active_skills: activeSkills.length,
  dmi_skills: dmiSkills.length,
  active_desc_chars: activeDescChars,
  est_skills_block_chars: estSkillsBlockChars,
  enabled_plugins: enabledPlugins,
  active_mcp_servers: activeMcpServers,
  est_turn0_chars: estTurn0Chars,
  est_turn0_tokens: Math.round(estTurn0Chars / 4),
  ...(opts.extraRoots.length > 0 ? { cross_root_duplicates: crossRootDuplicates } : {}),
  errors,
  warnings,
  status: errors.length === 0 ? 'PASS' : 'FAIL',
}, null, 2));

if (errors.length > 0) process.exit(1);
