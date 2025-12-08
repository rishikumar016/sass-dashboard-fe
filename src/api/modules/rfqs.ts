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
  postProcurementRfqsByIdPublishMutation,
  postProcurementRfqsByIdCancelMutation,
  postProcurementRfqsByIdAwardMutation,
  postProcurementRfqsByIdEvaluateMutation,
  postProcurementRfqsByIdCompleteEvaluationMutation,
  postProcurementRfqsByIdCloseMutation,
  postProcurementRfqsByIdQuotationsReceivedMutation,
} from 'client/@tanstack/react-query.gen'
import { useAuthStore } from '@/stores/auth-store'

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

    // PUBLISH RFQ
    usePublishRfq: () => {
      return useMutation({
        ...postProcurementRfqsByIdPublishMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // CANCEL RFQ
    useCancelRfq: () => {
      return useMutation({
        ...postProcurementRfqsByIdCancelMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // AWARD RFQ
    useAwardRfq: () => {
      return useMutation({
        ...postProcurementRfqsByIdAwardMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // START EVALUATION
    useEvaluateRfq: () => {
      return useMutation({
        ...postProcurementRfqsByIdEvaluateMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // COMPLETE EVALUATION
    useCompleteEvaluation: () => {
      return useMutation({
        ...postProcurementRfqsByIdCompleteEvaluationMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // CLOSE RFQ
    useCloseRfq: () => {
      return useMutation({
        ...postProcurementRfqsByIdCloseMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },

    // MARK QUOTATIONS RECEIVED
    useMarkQuotationsReceived: () => {
      return useMutation({
        ...postProcurementRfqsByIdQuotationsReceivedMutation(),
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementRfqsByIdQueryKey({ path: { id: variables.path.id } }),
          })
        },
      })
    },
  }
}
