import { useEffect, useMemo } from 'react'
import { Marked } from 'marked'
import DOMPurify from 'dompurify'
import type { SourceLayer } from '../types'
import { SourceBadge } from './shared'

const marked = new Marked({
  breaks: true,
  gfm: true,
})

export interface ViewerPayload {
  title: string
  content: string
  filePath?: string
  source?: SourceLayer
  metadata?: Record<string, unknown>
}

export function MarkdownViewer({
  payload,
  onClose,
}: {
  payload: ViewerPayload
  onClose: () => void
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const html = useMemo(() => {
    try {
      const raw = marked.parse(payload.content) as string
      return DOMPurify.sanitize(raw)
    } catch {
      return DOMPurify.sanitize(`<pre>${payload.content}</pre>`)
    }
  }, [payload.content])

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/95 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-800 bg-zinc-900/80 shrink-0">
        <button
          onClick={onClose}
          className="p-1.5 rounded hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
          aria-label="Close viewer"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-zinc-100 truncate">{payload.title}</h2>
          {payload.source && <SourceBadge source={payload.source} />}
        </div>
        {payload.filePath && (
          <span className="text-xs text-zinc-500 font-mono truncate max-w-md hidden sm:block">
            {payload.filePath}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-8">
          {/* Frontmatter metadata */}
          {payload.metadata && Object.keys(payload.metadata).length > 0 && (
            <div className="mb-8 bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 bg-zinc-800/60 border-b border-zinc-800">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Frontmatter</span>
              </div>
              <div className="divide-y divide-zinc-800/60">
                {Object.entries(payload.metadata).map(([key, value]) => {
                  if (value === undefined || value === null) return null
                  const display = Array.isArray(value)
                    ? value.join(', ')
                    : typeof value === 'object'
                      ? JSON.stringify(value, null, 2)
                      : String(value)
                  return (
                    <div key={key} className="flex gap-4 px-4 py-2.5 text-sm">
                      <span className="text-zinc-500 font-mono text-xs shrink-0 w-40 pt-0.5">{key}</span>
                      {typeof value === 'object' && !Array.isArray(value) ? (
                        <pre className="text-zinc-300 font-mono text-xs whitespace-pre-wrap flex-1">{display}</pre>
                      ) : (
                        <span className="text-zinc-200 flex-1 break-words">{display}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Rendered markdown */}
          <article
            className="markdown-viewer"
            // Content is from local .claude files, sanitized with DOMPurify
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  )
}
