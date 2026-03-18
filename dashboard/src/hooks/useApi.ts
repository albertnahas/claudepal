import { useEffect, useState, useCallback, useRef } from 'react'
import type { ScanResult } from '../types'
import type { WsMessage } from './useWebSocket'

export function useApi(lastMessage: WsMessage | null) {
  const [data, setData] = useState<ScanResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasRefreshed = useRef(false)

  const fetchData = useCallback(async () => {
    try {
      const endpoints = [
        'agents', 'skills', 'rules', 'hooks', 'mcp',
        'plugins', 'settings', 'instructions', 'memory', 'overview',
      ]
      const responses = await Promise.all(
        endpoints.map((e) => fetch(`/api/${e}`).then((r) => r.json()))
      )
      const [agents, skills, rules, hooks, mcpServers, plugins, settings, instructions, memory, overview] = responses
      setData({ agents, skills, rules, hooks, mcpServers, plugins, settings, instructions, memory, overview } as ScanResult)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  // When server sends a full refresh via WebSocket, use that data directly
  useEffect(() => {
    if (!lastMessage) return
    if (lastMessage.type === 'refresh' && lastMessage.data) {
      setData(lastMessage.data as ScanResult)
      hasRefreshed.current = true
    } else if (lastMessage.type === 'update') {
      void fetchData()
    }
  }, [lastMessage, fetchData])

  return { data, loading, error, refetch: fetchData }
}
