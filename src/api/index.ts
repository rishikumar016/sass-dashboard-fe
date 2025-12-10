import { useQueryClient } from '@tanstack/react-query'
import { createUserHooks } from './modules/user'
import { createAuthHooks } from './modules/auth'
import { createDepartmentHooks } from './modules/department'
import { createCategoriesHooks } from './modules/categories'
import { createItemsHooks } from './modules/items'
import { createLocationsHooks } from './modules/locations'
import { createStockHooks } from './modules/stock'
import { createReorderHooks } from './modules/reorder'
import { createProcurementHooks } from './modules/procurement'
import { createRfqsHooks } from './modules/rfqs'
import { createQuotationsHooks } from './modules/quotations'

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
  }
}

// Export individual modules if needed
export { createUserHooks } from './modules/user'
export { createAuthHooks } from './modules/auth'
export { createDepartmentHooks } from './modules/department'
