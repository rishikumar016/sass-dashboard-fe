import { ModelsDepartment } from '@varaha-erp/typescript-sdk'

export type DepartmentNode = {
  id: string
  name: string
  code?: string
  description?: string
  isActive: boolean
  is_active: boolean
  createdAt?: string
  updatedAt?: string
  parentId?: string
  children: DepartmentNode[]
  level: number
  path: string[]
}

export type DepartmentUser = {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  phoneNumber: string
  status: 'active' | 'inactive' | 'invited' | 'suspended'
  role: string
  createdAt: Date
  updatedAt: Date
}

export type StatusFilter = 'all' | 'active' | 'inactive'

/**
 * Builds a normalized tree representation of the raw department list coming from the API.
 * Each department is wrapped in a `DepartmentNode`, linked to its parent, assigned a depth level,
 * and enriched with a breadcrumb-style path for display purposes.
 */
export function buildDepartmentTree(departments: ModelsDepartment[]) {
  const nodeMap = new Map<string, DepartmentNode>()

  departments.forEach((dept, index) => {
    const id = dept.id ?? `temp-${index}`
    const node: DepartmentNode = {
      id,
      name: dept.name ?? 'Unnamed Department',
      code: dept.code ?? undefined,
      description: dept.description ?? undefined,
      isActive: dept.is_active ?? true,
      is_active: dept.is_active ?? true,
      createdAt: dept.created_at,
      updatedAt: dept.updated_at,
      parentId: dept.parent?.id ?? undefined,
      children: [],
      level: 0,
      path: [],
    }

    nodeMap.set(id, node)
  })

  nodeMap.forEach((node) => {
    if (node.parentId && nodeMap.has(node.parentId)) {
      const parent = nodeMap.get(node.parentId)
      parent?.children.push(node)
    }
  })

  const roots: DepartmentNode[] = []

  nodeMap.forEach((node) => {
    if (!node.parentId || !nodeMap.has(node.parentId)) {
      roots.push(node)
    }
  })

  const assignLevels = (current: DepartmentNode, level: number, path: string[]) => {
    current.level = level
    current.path = [...path, current.name]

    current.children
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((child) => assignLevels(child, level + 1, current.path))
  }

  roots.sort((a, b) => a.name.localeCompare(b.name)).forEach((root) => assignLevels(root, 0, []))

  return {
    roots,
    nodeMap,
  }
}

/**
 * Flattens a set of department roots into a depth-first array, preserving the parent/child ordering.
 * Useful when table-based workflows need to operate on every node without losing hierarchy context.
 */
export function flattenDepartmentNodes(nodes: DepartmentNode[]): DepartmentNode[] {
  const list: DepartmentNode[] = []

  const traverse = (currentNodes: DepartmentNode[]) => {
    currentNodes.forEach((node) => {
      list.push(node)
      if (node.children.length) {
        traverse(node.children)
      }
    })
  }

  traverse(nodes)
  return list
}

/**
 * Applies search and status filters to the department hierarchy, returning a pruned tree
 * that preserves ancestors of matching nodes so the hierarchy structure stays navigable.
 */
export function filterDepartmentTree(
  nodes: DepartmentNode[],
  searchTerm: string,
  status: StatusFilter
): DepartmentNode[] {
  const term = searchTerm.trim().toLowerCase()

  const shouldKeep = (node: DepartmentNode): boolean => {
    const matchesStatus =
      status === 'all'
        ? true
        : status === 'active'
        ? node.isActive
        : !node.isActive

    const matchesSearch =
      term.length === 0 ||
      node.name.toLowerCase().includes(term) ||
      (node.code ? node.code.toLowerCase().includes(term) : false) ||
      node.path.join(' ').toLowerCase().includes(term)

    return matchesStatus && matchesSearch
  }

  const filterRecursive = (currentNodes: DepartmentNode[]): DepartmentNode[] => {
    return currentNodes
      .map((node) => {
        const filteredChildren = filterRecursive(node.children)
        const keepNode = shouldKeep(node)

        if (keepNode || filteredChildren.length > 0) {
          return {
            ...node,
            children: filteredChildren,
          }
        }

        return null
      })
      .filter((node): node is DepartmentNode => Boolean(node))
  }

  return filterRecursive(nodes)
}

/**
 * Creates a synthetic mapping between department ids and people, used for UI demos.
 * In the absence of real assignments, the provided users are evenly distributed
 * across the available departments so the workspace visualizations have sample data.
 */
export function createDepartmentUserMap(
  nodes: Map<string, DepartmentNode>,
  userList: DepartmentUser[]
) {
  const ids = Array.from(nodes.keys()).sort()
  const map = new Map<string, DepartmentUser[]>()

  ids.forEach((id) => {
    map.set(id, [])
  })

  if (ids.length === 0) {
    return map
  }

  userList.forEach((user, index) => {
    const departmentId = ids[index % ids.length]
    map.get(departmentId)?.push(user)
  })

  return map
}

/**
 * Produces a deterministic hash for a given string using a simple bitwise algorithm.
 * The result serves as a lightweight seed for pseudorandom generators.
 */
export function hashString(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    // Simple hash with prime multiplication
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

/**
 * Generates a 3x7 availability matrix for a department by seeding a pseudo-random generator
 * with the department id hash. This keeps mock schedule data stable between renders.
 */
export function generateAvailabilityMatrix(departmentId: string) {
  const seed = hashString(departmentId)
  const random = mulberry32(seed)

  const shifts = ['Shift 1', 'Shift 2', 'Shift 3']
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const matrix: number[][] = shifts.map(() =>
    days.map(() => Math.max(0, Math.min(6, Math.floor(random() * 7))))
  )

  return {
    shifts,
    days,
    matrix,
  }
}

/**
 * Lightweight, non-cryptographic pseudo-random generator used solely for demo data.
 */
function mulberry32(seed: number) {
  return function random() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

