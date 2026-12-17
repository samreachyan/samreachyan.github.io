import { existsSync, readFileSync } from 'fs'
import { spawnSync } from 'child_process'
import path from 'path'

// `next start` only works with a regular server build. A build produced with
// EXPORT=1 (npm run build:pages) is a static export: serving it with
// `next start` makes client-side navigation (e.g. clicking a tag in the tag
// menu) fetch broken RSC payloads and render an empty `.txt` page. Detect that
// case (or a missing build) and rebuild a normal production build before
// starting.
const buildId = '.next/BUILD_ID'
const serverFiles = '.next/required-server-files.json'
const nextCli = path.join('node_modules', 'next', 'dist', 'bin', 'next')

function wasExportBuild() {
  try {
    const config = JSON.parse(readFileSync(serverFiles, 'utf8'))?.config
    return config?.output === 'export'
  } catch {
    return false
  }
}

const isExport = existsSync(buildId) && wasExportBuild()
let needsBuild = !existsSync(buildId) || isExport

if (needsBuild) {
  console.log(
    isExport
      ? 'Detected a static-export build in .next (from `npm run build:pages`); rebuilding a server build for `next start`...'
      : 'No production build found in .next; running `npm run build` before `next start`...'
  )
  // Build without EXPORT so next.config.js uses the default (server) output.
  const env = { ...process.env }
  delete env.EXPORT
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const build = spawnSync(npm, ['run', 'build'], {
    stdio: 'inherit',
    env,
    shell: process.platform === 'win32',
  })
  if (build.status !== 0) process.exit(build.status ?? 1)
}

// npm forwards a literal `--` from `npm start -- -p 4000`; strip it so
// arguments reach `next start` as options rather than a project directory.
const extraArgs = process.argv.slice(2).filter((arg) => arg !== '--')
const start = spawnSync(process.execPath, [nextCli, 'start', ...extraArgs], {
  stdio: 'inherit',
  env: process.env,
})
process.exit(start.status ?? 1)
