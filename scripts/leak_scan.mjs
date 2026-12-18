#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const TARGET_ROOT = process.argv[2] ? path.resolve(process.argv[2]) : REPO_ROOT;

const SKIP_DIRS = new Set(['.git', 'node_modules', '__pycache__', '.local']);
const TEXT_EXTS = new Set([
  '.md', '.txt', '.json', '.yaml', '.yml', '.js', '.mjs', '.cjs', '.ts',
  '.py', '.sh', '.ps1', '.cmd', '.bat', '.css', '.html', '.svg', '.csv', '.toml', ''
]);

// Rules checked on every text file (excluding scripts/leak_scan.mjs itself)
const RULES = [
  { id: 'win-user-path', re: /(?:^|[^A-Za-z])[A-Za-z]:[\\/]Users[\\/](?!(?:data|example|user|username|yourname|me)[\\/])/i },
  { id: 'personal-handle-chris', re: /\bchris\b/i },
  { id: 'personal-surname', re: /\bcarvajal\b/i },
  { id: 'personal-full-name', re: /christian\s+ezekiel|christian-carvajal/i },
  { id: 'school-uphsd', re: /\buphsd\b/i },
  { id: 'school-perpetual', re: /\bperpetual\b/i, ignoreApacheLicense: true },
  { id: 'school-molino', re: /\bmolino\b/i },
  { id: 'personal-vault', re: /\bhelixnotes\b|\brelatedfilesantigravity\b|\bvault-tracker\b|\bvault_tracker\b/i },
  { id: 'personal-memory-db', re: /\bmnemosyne\b|\bmemory\.db\b/i },
  { id: 'personal-host', re: /\bizii-fiery-venus\b|\buphmo\b/i },
  { id: 'personal-python-path', re: /C:\\Python315|C:\/Python315/i },
  { id: 'private-projects', re: /\bnixzii_diary\b|\bnixzii\b|\bBoss_Calli_Solid_Pares\b|\bperpetual_bistro\b|\btiktok_yier_bubu\b|\bChibiDuo\b|\bGraphifyExplorer\b/i },
  { id: 'email-address', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, checkEmail: true },
  { id: 'private-key', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { id: 'github-token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { id: 'openai-key', re: /\bsk-[A-Za-z0-9]{32,}\b/ },
  { id: 'google-api-key', re: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { id: 'aws-access-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: 'slack-token', re: /\bxox[baprs]-[0-9A-Za-z\-]{10,}\b/ },
];

const SAFE_EMAIL_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'test.com', 'localhost', 'company.com', 'acme.com', 'domain.com', 'placeholder.dev', 'yourcompany.com'
]);

function isLicenseFile(relPath) {
  const base = path.basename(relPath).toUpperCase();
  return base === 'LICENSE' || base === 'LICENSE.TXT' || base === 'ORIGIN_LICENSE' || base === 'THIRD_PARTY_NOTICES.MD';
}

function isVendorDataFile(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  return (
    norm.endsWith('ui-ux-pro-max/data/google-font-licenses.json') ||
    norm.endsWith('ui-ux-pro-max/data/google-fonts.csv') ||
    norm.endsWith('hallmark/scripts/photos.json')
  );
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const files = walk(TARGET_ROOT);
const findings = [];
let scannedCount = 0;

for (const filePath of files) {
  if (path.resolve(filePath) === path.resolve(__filename)) continue;
  const ext = path.extname(filePath).toLowerCase();
  if (!TEXT_EXTS.has(ext)) continue;

  const rel = path.relative(TARGET_ROOT, filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  if (raw.includes('\u0000')) continue; // skip binary
  scannedCount++;

  const lines = raw.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    for (const rule of RULES) {
      if (rule.checkEmail) {
        // Ignore upstream font/photo metadata & vendored package licenses for email checks
        if (isLicenseFile(rel) || isVendorDataFile(rel)) continue;
        const matches = line.match(rule.re);
        if (!matches) continue;
        for (const email of matches) {
          const domain = email.split('@')[1].toLowerCase();
          if (SAFE_EMAIL_DOMAINS.has(domain) || email.toLowerCase().startsWith('noreply@')) continue;
          // Ignore npm scoped package specifiers like @2.2.3 or CSS @media/url artifacts
          if (!/[a-z]/i.test(domain.split('.')[0])) continue;
          findings.push({ file: rel, line: idx + 1, rule: rule.id, snippet: email });
        }
        continue;
      }

      if (rule.re.test(line)) {
        if (rule.ignoreApacheLicense && isLicenseFile(rel) && /grants to you a perpetual/i.test(line)) {
          continue;
        }
        if (rule.id === 'personal-handle-chris' && rel.replace(/\\/g, '/').endsWith('hallmark/scripts/photos.json')) {
          continue;
        }
        const normRel = rel.replace(/\\/g, '/');
        if (
          (rule.id === 'personal-surname' || rule.id === 'personal-full-name') &&
          (normRel === 'LICENSE' || normRel === 'README.md' || normRel === 'ATTRIBUTIONS.md')
        ) {
          continue;
        }
        findings.push({
          file: rel,
          line: idx + 1,
          rule: rule.id,
          snippet: line.trim().slice(0, 140),
        });
      }
    }
  }
}

console.log(JSON.stringify({
  target: TARGET_ROOT,
  files_scanned: scannedCount,
  matches: findings.length,
  status: findings.length === 0 ? 'PASS' : 'FAIL',
  findings: findings.slice(0, 100),
}, null, 2));

if (findings.length > 0) process.exit(1);
