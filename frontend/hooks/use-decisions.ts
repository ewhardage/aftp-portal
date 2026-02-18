"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import { transformApiDecision } from '@/lib/api-transform'
import type { Decision } from '@/lib/mock-data'

export function useDecisions(userId: string) {
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDecisions() {
      try {
        setLoading(true)
        setError(null)
        const apiDecisions = await apiClient.getDecisionsByUser(userId)
        const transformed = apiDecisions.map(transformApiDecision)
        setDecisions(transformed)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load decisions')
        console.error('Error fetching decisions:', err)
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchDecisions()
    }
  }, [userId])

  return { decisions, loading, error }
}
