import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getProcurementRfqsByIdOptions,
  getProcurementRfqsByIdQueryKey,
  getProcurementRfqsDashboardStatsOptions,
  getProcurementRfqsDashboardStatsQueryKey,
  getProcurementRfqsOptions,
  getProcurementRfqsQueryKey,
  postProcurementRfqsMutation,
  putProcurementRfqsByIdMutation,
  deleteProcurementRfqsByIdMutation,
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

    // CREATE RFQ
    useCreateRfq: () => {
      return useMutation({
        ...postProcurementRfqsMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
        },
      })
    },

    // UPDATE RFQ
    useUpdateRfq: () => {
      return useMutation({
        ...putProcurementRfqsByIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
        },
      })
    },

    // DELETE RFQ
    useDeleteRfq: () => {
      return useMutation({
        ...deleteProcurementRfqsByIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
        },
      })
    },
  }
}
