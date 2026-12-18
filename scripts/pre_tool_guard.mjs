#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function allow() {
  process.stdout.write(JSON.stringify({ decision: 'allow' }));
}

function deny(reason) {
  process.stdout.write(JSON.stringify({ decision: 'deny', reason }));
}

const raw = readStdin();
if (!raw.trim()) {
  allow();
  process.exit(0);
}

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  allow();
  process.exit(0);
}

const toolName = payload?.toolCall?.name || '';
const args = payload?.toolCall?.args || {};

function splitShellStatements(cmd) {
  const parts = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) {
      current += ch;
      if (ch === quote && cmd[i - 1] !== '\\' && cmd[i - 1] !== '`') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === ';' || ch === '\n' || ch === '\r' || ch === '|') {
      if (current.trim()) parts.push(current.trim());
      current = '';
      continue;
    }
    if (ch === '&' && cmd[i + 1] === '&') {
      if (current.trim()) parts.push(current.trim());
      current = '';
      i++;
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

if (toolName === 'run_command') {
  const cmd = String(args.CommandLine || '');
  const statements = splitShellStatements(cmd);

  // 1. Block inline python -c with escaped quotes (fails in Windows PowerShell 5.1)
  if (/python(?:\.exe)?\s+-c\s+"[^"]*\\"/i.test(cmd)) {
    deny('PowerShell 5.1 Guard: Inline python -c with escaped quotes fails in PowerShell. Use a file-first script or single-quoted here-string.');
    process.exit(0);
  }

  // 2. Block unbounded recursive scans on home/root/AppData/node_modules (per statement)
  const homeNorm = os.homedir().replace(/\\/g, '\\\\');
  const homeRe = new RegExp(`(${homeNorm}\\\\?["'\\s]|[A-Z]:\\\\["'\\s]|AppData|node_modules)`, 'i');
  for (const stmt of statements) {
    if (/\bGet-ChildItem\b.*-Recurse/i.test(stmt) && !/-Depth\b/i.test(stmt) && homeRe.test(stmt)) {
      deny('Scan Scope Guard: Unbounded Get-ChildItem -Recurse on home/root/AppData/node_modules is blocked. Use scoped rg --files or add -Depth.');
      process.exit(0);
    }
    if (/\brg(?:\.exe)?\b/i.test(stmt) && /(node_modules(?:["'\s\\/]|$))/i.test(stmt) && !/--glob\s+["']?!node_modules/i.test(stmt)) {
      deny('Scan Scope Guard: Add scoped exclusions (--glob "!node_modules" --glob "!.git") when scanning broad paths.');
      process.exit(0);
    }
  }

  // 3. Guard destructive SQL invocations in DB CLIs (full command to catch piped SQL)
  if (/\b(psql|sqlite3|sqlcmd|supabase)\b/i.test(cmd) && /\b(DROP\s+TABLE|TRUNCATE\s+TABLE|ALTER\s+TABLE\s+\S+\s+DROP\s+COLUMN)\b/i.test(cmd)) {
    deny('Non-Destructive Data Guard: DROP TABLE, TRUNCATE, and DROP COLUMN require explicit user approval.');
    process.exit(0);
  }

  allow();
  process.exit(0);
}

if (toolName === 'write_file' || toolName === 'edit_file') {
  const target = path.resolve(String(args.Path || '')).toLowerCase();

  // Optional user-configured read-only directories via env var (semicolon/colon delimited)
  const readonlyEnv = (process.env.CEC_READONLY_DIRS || '').split(path.delimiter).filter(Boolean);
  for (const dir of readonlyEnv) {
    const normDir = path.resolve(dir).toLowerCase();
    if (target === normDir || target.startsWith(normDir + path.sep)) {
      deny(`Read-Only Directory Guard: Writes inside ${dir} are blocked.`);
      process.exit(0);
    }
  }

  allow();
  process.exit(0);
}

allow();
