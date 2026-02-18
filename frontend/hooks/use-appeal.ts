"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import { transformApiAppeal } from '@/lib/api-transform'
import type { Appeal } from '@/lib/mock-data'

export function useAppeal(trackingNumber: string) {
  const [appeal, setAppeal] = useState<Appeal | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAppeal() {
      try {
        setLoading(true)
        setError(null)
        const apiAppeal = await apiClient.getAppeal(trackingNumber)
        const transformed = transformApiAppeal(apiAppeal)
        
        // Fetch decision to get decision type
        try {
          const decision = await apiClient.getDecision(apiAppeal.decisionId)
          transformed.decisionType = decision.decisionType
        } catch (err) {
          console.warn('Could not fetch decision for appeal:', err)
        }
        
        setAppeal(transformed)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load appeal')
        console.error('Error fetching appeal:', err)
      } finally {
        setLoading(false)
      }
    }

    if (trackingNumber) {
      fetchAppeal()
    }
  }, [trackingNumber])

  return { appeal, loading, error }
}
