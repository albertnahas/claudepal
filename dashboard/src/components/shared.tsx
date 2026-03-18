import type { SourceLayer } from '../types'

export function SourceBadge({ source }: { source: SourceLayer }) {
  const styles: Record<SourceLayer, string> = {
    managed: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
    project: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    global: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[source]}`}>
      {source}
    </span>
  )
}

export function Chip({ label, variant = 'default' }: { label: string; variant?: 'default' | 'muted' }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-mono ${
        variant === 'muted'
          ? 'bg-zinc-700/50 text-zinc-400'
          : 'bg-zinc-700 text-zinc-200'
      }`}
    >
      {label}
    </span>
  )
}

export function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-baseline gap-3 mb-6">
      <h2 className="text-xl font-semibold text-zinc-100">{title}</h2>
      {count !== undefined && (
        <span className="text-sm text-zinc-500">{count} item{count !== 1 ? 's' : ''}</span>
      )}
    </div>
  )
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 text-zinc-500">
      <div className="text-4xl mb-3">○</div>
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function FilterBar({
  value,
  onChange,
  placeholder,
  children,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap gap-3 mb-5">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? 'Filter…'}
        className="flex-1 min-w-48 px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
      />
      {children}
    </div>
  )
}

export function SourceFilter({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-300 focus:outline-none focus:border-zinc-500"
    >
      <option value="">All sources</option>
      <option value="managed">Managed</option>
      <option value="project">Project</option>
      <option value="global">Global</option>
    </select>
  )
}

export function Card({
  children,
  expanded,
  onClick,
  className = '',
}: {
  children: React.ReactNode
  expanded?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <div
      className={`bg-zinc-800/60 border border-zinc-700/60 rounded-lg overflow-hidden transition-colors hover:border-zinc-600 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export function MarkdownContent({ content }: { content: string }) {
  return (
    <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-96 p-4 bg-zinc-900/50 rounded">
      {content}
    </pre>
  )
}

export function OpenViewerButton({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(e) }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 hover:border-indigo-500/30 transition-colors"
      title="Open in viewer"
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M2 14V2h8l4 4v8H2z" />
        <path d="M10 2v4h4" />
      </svg>
      View
    </button>
  )
}
