import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

test('only heartbeat-only commits skip Vercel; initial and mixed changes still build', async () => {
  const parent = await realpath(tmpdir())
  const fixture = await mkdtemp(join(parent, 'moontower-ignore-test-'))
  const git = args => execFileSync('git', args, { cwd: fixture, stdio: 'pipe' })
  const check = () => spawnSync(process.execPath, [fileURLToPath(new URL('./ignore-heartbeat-build.mjs', import.meta.url))], { cwd: fixture }).status
  try {
    git(['init'])
    git(['config', 'user.name', 'Test'])
    git(['config', 'user.email', 'test@example.com'])
    await writeFile(join(fixture, 'page.txt'), 'Initial page')
    git(['add', '.']); git(['commit', '-m', 'Initial'])
    assert.equal(check(), 1)
    await mkdir(join(fixture, '.github'))
    await writeFile(join(fixture, '.github/podcast-sync-heartbeat'), '2026-12-08')
    git(['add', '.']); git(['commit', '-m', 'Heartbeat'])
    assert.equal(check(), 0)
    await writeFile(join(fixture, '.github/podcast-sync-heartbeat'), '2027-01-08')
    await writeFile(join(fixture, 'page.txt'), 'Updated page')
    git(['add', '.']); git(['commit', '-m', 'Real content and heartbeat'])
    assert.equal(check(), 1)
    await writeFile(join(fixture, 'page.txt'), 'Another update')
    git(['add', '.']); git(['commit', '-m', 'Content only'])
    assert.equal(check(), 1)
  } finally {
    const resolved = await realpath(fixture)
    assert.equal(dirname(resolved), parent)
    assert.ok(resolved.startsWith(join(parent, 'moontower-ignore-test-')))
    await rm(resolved, { recursive: true, force: true })
  }
})
