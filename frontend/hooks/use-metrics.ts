"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import type { Metrics } from '@/lib/api-client'

export function useMetrics(startDate?: Date, endDate?: Date) {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.getMetrics(startDate, endDate)
        setMetrics(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load metrics')
        console.error('Error fetching metrics:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
    // Use timestamp values for stable comparison instead of Date object references
  }, [startDate?.getTime(), endDate?.getTime()])

  return { metrics, loading, error }
}
