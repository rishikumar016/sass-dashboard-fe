/**
 * Permission-based access control utilities
 * 
 * This module provides utilities for checking user permissions and controlling
 * access to routes based on the user's role and permissions.
 */

import { ServicesUserResponse } from 'client'

/**
 * Route permission configuration
 * Maps route paths to their required permissions
 * 
 * NOTE: Routes not listed here are accessible to all authenticated users
 * SuperAdmin role bypasses all permission checks
 */
export const ROUTE_PERMISSIONS: Record<string, string[]> = {
  // Users management
  '/users': ['user:read'],
  '/users/create': ['user:create'],
  '/users/edit': ['user:update'],
  
  // Settings
  '/settings': ['settings:read'],
  '/settings/account': ['settings:read'],
  '/settings/appearance': ['settings:read'],
  '/settings/notifications': ['settings:read'],
  '/settings/display': ['settings:read'],
  
  // Add more routes and their required permissions here as you develop
  // Examples:
  // '/products': ['product:read'],
  // '/products/create': ['product:create'],
  // '/inventory': ['inventory:read'],
  // '/inventory/adjust': ['inventory:update'],
  // '/reports': ['report:read'],
  // '/reports/financial': ['report:read', 'finance:read'],
}

/**
 * Checks if a user has a specific permission
 */
export function hasPermission(
  user: ServicesUserResponse | null,
  permission: string
): boolean {
  if (!user || !user.role || !user.role.permissions) {
    return false
  }

  // SuperAdmin role bypass
  if (hasRole(user, 'SuperAdmin')) {
    return true
  }

  const perms = user.role.permissions
  // Wildcard support: "*" or "*:*" grants all
  if (perms.includes('*') || perms.includes('*:*')) {
    return true
  }

  return perms.includes(permission)
}

/**
 * Checks if a user has ALL of the specified permissions
 */
export function hasAllPermissions(
  user: ServicesUserResponse | null,
  permissions: string[]
): boolean {
  if (!user || !user.role || !user.role.permissions) {
    return false
  }
  if (hasRole(user, 'SuperAdmin')) {
    return true
  }
  const perms = user.role.permissions
  if (perms.includes('*') || perms.includes('*:*')) {
    return true
  }
  return permissions.every((perm) => perms.includes(perm))
}

/**
 * Checks if a user has ANY of the specified permissions
 */
export function hasAnyPermission(
  user: ServicesUserResponse | null,
  permissions: string[]
): boolean {
  if (!user || !user.role || !user.role.permissions) {
    return false
  }
  if (hasRole(user, 'SuperAdmin')) {
    return true
  }
  const perms = user.role.permissions
  if (perms.includes('*') || perms.includes('*:*')) {
    return true
  }
  return permissions.some((perm) => perms.includes(perm))
}

/**
 * Checks if a user has a specific role
 */
export function hasRole(
  user: ServicesUserResponse | null,
  roleName: string
): boolean {
  if (!user || !user.role) {
    return false
  }
  return user.role.name?.toLowerCase() === roleName.toLowerCase()
}

/**
 * Checks if a user can access a specific route based on permissions
 */
export function canAccessRoute(
  user: ServicesUserResponse | null,
  routePath: string
): boolean {
  // SuperAdmin can access everything
  if (hasRole(user, 'SuperAdmin')) {
    return true
  }

  // Check if route requires permissions
  const requiredPermissions = ROUTE_PERMISSIONS[routePath]
  
  // If no permissions required, allow access
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true
  }

  // Check if user has all required permissions
  return hasAllPermissions(user, requiredPermissions)
}

/**
 * Gets the list of permissions required for a route
 */
export function getRoutePermissions(routePath: string): string[] {
  return ROUTE_PERMISSIONS[routePath] || []
}

/**
 * Filters a list of navigation items based on user permissions
 */
export function filterNavigationByPermissions<T extends { href: string }>(
  items: T[],
  user: ServicesUserResponse | null
): T[] {
  return items.filter((item) => canAccessRoute(user, item.href))
}

