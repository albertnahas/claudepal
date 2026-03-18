import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: { 'server/index': 'src/server/index.ts' },
    format: ['esm'],
    target: 'node20',
    outDir: 'dist',
    clean: false,
    splitting: false,
    sourcemap: false,
  },
  {
    entry: { 'bin/claudepal': 'bin/claudepal.ts' },
    format: ['esm'],
    target: 'node20',
    outDir: 'dist',
    clean: false,
    splitting: false,
    sourcemap: false,
    banner: { js: '#!/usr/bin/env node' },
  },
])
