/**
 * React hooks for permission-based access control
 */

import { useAuthStore } from '@/stores/auth-store'
import {
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  hasRole,
  canAccessRoute,
} from '@/lib/permissions'

/**
 * Hook to access permission checking utilities
 * 
 * @example
 * ```tsx
 * const permissions = usePermissions()
 * 
 * if (permissions.can('user:create')) {
 *   return <CreateUserButton />
 * }
 * ```
 */
export function usePermissions() {
  const user = useAuthStore((state) => state.auth.user)

  return {
    /**
     * Check if user has a specific permission
     */
    can: (permission: string) => hasPermission(user, permission),

    /**
     * Check if user has all specified permissions
     */
    canAll: (permissions: string[]) => hasAllPermissions(user, permissions),

    /**
     * Check if user has any of the specified permissions
     */
    canAny: (permissions: string[]) => hasAnyPermission(user, permissions),

    /**
     * Check if user has a specific role
     */
    hasRole: (roleName: string) => hasRole(user, roleName),

    /**
     * Check if user can access a specific route
     */
    canAccessRoute: (routePath: string) => canAccessRoute(user, routePath),

    /**
     * Get current user
     */
    user,

    /**
     * Check if user is SuperAdmin
     */
    isSuperAdmin: () => hasRole(user, 'SuperAdmin'),
  }
}

