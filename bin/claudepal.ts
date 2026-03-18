import { program } from 'commander'
import { startServer } from '../src/server/index.js'
import { execFile } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
// When compiled: dist/bin/claudepal.js → package.json is ../../package.json
// When running as source via tsx: bin/claudepal.ts → ../package.json
const pkgPath = existsSync(join(__dirname, '../../package.json'))
  ? join(__dirname, '../../package.json')
  : join(__dirname, '../package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as { version: string }

function openBrowser(url: string): void {
  const platform = process.platform
  if (platform === 'darwin') execFile('open', [url])
  else if (platform === 'win32') execFile('cmd', ['/c', 'start', url])
  else execFile('xdg-open', [url])
}

program
  .name('claudepal')
  .description('Visualize Claude Code .claude directory structures in a local web dashboard')
  .version(pkg.version)
  .option('-p, --port <number>', 'port to listen on', '3333')
  .option('-H, --host <string>', 'host to bind to', 'localhost')
  .option('--no-open', 'skip opening browser on start')
  .action(async (opts: { port: string; host: string; open: boolean }) => {
    const port = parseInt(opts.port, 10)
    const { host, open } = opts

    console.log(`\n  ClaudePal v${pkg.version}`)
    console.log('  ─────────────────────────────')

    const server = await startServer({ port, host })
    const url = `http://${host}:${port}`

    if (open) openBrowser(url)

    console.log(`  Open: ${url}\n`)

    process.on('SIGINT', () => {
      console.log('\n  Shutting down…')
      server.close()
      process.exit(0)
    })

    process.on('SIGTERM', () => {
      server.close()
      process.exit(0)
    })
  })

program.parse()
