"use client"

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import type { AuditTrail } from '@/lib/api-client'

export function useAuditTrail(params?: {
  startDate?: Date;
  endDate?: Date;
  entityType?: string;
  entityId?: number;
}) {
  const [trails, setTrails] = useState<AuditTrail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTrails() {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.getAuditTrails(params)
        setTrails(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load audit trail')
        console.error('Error fetching audit trail:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchTrails()
  }, [params?.startDate, params?.endDate, params?.entityType, params?.entityId])

  return { trails, loading, error }
}
