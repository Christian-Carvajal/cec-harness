#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function parseArgs(argv) {
  let configDir = process.env.CEC_CONFIG_DIR || path.join(os.homedir(), '.gemini', 'config');
  let command = '--status';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--config-dir' && argv[i + 1]) {
      configDir = path.resolve(argv[++i]);
    } else if (!argv[i].startsWith('--') || argv[i] === '--status' || argv[i] === '--help' || argv[i] === '-h') {
      command = argv[i].trim().toLowerCase();
    }
  }
  return { configDir, command };
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function detectProfile(activeServers, profiles) {
  const activeKey = [...activeServers].sort().join(',');
  for (const [name, list] of Object.entries(profiles)) {
    if ([...list].sort().join(',') === activeKey) return name;
  }
  return 'custom';
}

const { configDir, command } = parseArgs(process.argv.slice(2));
const PROFILES_PATH = path.join(configDir, 'mcp_config.profiles.json');
const ACTIVE_PATH = path.join(configDir, 'mcp_config.json');

if (command === '--help' || command === '-h') {
  console.log('Usage: node mcp_profile.mjs [--config-dir <path>] <minimal|core|rea|rust|all|--status>');
  process.exit(0);
}

if (!fs.existsSync(PROFILES_PATH)) {
  console.error(`Missing ${PROFILES_PATH}. Copy mcp_config.profiles.example.json there and fill in your local paths.`);
  process.exit(1);
}

const data = loadJson(PROFILES_PATH);

if (command === '--status' || command === 'status') {
  const current = fs.existsSync(ACTIVE_PATH) ? loadJson(ACTIVE_PATH) : { mcpServers: {} };
  const activeNames = Object.keys(current.mcpServers || {});
  const profile = detectProfile(activeNames, data.profiles || {});
  console.log(JSON.stringify({
    config_dir: configDir,
    active_profile: profile,
    active_servers: activeNames,
    available_profiles: Object.keys(data.profiles || {}),
  }, null, 2));
  process.exit(0);
}

if (!data.profiles || !Object.prototype.hasOwnProperty.call(data.profiles, command)) {
  console.error(`Unknown profile "${command}". Valid profiles: ${Object.keys(data.profiles || {}).join(', ')}, --status`);
  process.exit(1);
}

const nextServers = {};
for (const serverName of data.profiles[command]) {
  if (!data.servers || !data.servers[serverName]) {
    console.error(`Missing server definition for "${serverName}" in ${PROFILES_PATH}`);
    process.exit(1);
  }
  nextServers[serverName] = data.servers[serverName];
}

const payload = JSON.stringify({ mcpServers: nextServers }, null, 2) + '\n';
const tmpPath = ACTIVE_PATH + '.tmp';
fs.writeFileSync(tmpPath, payload, 'utf8');
fs.renameSync(tmpPath, ACTIVE_PATH);

console.log(`[OK] Switched MCP profile to "${command}" (${data.profiles[command].join(', ')}).`);
console.log('Reminder: Start a fresh chat or reload your host so MCP tool discovery updates.');
