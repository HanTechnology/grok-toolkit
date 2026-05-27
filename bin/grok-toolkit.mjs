#!/usr/bin/env node

/**
 * grok-toolkit CLI
 * Minimal but useful CLI for project-local Grok toolkit setup.
 * Primary distribution is via `grok plugin install`.
 * This CLI focuses on safe AGENTS.md managed blocks and basic .grok/ setup.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

const VERSION = packageJson.version;
const MANAGED_BEGIN = '<!-- BEGIN GROK-TOOLKIT MANAGED BLOCK: grok-toolkit -->';
const MANAGED_END = '<!-- END GROK-TOOLKIT MANAGED BLOCK: grok-toolkit -->';

function printHelp() {
  console.log(`
grok-toolkit v${VERSION}

Usage:
  npx grok-toolkit <command> [options]

Commands:
  init          Set up grok-toolkit in the current (or target) project
  doctor        Check current project setup
  validate      Validate managed block and .grok/ structure
  --version     Show version
  --help        Show this help

Examples:
  npx grok-toolkit init
  npx grok-toolkit init --target ./my-project
  npx grok-toolkit doctor

Primary recommendation: Use as a Grok plugin
  grok plugin install HanTechnology/grok-toolkit
`);
}

function getManagedBlock() {
  return `${MANAGED_BEGIN}
This project uses grok-toolkit conventions and skills.

- Prefer skills from the grok-toolkit plugin (or local .grok/skills/grok-toolkit/)
- Read reference/quality-gates.md and reference/design-anti-slop.md for UI/docs work
- Follow workspace/ conventions (see reference/workspace-model.md)
- Use service-vernacular for consistent product language
- See INSTALL.md and README.md for full guidance

${MANAGED_END}`;
}

function initProject(targetDir = process.cwd()) {
  const agentsPath = join(targetDir, 'AGENTS.md');
  const grokDir = join(targetDir, '.grok');
  const skillsDir = join(grokDir, 'skills');

  console.log(`Initializing grok-toolkit in: ${targetDir}`);

  // Ensure .grok/skills exists
  if (!existsSync(grokDir)) mkdirSync(grokDir, { recursive: true });
  if (!existsSync(skillsDir)) mkdirSync(skillsDir, { recursive: true });

  // Create a note file pointing to the plugin
  const notePath = join(skillsDir, 'grok-toolkit.txt');
  writeFileSync(notePath, 'Skills are provided by the grok-toolkit plugin.\nInstall with: grok plugin install HanTechnology/grok-toolkit\n');

  // Handle AGENTS.md managed block
  let agentsContent = '';
  if (existsSync(agentsPath)) {
    agentsContent = readFileSync(agentsPath, 'utf8');
  } else {
    agentsContent = '# Project Rules\n\n';
  }

  if (agentsContent.includes(MANAGED_BEGIN)) {
    console.log('✓ Managed block already present in AGENTS.md');
  } else {
    const block = '\n\n' + getManagedBlock() + '\n';
    // Append at the end (or after existing content)
    agentsContent = agentsContent.trimEnd() + block;
    writeFileSync(agentsPath, agentsContent);
    console.log('✓ Added GROK-TOOLKIT managed block to AGENTS.md');
  }

  console.log('\nDone! Recommended next steps:');
  console.log('  1. grok plugin install HanTechnology/grok-toolkit');
  console.log('  2. Review the managed block in AGENTS.md');
  console.log('  3. Start using skills (e.g. /architecture-integration, /impeccable, /service-vernacular)');
}

function doctor(targetDir = process.cwd()) {
  console.log(`Running doctor on: ${targetDir}`);

  const agentsPath = join(targetDir, 'AGENTS.md');
  const hasBlock = existsSync(agentsPath) && readFileSync(agentsPath, 'utf8').includes(MANAGED_BEGIN);

  console.log(hasBlock ? '✓ AGENTS.md has grok-toolkit managed block' : '✗ No grok-toolkit managed block found (run `init`)');

  const pluginInstalled = true; // We can't easily check from CLI, so we guide the user
  console.log('ℹ Check plugin status with: grok inspect | grep grok-toolkit');
}

function validate(targetDir = process.cwd()) {
  console.log(`Validating grok-toolkit setup in: ${targetDir}`);
  doctor(targetDir);
  // Add more checks in future versions
}

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === '--help' || cmd === '-h') {
  printHelp();
  process.exit(0);
}

if (cmd === '--version' || cmd === '-v') {
  console.log(VERSION);
  process.exit(0);
}

switch (cmd) {
  case 'init':
    initProject(args[1] ? args[1] : process.cwd());
    break;
  case 'doctor':
    doctor(args[1] ? args[1] : process.cwd());
    break;
  case 'validate':
    validate(args[1] ? args[1] : process.cwd());
    break;
  default:
    console.error(`Unknown command: ${cmd}`);
    printHelp();
    process.exit(1);
}
