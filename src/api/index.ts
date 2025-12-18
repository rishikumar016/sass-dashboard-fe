import { useQueryClient } from '@tanstack/react-query'

import { createAuthHooks } from './modules/auth'
import { createCategoriesHooks } from './modules/categories'
import { createDepartmentHooks } from './modules/department'
import { createGrnHooks } from './modules/grn'
import { createItemsHooks } from './modules/items'
import { createLocationsHooks } from './modules/locations'
import { createProcurementHooks } from './modules/procurement'
import { createPurchaseOrdersHooks } from './modules/purchase-orders'
import { createQuotationsHooks } from './modules/quotations'
import { createReorderHooks } from './modules/reorder'
import { createRfqsHooks } from './modules/rfqs'
import { createStockHooks } from './modules/stock'
import { createUserHooks } from './modules/user'

export function useApi() {
  const queryClient = useQueryClient()

  return {
    ...createUserHooks(),
    ...createAuthHooks(),
    ...createDepartmentHooks(queryClient),
    ...createCategoriesHooks(queryClient),
    ...createItemsHooks(queryClient),
    ...createLocationsHooks(queryClient),
    ...createStockHooks(queryClient),
    ...createReorderHooks(queryClient),
    ...createProcurementHooks(queryClient),
    ...createRfqsHooks(queryClient),
    ...createQuotationsHooks(),
    ...createPurchaseOrdersHooks(),
    ...createGrnHooks(),
  }
}

// Export individual modules if needed
export { createUserHooks } from './modules/user'
export { createAuthHooks } from './modules/auth'
export { createDepartmentHooks } from './modules/department'
