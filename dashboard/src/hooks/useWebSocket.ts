import { useEffect, useRef, useState, useCallback } from 'react'

export interface WsMessage {
  type: string
  data?: unknown
  section?: string
}

export function useWebSocket() {
  const [connected, setConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const retryDelay = useRef(1000)
  const unmounted = useRef(false)

  const connect = useCallback(() => {
    if (unmounted.current) return
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${location.host}`)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      retryDelay.current = 1000
    }

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data as string) as WsMessage
        setLastMessage(msg)
      } catch {
        // ignore malformed
      }
    }

    ws.onclose = () => {
      setConnected(false)
      if (!unmounted.current) {
        setTimeout(connect, retryDelay.current)
        retryDelay.current = Math.min(retryDelay.current * 2, 30_000)
      }
    }

    ws.onerror = () => ws.close()
  }, [])

  useEffect(() => {
    unmounted.current = false
    connect()
    return () => {
      unmounted.current = true
      wsRef.current?.close()
    }
  }, [connect])

  return { connected, lastMessage }
}
