import { useMutation, useQuery } from '@tanstack/react-query'
import {
  deleteProcurementPurchaseOrdersByIdLinesByLineIdMutation,
  deleteProcurementPurchaseOrdersByIdMutation,
  getProcurementPurchaseOrdersByIdOptions,
  getProcurementPurchaseOrdersByIdQueryKey,
  getProcurementPurchaseOrdersDashboardOptions,
  getProcurementPurchaseOrdersDashboardQueryKey,
  getProcurementPurchaseOrdersOptions,
  getProcurementPurchaseOrdersQueryKey,
  postProcurementPurchaseOrdersByIdApproveMutation,
  postProcurementPurchaseOrdersByIdCancelMutation,
  postProcurementPurchaseOrdersByIdCloseMutation,
  postProcurementPurchaseOrdersByIdIssueMutation,
  postProcurementPurchaseOrdersByIdLinesMutation,
  postProcurementPurchaseOrdersByIdRejectMutation,
  postProcurementPurchaseOrdersByIdReopenMutation,
  postProcurementPurchaseOrdersByIdSubmitMutation,
  postProcurementPurchaseOrdersMutation,
  putProcurementPurchaseOrdersByIdLinesByLineIdMutation,
  putProcurementPurchaseOrdersByIdMutation,
} from 'client/@tanstack/react-query.gen'

export function createPurchaseOrdersHooks() {
  return {
    // GET DASHBOARD STATS
    usePurchaseOrdersDashboardStats: () => {
      return useQuery({
        ...getProcurementPurchaseOrdersDashboardOptions(),
        queryKey: getProcurementPurchaseOrdersDashboardQueryKey(),
      })
    },

    // GET ALL PURCHASE ORDERS
    useGetAllPurchaseOrders: () => {
      return useQuery({
        ...getProcurementPurchaseOrdersOptions(),
        queryKey: getProcurementPurchaseOrdersQueryKey(),
      })
    },

    // GET PURCHASE ORDER BY ID
    useGetPurchaseOrderById: (id: string) => {
      return useQuery({
        ...getProcurementPurchaseOrdersByIdOptions({ path: { id } }),
        queryKey: getProcurementPurchaseOrdersByIdQueryKey({ path: { id } }),
      })
    },

    // CREATE PURCHASE ORDER
    useCreatePurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // UPDATE PURCHASE ORDER
    useUpdatePurchaseOrder: () => {
      return useMutation({
        ...putProcurementPurchaseOrdersByIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // SUBMIT PURCHASE ORDER
    useSubmitPurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdSubmitMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // DELETE PURCHASE ORDER
    useDeletePurchaseOrder: () => {
      return useMutation({
        ...deleteProcurementPurchaseOrdersByIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // APPROVE PURCHASE ORDER
    useApprovePurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdApproveMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // REJECT PURCHASE ORDER
    useRejectPurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdRejectMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // CREATE PURCHASE ORDER LINE ITEM
    useCreatePurchaseOrderLineItem: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdLinesMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
          // Also invalidate specific purchase order queries
          const purchaseOrderId = ___.path?.id as string
          if (purchaseOrderId) {
            context?.client?.invalidateQueries?.({
              queryKey: getProcurementPurchaseOrdersByIdQueryKey({
                path: { id: purchaseOrderId },
              }),
            })
          }
        },
      })
    },
    // UPDATE PURCHASE ORDER LINE ITEM
    useUpdatePurchaseOrderLineItem: () => {
      return useMutation({
        ...putProcurementPurchaseOrdersByIdLinesByLineIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // DELETE PURCHASE ORDER LINE ITEM
    useDeletePurchaseOrderLineItem: () => {
      return useMutation({
        ...deleteProcurementPurchaseOrdersByIdLinesByLineIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // REOPEN PURCHASE ORDER
    useReopenPurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdReopenMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // CLOSE PURCHASE ORDER
    useClosePurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdCloseMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // CANCEL PURCHASE ORDER
    useCancelPurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdCancelMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },

    // ISSUE PURCHASE ORDER
    useIssuePurchaseOrder: () => {
      return useMutation({
        ...postProcurementPurchaseOrdersByIdIssueMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementPurchaseOrdersQueryKey(),
          })
        },
      })
    },
  }
}
