import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

test('retired inbox has no tracked files', () => {
  assert.equal(git('ls-files', '--', '.inbox/'), '');
});

test('retired inbox is ignored for local files', () => {
  assert.equal(git('check-ignore', '--no-index', '--', '.inbox/retired-record.md').trim(), '.inbox/retired-record.md');
});

test('retired chatbot harness has no tracked source files', () => {
  assert.equal(git('ls-files', '--', 'CHATBOT.md', '.rulesync/skills/chatbot-continuity/'), '');
});

test('active coding-agent harness and tooling have no retired chatbot references', () => {
  const paths = git('ls-files', '-z', '--', 'AGENTS.md', 'README.md', 'mise.toml',
    'mise-tasks/', 'docs/', '.agents/route/', '.rulesync/', 'scripts/', '.github/',
    'lefthook.yml', 'rulesync.jsonc').split('\0').filter(Boolean);
  const retired = /CHATBOT\.md|chatbot-continuity/i;
  const references = paths.filter(path => retired.test(path) || retired.test(readFileSync(join(root, path), 'utf8')));
  assert.deepEqual(references, []);
});
