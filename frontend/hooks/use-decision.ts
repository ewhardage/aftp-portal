"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import { transformApiDecision } from '@/lib/api-transform'
import type { Decision } from '@/lib/mock-data'

export function useDecision(id: string) {
  const [decision, setDecision] = useState<Decision | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDecision() {
      try {
        setLoading(true)
        setError(null)
        const decisionId = parseInt(id)
        if (isNaN(decisionId)) {
          setError('Invalid decision ID')
          return
        }
        const apiDecision = await apiClient.getDecision(decisionId)
        const transformed = transformApiDecision(apiDecision)
        setDecision(transformed)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load decision')
        console.error('Error fetching decision:', err)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchDecision()
    }
  }, [id])

  return { decision, loading, error }
}
