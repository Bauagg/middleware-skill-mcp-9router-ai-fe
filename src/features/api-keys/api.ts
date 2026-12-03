import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, getData } from '@/lib/axios'
import { notify } from '@/lib/notify'
import type { ApiResponse } from '@/types/api'

/** A secret key another app (e.g. Luma) sends to act as this user (m_api_keys). The key itself is never returned again. */
export interface ApiKey {
  id: string
  user_id: string
  name: string
  /** start of the key, e.g. "msk_Ab12Cd34", to recognise it */
  prefix: string
  last_used_at: string | null
  created_at: string
}

/** Response of POST /api/api-keys: the only time the full key is sent. */
export interface CreatedApiKey extends ApiKey {
  key: string
}

const keys = ['api-keys'] as const

export function useApiKeys() {
  return useQuery({ queryKey: keys, queryFn: () => getData<ApiKey[]>('/api-keys') })
}

/** The dialog shows the new key (and any error) itself. */
export function useCreateApiKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => (await api.post<ApiResponse<CreatedApiKey>>('/api-keys', { name })).data.data,
    meta: { silent: true },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys })
    },
  })
}

export function useDeleteApiKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (await api.delete<ApiResponse<null>>(`/api-keys/${id}`)).data,
    onSuccess: (res) => {
      notify.success(res.message)
      void qc.invalidateQueries({ queryKey: keys })
    },
  })
}
