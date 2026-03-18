import { watch } from 'chokidar'
import { join } from 'node:path'
import { homedir } from 'node:os'

const HOME = homedir()
const MANAGED_DIR = '/Library/Application Support/ClaudeCode'
const GLOBAL_DIR = join(HOME, '.claude')

const WATCH_GLOBS = [
  join(MANAGED_DIR, '**/*'),
  join(GLOBAL_DIR, 'agents', '**/*'),
  join(GLOBAL_DIR, 'skills', '**/*'),
  join(GLOBAL_DIR, 'rules', '**/*'),
  join(GLOBAL_DIR, 'hooks', '**/*'),
  join(GLOBAL_DIR, 'settings.json'),
  join(GLOBAL_DIR, 'mcp.json'),
  join(GLOBAL_DIR, 'CLAUDE.md'),
  join(GLOBAL_DIR, 'plugins', 'installed_plugins.json'),
]

export function createWatcher(
  cwd: string,
  onChange: () => void,
  debounceMs = 300
) {
  const projectDotClaude = join(cwd, '.claude')
  const paths = [
    ...WATCH_GLOBS,
    join(projectDotClaude, '**/*'),
    join(cwd, 'CLAUDE.md'),
  ]

  let timer: ReturnType<typeof setTimeout> | null = null

  const watcher = watch(paths, {
    ignoreInitial: true,
    persistent: false,
    ignorePermissionErrors: true,
  })

  const trigger = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(onChange, debounceMs)
  }

  watcher.on('add', trigger)
  watcher.on('change', trigger)
  watcher.on('unlink', trigger)

  return {
    close: () => {
      if (timer) clearTimeout(timer)
      watcher.close()
    },
  }
}
