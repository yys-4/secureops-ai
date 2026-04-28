import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from './useSocket'
import api from '../services/api'

const MAX_LIVE_EVENTS = 200

/**
 * useEvents — fetches events from API and merges live socket events.
 * @param {object} filters - { severity, status, limit }
 */
export function useEvents(filters = {}) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { lastEvent } = useSocket()
  const filtersRef = useRef(filters)

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const params = {}
      if (filtersRef.current.severity) params.severity = filtersRef.current.severity
      if (filtersRef.current.status)   params.status   = filtersRef.current.status
      params.limit = filtersRef.current.limit || 50

      const res = await api.get('/events', { params })
      setEvents(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load
  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  // Merge incoming socket events at the front
  useEffect(() => {
    if (!lastEvent) return
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === lastEvent.id)
      if (exists) return prev
      return [lastEvent, ...prev].slice(0, MAX_LIVE_EVENTS)
    })
  }, [lastEvent])

  return { events, loading, error, refetch: fetchEvents }
}
