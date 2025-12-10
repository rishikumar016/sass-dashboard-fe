import { ModelsCategory } from 'client'

export type CategoryNode = ModelsCategory & {
  id: string
  children: CategoryNode[]
  level: number
  path: string[]
}

/**
 * Builds a normalized tree representation of the raw category list coming from the API.
 * Each category is wrapped in a `CategoryNode`, linked to its parent, assigned a depth level,
 * and enriched with a breadcrumb-style path for display purposes.
 */
export function buildCategoryTree(categories: ModelsCategory[]) {
  const nodeMap = new Map<string, CategoryNode>()

  categories.forEach((category, index) => {
    const id = category.id ?? `temp-${index}`
    const node: CategoryNode = {
      ...category,
      id,
      name: category.name ?? 'Unnamed Category',
      description: category.description ?? undefined,
      is_active: category.is_active ?? true,
      created_at: category.created_at,
      updated_at: category.updated_at,
      parent: category.parent,
      parent_id: category.parent_id,
      children: [],
      level: 0,
      path: [],
    }

    nodeMap.set(id, node)
  })

  nodeMap.forEach((node) => {
    if (node.parent_id && nodeMap.has(node.parent_id)) {
      const parent = nodeMap.get(node.parent_id)
      parent?.children.push(node)
    }
  })

  const roots: CategoryNode[] = []

  nodeMap.forEach((node) => {
    if (!node.parent_id || !nodeMap.has(node.parent_id)) {
      roots.push(node)
    }
  })

  const assignLevels = (
    current: CategoryNode,
    level: number,
    path: string[]
  ) => {
    current.level = level
    current.path = [...path, current.name ?? '']

    current.children
      .sort((a, b) => a.name?.localeCompare(b.name ?? '') ?? 0)
      .forEach((child) => assignLevels(child, level + 1, current.path))
  }

  roots
    .sort((a, b) => a.name?.localeCompare(b.name ?? '') ?? 0)
    .forEach((root) => assignLevels(root, 0, []))

  return {
    roots,
    nodeMap,
  }
}

/**
 * Flattens a set of category roots into a depth-first array, preserving the parent/child ordering.
 * Useful when table-based workflows need to operate on every node without losing hierarchy context.
 */
export function flattenCategoryNodes(nodes: CategoryNode[]): CategoryNode[] {
  const list: CategoryNode[] = []

  const traverse = (currentNodes: CategoryNode[]) => {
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
