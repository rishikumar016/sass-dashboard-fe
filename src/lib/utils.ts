import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sleep(ms: number = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Generates page numbers for pagination with ellipsis
 * @param currentPage - Current page number (1-based)
 * @param totalPages - Total number of pages
 * @returns Array of page numbers and ellipsis strings
 *
 * Examples:
 * - Small dataset (≤5 pages): [1, 2, 3, 4, 5]
 * - Near beginning: [1, 2, 3, 4, '...', 10]
 * - In middle: [1, '...', 4, 5, 6, '...', 10]
 * - Near end: [1, '...', 7, 8, 9, 10]
 */
export function getPageNumbers(currentPage: number, totalPages: number) {
  const maxVisiblePages = 5 // Maximum number of page buttons to show
  const rangeWithDots = []

  if (totalPages <= maxVisiblePages) {
    // If total pages is 5 or less, show all pages
    for (let i = 1; i <= totalPages; i++) {
      rangeWithDots.push(i)
    }
  } else {
    // Always show first page
    rangeWithDots.push(1)

    if (currentPage <= 3) {
      // Near the beginning: [1] [2] [3] [4] ... [10]
      for (let i = 2; i <= 4; i++) {
        rangeWithDots.push(i)
      }
      rangeWithDots.push('...', totalPages)
    } else if (currentPage >= totalPages - 2) {
      // Near the end: [1] ... [7] [8] [9] [10]
      rangeWithDots.push('...')
      for (let i = totalPages - 3; i <= totalPages; i++) {
        rangeWithDots.push(i)
      }
    } else {
      // In the middle: [1] ... [4] [5] [6] ... [10]
      rangeWithDots.push('...')
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        rangeWithDots.push(i)
      }
      rangeWithDots.push('...', totalPages)
    }
  }

  return rangeWithDots
}

/**
 * Converts an ISO date string (e.g., "2025-12-12T00:00:00Z") to YYYY-MM-DD format
 * for use in HTML date inputs
 * @param dateString - ISO date string or undefined
 * @returns YYYY-MM-DD formatted string or empty string if invalid/undefined
 *
 * @example
 * formatDateForInput("2025-12-12T00:00:00Z") // returns "2025-12-12"
 * formatDateForInput(undefined) // returns ""
 */
export function formatDateForInput(dateString: string | undefined): string {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    // Check if date is valid
    if (isNaN(date.getTime())) return ''
    return date.toISOString().split('T')[0]
  } catch {
    return ''
  }
}

/**
 * Converts a date string (YYYY-MM-DD or ISO format) to ISO timestamp format (RFC3339)
 * for API requests
 * @param dateString - Date string in YYYY-MM-DD or ISO format
 * @returns ISO timestamp string or empty string if invalid/undefined
 *
 * @example
 * formatDateForApi("2025-12-18") // returns "2025-12-18T00:00:00.000Z"
 * formatDateForApi("2025-12-18T00:00:00Z") // returns "2025-12-18T00:00:00.000Z"
 */
export function formatDateForApi(dateString: string | undefined): string {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    // Check if date is valid
    if (isNaN(date.getTime())) return ''
    return date.toISOString()
  } catch {
    return ''
  }
}
