'use client'

import React from 'react'

import { useDialog } from '@/context/dialog-context'
import { Dialog } from '@/components/ui/dialog'
import { DeleteDialog } from '@/components/dialog/delete-dialog'
import { DepartmentsActionDialog } from '@/features/departments/components/departments-action-dialog'
import { CategoriesActionDialog } from '@/features/inventory/categories/components/categories-action-dialog'
import { ItemsActionDialog } from '@/features/inventory/items/components/items-action-dialog'
import { LocationsActionDialog } from '@/features/inventory/locations/components/locations-action-dialog'
import { ResolveAlertDialog } from '@/features/inventory/reorder/components/resolve-alert-dialog'
import { HistoryFilterDialog } from '@/features/inventory/stock-global/components/history-filter-dialog'
import { ApproveGrnsDialog } from '@/features/procurement/grn/components/approve-grns-dialog'
import { InspectGrnsDialog } from '@/features/procurement/grn/components/inspect-grns-dialog'
import { RejectGrnsDialog } from '@/features/procurement/grn/components/reject-grns-dialog'
import { ResolveMaterialStatusDialog } from '@/features/procurement/material-request/components/resolve-material-status-dialog'
import { IssueQuantityDialog } from '@/features/procurement/material-request/items/components/issue-quantity-dialog'
import { MaterialRequestItemsFormDialog } from '@/features/procurement/material-request/items/components/material-request-item-dialog'
import { ApprovePoDialog } from '@/features/procurement/purchase-orders/components/approve-po-dialog'
import { CancelPoDialog } from '@/features/procurement/purchase-orders/components/cancel-po-dialog'
import { RejectPoDialog } from '@/features/procurement/purchase-orders/components/reject-po-dialog'
import { AcceptQuotationsDialog } from '@/features/procurement/quotations/components/accept-quotations-dialog'
import { RejectQuotationsDialog } from '@/features/procurement/quotations/components/reject-quotations-dialog'
import { ReviewQuotationsDialog } from '@/features/procurement/quotations/components/review-quotations-dialog'
import { RfqItemFormDialog } from '@/features/procurement/rfq/components/items/components/rfq-item-dialog'
import { RfqAwardDialog } from '@/features/procurement/rfq/components/rfq-award-dialog'
import { RfqCancelDialog } from '@/features/procurement/rfq/components/rfq-cancel-dialog'
import { UsersActionDialog } from '@/features/users/components/users-action-dialog'
import { UsersBulkImportDialog } from '@/features/users/components/users-bulk-import-dialog'
import { UsersDeleteDialog } from '@/features/users/components/users-delete-dialog'

export type DialogType =
  | 'deleteDialog'
  | 'usersAdd'
  | 'usersEdit'
  | 'usersDelete'
  | 'usersBulkImport'
  | 'departmentsAdd'
  | 'departmentsEdit'
  | 'categoriesAdd'
  | 'categoriesEdit'
  | 'itemsAdd'
  | 'itemsEdit'
  | 'locationsAdd'
  | 'locationsEdit'
  | 'historyFilter'
  | 'resolveAlert'
  | 'resolveMaterialStatus'
  | 'issueQuantity'
  | 'materialRequestItemsAdd'
  | 'materialRequestItemsEdit'
  | 'rfqCancel'
  | 'rfqAward'
  | 'rfqItemsAdd'
  | 'rfqItemsEdit'
  | 'acceptQuotations'
  | 'reviewQuotations'
  | 'rejectQuotations'
  | 'approvePo'
  | 'rejectPo'
  | 'cancelPo'
  | 'inspectGrns'
  | 'rejectGrns'
  | 'approveGrns'
type DialogContentComponents = {
  [type in DialogType]: React.ComponentType<{
    dialogId?: string
    dialogData?: any
  }>
}

const dialogContentComponents: DialogContentComponents = {
  deleteDialog: DeleteDialog,
  usersAdd: UsersActionDialog,
  usersEdit: UsersActionDialog,
  usersDelete: UsersDeleteDialog,
  usersBulkImport: UsersBulkImportDialog,
  departmentsAdd: DepartmentsActionDialog,
  departmentsEdit: DepartmentsActionDialog,
  categoriesAdd: CategoriesActionDialog,
  categoriesEdit: CategoriesActionDialog,
  itemsAdd: ItemsActionDialog,
  itemsEdit: ItemsActionDialog,
  locationsAdd: LocationsActionDialog,
  locationsEdit: LocationsActionDialog,
  historyFilter: HistoryFilterDialog,
  resolveAlert: ResolveAlertDialog,
  resolveMaterialStatus: ResolveMaterialStatusDialog,
  issueQuantity: IssueQuantityDialog,
  materialRequestItemsAdd: MaterialRequestItemsFormDialog,
  materialRequestItemsEdit: MaterialRequestItemsFormDialog,
  rfqCancel: RfqCancelDialog,
  rfqAward: RfqAwardDialog,
  rfqItemsAdd: RfqItemFormDialog,
  rfqItemsEdit: RfqItemFormDialog,
  acceptQuotations: AcceptQuotationsDialog,
  reviewQuotations: ReviewQuotationsDialog,
  rejectQuotations: RejectQuotationsDialog,
  approvePo: ApprovePoDialog,
  rejectPo: RejectPoDialog,
  cancelPo: CancelPoDialog,
  inspectGrns: InspectGrnsDialog,
  rejectGrns: RejectGrnsDialog,
  approveGrns: ApproveGrnsDialog,
}

export const DialogHandler = () => {
  const { dialogs, closeDialog, closeDialogById } = useDialog()

  if (dialogs.length === 0) return null

  return (
    <>
      {dialogs.map((dialog, index) => {
        const DialogContentComponent =
          dialogContentComponents[dialog.type as DialogType]

        return (
          <Dialog
            key={dialog.id}
            open={!dialog.isClosing}
            onOpenChange={() => {
              if (index === dialogs.length - 1) {
                closeDialog()
              } else {
                closeDialogById(dialog.id)
              }
            }}
          >
            {DialogContentComponent && (
              <DialogContentComponent
                dialogId={dialog.id}
                dialogData={dialog.data}
              />
            )}
          </Dialog>
        )
      })}
    </>
  )
}
