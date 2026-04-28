import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'

/**
 * useSocket — manages a Socket.IO connection and event subscriptions.
 * @returns {{ socket, connected, lastEvent, lastCompliance }}
 */
export function useSocket() {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [lastEvent, setLastEvent] = useState(null)
  const [lastCompliance, setLastCompliance] = useState(null)

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('subscribe:events')
      socket.emit('subscribe:compliance')
    })

    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))

    socket.on('new:event', (event) => setLastEvent(event))
    socket.on('compliance:update', (update) => setLastCompliance(update))

    return () => {
      socket.disconnect()
    }
  }, [])

  const emit = useCallback((event, data) => {
    socketRef.current?.emit(event, data)
  }, [])

  return { socket: socketRef.current, connected, lastEvent, lastCompliance, emit }
}
