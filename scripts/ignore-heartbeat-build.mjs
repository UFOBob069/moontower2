import { execFileSync } from 'node:child_process'

// Vercel: 0 cancels this build, 1 continues it. A missing parent must still build.
try {
  const changed = execFileSync('git', ['diff', '--name-only', 'HEAD^', 'HEAD'], { encoding: 'utf8' }).trim().split('\n')
  process.exit(changed.length === 1 && changed[0] === '.github/podcast-sync-heartbeat' ? 0 : 1)
} catch {
  process.exit(1)
}
