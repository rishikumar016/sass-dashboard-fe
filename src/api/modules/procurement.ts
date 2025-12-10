import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteProcurementMaterialRequestsByIdItemsByItemIdMutation,
  deleteProcurementMaterialRequestsByIdMutation,
  getProcurementMaterialRequestsByIdOptions,
  getProcurementMaterialRequestsByIdQueryKey,
  getProcurementMaterialRequestsDashboardOptions,
  getProcurementMaterialRequestsDashboardQueryKey,
  getProcurementMaterialRequestsMyRequestsOptions,
  getProcurementMaterialRequestsMyRequestsQueryKey,
  getProcurementMaterialRequestsOptions,
  getProcurementMaterialRequestsOverdueOptions,
  getProcurementMaterialRequestsOverdueQueryKey,
  getProcurementMaterialRequestsPendingOptions,
  getProcurementMaterialRequestsPendingQueryKey,
  getProcurementMaterialRequestsQueryKey,
  getProcurementMaterialRequestsUrgentOptions,
  getProcurementMaterialRequestsUrgentQueryKey,
  postProcurementMaterialRequestsByIdApproveMutation,
  postProcurementMaterialRequestsByIdCancelMutation,
  postProcurementMaterialRequestsByIdItemsByItemIdIssueMutation,
  postProcurementMaterialRequestsByIdItemsMutation,
  postProcurementMaterialRequestsByIdRejectMutation,
  postProcurementMaterialRequestsByIdSubmitMutation,
  postProcurementMaterialRequestsMutation,
  putProcurementMaterialRequestsByIdItemsByItemIdMutation,
  putProcurementMaterialRequestsByIdMutation,
} from 'client/@tanstack/react-query.gen'

import { useAuthStore } from '@/stores/auth-store'

export function createProcurementHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET MATERIAL REQUESTS
    useMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsOptions(),
        queryKey: getProcurementMaterialRequestsQueryKey(),
      })
    },

    // GET MY MATERIAL REQUESTS
    useMyMaterialRequests: () => {
      const user = useAuthStore((state) => state.auth.user)
      if (!user) {
        throw new Error('User not found')
      }
      return useQuery({
        ...getProcurementMaterialRequestsMyRequestsOptions({
          query: {
            user_id: user.id ?? '',
          },
        }),
        queryKey: getProcurementMaterialRequestsMyRequestsQueryKey({
          query: {
            user_id: user.id ?? '',
          },
        }),
      })
    },

    // GET PENDING MATERIAL REQUESTS
    usePendingMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsPendingOptions(),
        queryKey: getProcurementMaterialRequestsPendingQueryKey(),
      })
    },

    // GET MATERIAL REQUEST BY ID
    useMaterialRequestById: (id: string) => {
      return useQuery({
        ...getProcurementMaterialRequestsByIdOptions({
          path: {
            id,
          },
        }),
        queryKey: getProcurementMaterialRequestsByIdQueryKey({
          path: {
            id,
          },
        }),
      })
    },

    // GET URGENT MATERIAL REQUESTS
    useUrgentMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsUrgentOptions(),
        queryKey: getProcurementMaterialRequestsUrgentQueryKey(),
      })
    },

    // GET OVERDUE MATERIAL REQUESTS
    useOverdueMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsOverdueOptions(),
        queryKey: getProcurementMaterialRequestsOverdueQueryKey(),
      })
    },

    // GET MATERIAL REQUEST STATISTICS DASHBOARD
    useMaterialRequestStatistics: () => {
      return useQuery({
        ...getProcurementMaterialRequestsDashboardOptions(),
        queryKey: getProcurementMaterialRequestsDashboardQueryKey(),
      })
    },

    // GET MATERIAL REQUEST STATISTICS DASHBOARD
    useMaterialRequestItemsById: (id: string) => {
      return useQuery({
        ...getProcurementMaterialRequestsByIdOptions({
          path: {
            id,
          },
        }),
        queryKey: getProcurementMaterialRequestsByIdQueryKey({
          path: {
            id,
          },
        }),
      })
    },

    // CREATE MATERIAL REQUEST
    useCreateMaterialRequest: () => {
      const user = useAuthStore((state) => state.auth.user)
      if (!user) {
        throw new Error('User not found')
      }
      return useMutation({
        ...postProcurementMaterialRequestsMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsMyRequestsQueryKey({
              query: {
                user_id: user.id ?? '',
              },
            }),
          })
        },
      })
    },

    // APPROVE MATERIAL REQUEST
    useApproveMaterialRequest: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdApproveMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // REJECT MATERIAL REQUEST
    useRejectMaterialRequest: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdRejectMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // CANCEL MATERIAL REQUEST
    useCancelMaterialRequest: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdCancelMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // ISSUE QUANTITY TO MATERIAL REQUEST ITEM
    useIssueQuantity: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdItemsByItemIdIssueMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // CREATE MATERIAL REQUEST ITEM
    useCreateMaterialRequestItem: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdItemsMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // UPDATE MATERIAL REQUEST ITEM
    useUpdateMaterialRequestItem: () => {
      return useMutation({
        ...putProcurementMaterialRequestsByIdItemsByItemIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // DELETE MATERIAL REQUEST ITEM
    useDeleteMaterialRequestItem: () => {
      return useMutation({
        ...deleteProcurementMaterialRequestsByIdItemsByItemIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // DELETE MATERIAL REQUEST
    useDeleteMaterialRequest: () => {
      return useMutation({
        ...deleteProcurementMaterialRequestsByIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // SUBMIT MATERIAL REQUEST FOR APPROVAL
    useSubmitMaterialRequestForApproval: () => {
      return useMutation({
        ...postProcurementMaterialRequestsByIdSubmitMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
        },
      })
    },

    // UPDATE MATERIAL REQUEST
    useUpdateMaterialRequest: () => {
      const user = useAuthStore((state) => state.auth.user)
      if (!user) {
        throw new Error('User not found')
      }
      return useMutation({
        ...putProcurementMaterialRequestsByIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getProcurementMaterialRequestsMyRequestsQueryKey({
              query: {
                user_id: user.id ?? '',
              },
            }),
          })
        },
      })
    },
  }
}
