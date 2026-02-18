"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import { transformApiAppeal } from '@/lib/api-transform'
import type { Appeal } from '@/lib/mock-data'

export function usePendingAppeals() {
  const [appeals, setAppeals] = useState<Appeal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fetchCount, setFetchCount] = useState(0)

  useEffect(() => {
    async function fetchAppeals() {
      try {
        setLoading(true)
        setError(null)
        const apiAppeals = await apiClient.getPendingAppeals()

        const transformed = await Promise.all(
          apiAppeals.map(async (apiAppeal) => {
            const result = transformApiAppeal(apiAppeal)
            try {
              const decision = await apiClient.getDecision(apiAppeal.decisionId)
              result.decisionType = decision.decisionType
            } catch (err) {
              console.warn('Could not fetch decision for appeal:', err)
            }
            return result
          })
        )

        setAppeals(transformed)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load appeals')
        console.error('Error fetching appeals:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAppeals()
  }, [fetchCount])

  const refetch = () => {
    setFetchCount(c => c + 1)
  }

  return { appeals, loading, error, refetch }
}
