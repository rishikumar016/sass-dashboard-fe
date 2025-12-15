import { useMutation, useQuery } from '@tanstack/react-query'
import {
  deleteProcurementQuotationsByIdMutation,
  getProcurementQuotationsByIdOptions,
  getProcurementQuotationsByIdQueryKey,
  getProcurementQuotationsOptions,
  getProcurementQuotationsQueryKey,
  getProcurementQuotationsStatsOptions,
  getProcurementQuotationsStatsQueryKey,
  getProcurementVendorsOptions,
  getProcurementVendorsQueryKey,
  postProcurementQuotationsByIdAcceptMutation,
  postProcurementQuotationsByIdItemsMutation,
  postProcurementQuotationsByIdRejectMutation,
  postProcurementQuotationsByIdReviewMutation,
  postProcurementQuotationsByIdSubmitMutation,
  postProcurementQuotationsMutation,
  putProcurementQuotationsByIdMutation,
} from 'client/@tanstack/react-query.gen'

export function createQuotationsHooks() {
  return {
    // GET DASHBOARD STATS
    useQuotationsDashboardStats: () => {
      return useQuery({
        ...getProcurementQuotationsStatsOptions(),
        queryKey: getProcurementQuotationsStatsQueryKey(),
      })
    },

    // GET ALL QUOTATIONS
    useGetAllQuotations: () => {
      return useQuery({
        ...getProcurementQuotationsOptions(),
        queryKey: getProcurementQuotationsQueryKey(),
      })
    },

    // GET ALL VENDOR
    useGetAllVendors: () => {
      return useQuery({
        ...getProcurementVendorsOptions(),
        queryKey: getProcurementVendorsQueryKey(),
      })
    },

    // GET QUOTATION BY ID
    useGetQuotationById: (id: string) => {
      return useQuery({
        ...getProcurementQuotationsByIdOptions({ path: { id } }),
        queryKey: getProcurementQuotationsByIdQueryKey({ path: { id } }),
      })
    },

    // CREATE QUOTATION
    useCreateQuotation: () => {
      return useMutation({
        ...postProcurementQuotationsMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // UPDATE QUOTATION
    useUpdateQuotation: () => {
      return useMutation({
        ...putProcurementQuotationsByIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // REVIEW QUOTATION
    useReviewQuotation: () => {
      return useMutation({
        ...postProcurementQuotationsByIdReviewMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // DELETE QUOTATION
    useDeleteQuotation: () => {
      return useMutation({
        ...deleteProcurementQuotationsByIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // SUBMIT QUOTATION
    useSubmitQuotation: () => {
      return useMutation({
        ...postProcurementQuotationsByIdSubmitMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // ACCEPT QUOTATION
    useAcceptQuotation: () => {
      return useMutation({
        ...postProcurementQuotationsByIdAcceptMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // REJECT QUOTATION
    useRejectQuotation: () => {
      return useMutation({
        ...postProcurementQuotationsByIdRejectMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // AWARD QUOTATION
    useAwardQuotation: () => {
      return useMutation({
        // ...postProcurementQuotationsByIdAwardMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // REQUEST CLARIFICATION
    useRequestClarification: () => {
      return useMutation({
        // ...postProcurementQuotationsByIdClarificationMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },

    // CREATE QUOTATION ITEM
    useCreateQuotationItem: () => {
      return useMutation({
        ...postProcurementQuotationsByIdItemsMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
          // Also invalidate specific quotation queries
          const quotationId = ___.path?.id
          if (quotationId) {
            context?.client?.invalidateQueries?.({
              queryKey: getProcurementQuotationsByIdQueryKey({
                path: { id: quotationId },
              }),
            })
          }
        },
      })
    },

    // UPDATE QUOTATION ITEM - Note: This might need to be implemented in the API if it doesn't exist
    useUpdateQuotationItem: () => {
      return useMutation({
        // This would be putProcurementQuotationsByIdItemsByItemIdMutation() when available
        mutationFn: async (options: {
          path: { item_id: string }
          body: any
        }) => {
          // Placeholder for when the API endpoint is available
          throw new Error('Update quotation item API not yet implemented')
        },
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementQuotationsQueryKey(),
          })
        },
      })
    },
  }
}
