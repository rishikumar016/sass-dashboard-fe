/**
 * Route guard utilities for TanStack Router
 * 
 * These utilities help protect routes with permission checks
 */

import { redirect } from '@tanstack/react-router'
import { canAccessRoute } from './permissions'
import type { AuthState } from '@/stores/auth-store'

/**
 * Context type for route loaders/beforeLoad
 */
interface RouteContext {
  authGet: () => AuthState['auth']
}

/**
 * Creates a beforeLoad guard that checks route permissions
 * 
 * @param routePath - The route path to check permissions for
 * @param redirectTo - Where to redirect if access is denied (default: '/forbidden')
 * 
 * @example
 * ```tsx
 * export const Route = createFileRoute('/_authenticated/users/')({
 *   beforeLoad: requirePermissions('/users'),
 *   component: Users,
 * })
 * ```
 */
export function requirePermissions(
  routePath: string,
  redirectTo: string = '/forbidden'
) {
  return async ({ context }: { context: RouteContext }) => {
    const { user } = context.authGet()

    if (!canAccessRoute(user, routePath)) {
      throw redirect({ to: redirectTo })
    }
  }
}

/**
 * Creates a beforeLoad guard that checks for specific permissions
 * 
 * @param permissions - Array of permissions required (user must have ALL)
 * @param redirectTo - Where to redirect if access is denied (default: '/forbidden')
 * 
 * @example
 * ```tsx
 * export const Route = createFileRoute('/_authenticated/admin/')({
 *   beforeLoad: requireSpecificPermissions(['user:create', 'user:delete']),
 *   component: AdminPanel,
 * })
 * ```
 */
export function requireSpecificPermissions(
  permissions: string[],
  redirectTo: string = '/forbidden'
) {
  return async ({ context }: { context: RouteContext }) => {
    const { user } = context.authGet()

    if (!user || !user.role || !user.role.permissions) {
      throw redirect({ to: redirectTo })
    }

    const hasAllPermissions = permissions.every((perm) =>
      user.role!.permissions!.includes(perm)
    )

    if (!hasAllPermissions) {
      throw redirect({ to: redirectTo })
    }
  }
}

/**
 * Creates a beforeLoad guard that checks for a specific role
 * 
 * @param roleName - Required role name
 * @param redirectTo - Where to redirect if access is denied (default: '/forbidden')
 * 
 * @example
 * ```tsx
 * export const Route = createFileRoute('/_authenticated/super-admin/')({
 *   beforeLoad: requireRole('SuperAdmin'),
 *   component: SuperAdminPanel,
 * })
 * ```
 */
export function requireRole(roleName: string, redirectTo: string = '/forbidden') {
  return async ({ context }: { context: RouteContext }) => {
    const { user } = context.authGet()

    if (!user || !user.role) {
      throw redirect({ to: redirectTo })
    }

    if (user.role.name?.toLowerCase() !== roleName.toLowerCase()) {
      throw redirect({ to: redirectTo })
    }
  }
}

/**
 * Creates a beforeLoad guard that checks for any of the specified permissions
 * 
 * @param permissions - Array of permissions (user must have AT LEAST ONE)
 * @param redirectTo - Where to redirect if access is denied (default: '/forbidden')
 * 
 * @example
 * ```tsx
 * export const Route = createFileRoute('/_authenticated/reports/')({
 *   beforeLoad: requireAnyPermission(['report:read', 'admin:full']),
 *   component: Reports,
 * })
 * ```
 */
export function requireAnyPermission(
  permissions: string[],
  redirectTo: string = '/forbidden'
) {
  return async ({ context }: { context: RouteContext }) => {
    const { user } = context.authGet()

    if (!user || !user.role || !user.role.permissions) {
      throw redirect({ to: redirectTo })
    }

    const hasAnyPermission = permissions.some((perm) =>
      user.role!.permissions!.includes(perm)
    )

    if (!hasAnyPermission) {
      throw redirect({ to: redirectTo })
    }
  }
}

/**
 * Combines multiple route guards with AND logic
 * All guards must pass for access to be granted
 * 
 * @example
 * ```tsx
 * export const Route = createFileRoute('/_authenticated/advanced/')({
 *   beforeLoad: combineGuards([
 *     requirePermissions('/advanced'),
 *     requireRole('Admin'),
 *   ]),
 *   component: AdvancedSettings,
 * })
 * ```
 */
export function combineGuards(
  guards: Array<(args: { context: RouteContext }) => Promise<void>>
) {
  return async ({ context }: { context: RouteContext }) => {
    for (const guard of guards) {
      await guard({ context })
    }
  }
}

