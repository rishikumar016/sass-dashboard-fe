import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getProcurementRfqsByIdOptions,
  getProcurementRfqsByIdQueryKey,
  getProcurementRfqsDashboardStatsOptions,
  getProcurementRfqsDashboardStatsQueryKey,
  getProcurementRfqsOptions,
  getProcurementRfqsQueryKey,
} from 'client/@tanstack/react-query.gen'

export function createRfqsHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET DASHBOARD STATS
    useRfqsDashboardStats: () => {
      return useQuery({
        ...getProcurementRfqsDashboardStatsOptions(),
        queryKey: getProcurementRfqsDashboardStatsQueryKey(),
      })
    },

    // GET ALL RFQS
    useGetAllRfqs: () => {
      return useQuery({
        ...getProcurementRfqsOptions(),
        queryKey: getProcurementRfqsQueryKey(),
      })
    },

    // GET RFQ BY ID
    useGetRfqById: (id: string) => {
      return useQuery({
        ...getProcurementRfqsByIdOptions({ path: { id } }),
        queryKey: getProcurementRfqsByIdQueryKey({ path: { id } }),
      })
    },
  }
}
