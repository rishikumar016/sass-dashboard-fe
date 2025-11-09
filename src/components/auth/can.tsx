/**
 * Permission-based conditional rendering component
 * 
 * Use this component to conditionally render UI elements based on user permissions
 */

import { ReactNode } from 'react'
import { usePermissions } from '@/hooks/use-permissions'

interface CanProps {
  /**
   * Single permission to check
   */
  permission?: string

  /**
   * Multiple permissions - user must have ALL (AND logic)
   */
  permissions?: string[]

  /**
   * Multiple permissions - user must have ANY (OR logic)
   */
  anyPermissions?: string[]

  /**
   * Role to check
   */
  role?: string

  /**
   * Children to render if permission check passes
   */
  children: ReactNode

  /**
   * Fallback to render if permission check fails
   */
  fallback?: ReactNode
}

/**
 * Component that renders children only if permission check passes
 * 
 * @example
 * ```tsx
 * // Check single permission
 * <Can permission="user:create">
 *   <CreateUserButton />
 * </Can>
 * 
 * // Check multiple permissions (AND)
 * <Can permissions={["user:create", "user:read"]}>
 *   <CreateUserButton />
 * </Can>
 * 
 * // Check any permission (OR)
 * <Can anyPermissions={["user:create", "admin:full"]}>
 *   <CreateUserButton />
 * </Can>
 * 
 * // Check role
 * <Can role="SuperAdmin">
 *   <AdminPanel />
 * </Can>
 * 
 * // With fallback
 * <Can permission="user:create" fallback={<DisabledButton />}>
 *   <CreateUserButton />
 * </Can>
 * ```
 */
export function Can({
  permission,
  permissions,
  anyPermissions,
  role,
  children,
  fallback = null,
}: CanProps) {
  const perms = usePermissions()

  let hasAccess = false

  if (role) {
    hasAccess = perms.hasRole(role)
  } else if (permission) {
    hasAccess = perms.can(permission)
  } else if (permissions && permissions.length > 0) {
    hasAccess = perms.canAll(permissions)
  } else if (anyPermissions && anyPermissions.length > 0) {
    hasAccess = perms.canAny(anyPermissions)
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>
}

/**
 * Component that renders children only if permission check FAILS
 * Inverse of Can component
 * 
 * @example
 * ```tsx
 * <Cannot permission="user:create">
 *   <p>You don't have permission to create users</p>
 * </Cannot>
 * ```
 */
export function Cannot(props: Omit<CanProps, 'fallback'>) {
  return <Can {...props} fallback={props.children} children={null} />
}

