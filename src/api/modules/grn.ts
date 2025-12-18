import { useMutation, useQuery } from '@tanstack/react-query'
import {
  getProcurementGrnsByIdOptions,
  getProcurementGrnsByIdQueryKey,
  getProcurementGrnsByIdStockImpactOptions,
  getProcurementGrnsByIdStockImpactQueryKey,
  getProcurementGrnsDashboardOptions,
  getProcurementGrnsDashboardQueryKey,
  getProcurementGrnsOptions,
  getProcurementGrnsQueryKey,
  getProcurementPurchaseOrdersByPoIdGrnsOptions,
  getProcurementPurchaseOrdersByPoIdGrnsQueryKey,
  postProcurementGrnsByIdApproveMutation,
  postProcurementGrnsByIdCloseMutation,
  postProcurementGrnsByIdInspectMutation,
  postProcurementGrnsByIdRejectMutation,
  postProcurementGrnsMutation,
  putProcurementGrnsByIdMutation,
} from 'client/@tanstack/react-query.gen'

export function createGrnHooks() {
  return {
    // GET DASHBOARD STATS
    useGrnDashboardStats: () => {
      return useQuery({
        ...getProcurementGrnsDashboardOptions(),
        queryKey: getProcurementGrnsDashboardQueryKey(),
      })
    },

    // GET ALL GRNS
    useGetAllGrns: () => {
      return useQuery({
        ...getProcurementGrnsOptions(),
        queryKey: getProcurementGrnsQueryKey(),
      })
    },

    // GET GRNS FOR A PURCHASE ORDER
    useGetGrnsForPurchaseOrder: (purchaseOrderId: string) => {
      return useQuery({
        ...getProcurementPurchaseOrdersByPoIdGrnsOptions({
          path: { po_id: purchaseOrderId },
        }),
        queryKey: getProcurementPurchaseOrdersByPoIdGrnsQueryKey({
          path: { po_id: purchaseOrderId },
        }),
      })
    },

    // GET STOCK IMPACT FOR A GRN
    useGetStockImpactForGrn: (grnId: string) => {
      return useQuery({
        ...getProcurementGrnsByIdStockImpactOptions({ path: { id: grnId } }),
        queryKey: getProcurementGrnsByIdStockImpactQueryKey({
          path: { id: grnId },
        }),
      })
    },

    // GET GRN BY ID
    useGetGrnById: (id: string) => {
      return useQuery({
        ...getProcurementGrnsByIdOptions({ path: { id } }),
        queryKey: getProcurementGrnsByIdQueryKey({ path: { id } }),
      })
    },

    // CREATE GRN
    useCreateGrn: () => {
      return useMutation({
        ...postProcurementGrnsMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },

    // UPDATE GRN
    useUpdateGrn: () => {
      return useMutation({
        ...putProcurementGrnsByIdMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },

    // GRN OPTIONS ["APPROVE", "REJECT", "CLOSE", "INSPECT"]

    // APPROVE GRN
    useApproveGrn: () => {
      return useMutation({
        ...postProcurementGrnsByIdApproveMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },

    // REJECT GRN
    useRejectGrn: () => {
      return useMutation({
        ...postProcurementGrnsByIdRejectMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },

    // CLOSE GRN
    useCloseGrn: () => {
      return useMutation({
        ...postProcurementGrnsByIdCloseMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },

    // INSPECT GRN
    useInspectGrn: () => {
      return useMutation({
        ...postProcurementGrnsByIdInspectMutation(),
        onSettled: (_, __, ___, ____, context) => {
          context?.client?.invalidateQueries?.({
            queryKey: getProcurementGrnsQueryKey(),
          })
        },
      })
    },
  }
}
