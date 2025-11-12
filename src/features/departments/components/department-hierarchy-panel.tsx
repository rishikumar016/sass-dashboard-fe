import { useEffect, useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  FolderGit2,
  FolderOpen,
  Search,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  type DepartmentNode,
  type StatusFilter,
  filterDepartmentTree,
} from '../utils/tree'

type DepartmentHierarchyPanelProps = {
  nodes: DepartmentNode[]
  rawNodes: DepartmentNode[]
  selectedId?: string | null
  onSelect: (id: string) => void
  searchTerm: string
  onSearchTermChange: (value: string) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (value: StatusFilter) => void
  userCounts: Map<string, number>
}

export function DepartmentHierarchyPanel({
  nodes,
  rawNodes,
  selectedId,
  onSelect,
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusFilterChange,
  userCounts,
}: DepartmentHierarchyPanelProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const filteredTree = useMemo(
    () => filterDepartmentTree(nodes, searchTerm, statusFilter),
    [nodes, searchTerm, statusFilter]
  )

  useEffect(() => {
    if (searchTerm.trim()) {
      // Expand all nodes in the filtered tree when searching
      const ids = new Set<string>()
      const collect = (items: DepartmentNode[]) => {
        items.forEach((item) => {
          ids.add(item.id)
          if (item.children.length) {
            collect(item.children)
          }
        })
      }
      collect(filteredTree)
      setExpandedIds(ids)
    } else if (expandedIds.size === 0 && filteredTree.length) {
      // Expand the first level by default
      const firstLevel = new Set<string>()
      filteredTree.forEach((item) => {
        firstLevel.add(item.id)
      })
      setExpandedIds(firstLevel)
    }
  }, [filteredTree, searchTerm])

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const expandAll = () => {
    const all = new Set<string>()
    const collect = (items: DepartmentNode[]) => {
      items.forEach((item) => {
        all.add(item.id)
        if (item.children.length) {
          collect(item.children)
        }
      })
    }
    collect(nodes)
    setExpandedIds(all)
  }

  const collapseAll = () => {
    setExpandedIds(new Set())
  }

  const totalUsers = useMemo(() => {
    let total = 0
    rawNodes.forEach((node) => {
      total += userCounts.get(node.id) ?? 0
    })
    return total
  }, [rawNodes, userCounts])

  const statusFilters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ]

  return (
    <aside className='border-border bg-card flex min-h-[540px] flex-col rounded-xl border'>
      <header className='border-border flex flex-col gap-4 border-b p-4'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-muted-foreground text-sm font-medium'>
              Departments
            </p>
            <div className='text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs'>
              <span>{rawNodes.length} total</span>
              <span aria-hidden>•</span>
              <span>{totalUsers} users mapped</span>
            </div>
          </div>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => onSearchTermChange('')}
            aria-label='Clear search'
            className={cn(
              'size-9',
              searchTerm ? 'opacity-100' : 'opacity-50 hover:opacity-100'
            )}
          >
            <FolderGit2 className='size-4' />
          </Button>
        </div>

        <div className='relative'>
          <Search className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2' />
          <Input
            value={searchTerm}
            onChange={(event) => onSearchTermChange(event.target.value)}
            placeholder='Search departments...'
            className='pl-9'
          />
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {statusFilters.map((option) => (
            <Button
              key={option.value}
              variant={statusFilter === option.value ? 'default' : 'outline'}
              size='sm'
              onClick={() => onStatusFilterChange(option.value)}
              className='h-8 rounded-full'
            >
              {option.label}
            </Button>
          ))}
        </div>

        <div className='flex items-center gap-2'>
          <Button variant='ghost' size='sm' className='h-8' onClick={expandAll}>
            Expand all
          </Button>
          <Button
            variant='ghost'
            size='sm'
            className='h-8'
            onClick={collapseAll}
          >
            Collapse all
          </Button>
        </div>
      </header>

      <ScrollArea className='flex-1 px-2 py-2'>
        <nav aria-label='Department hierarchy' className='space-y-1'>
          {filteredTree.length === 0 ? (
            <div className='border-border bg-muted/30 text-muted-foreground mx-2 mt-8 rounded-lg border border-dashed p-6 text-center text-sm'>
              No departments match the current filters.
            </div>
          ) : (
            filteredTree.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                expandedIds={expandedIds}
                onToggle={toggleExpand}
                onSelect={onSelect}
                selectedId={selectedId ?? null}
                userCounts={userCounts}
              />
            ))
          )}
        </nav>
      </ScrollArea>

      {/* <footer className='border-t border-border p-4'>
        <div className='space-y-2 text-xs text-muted-foreground'>
          <div className='flex items-center justify-between'>
            <span>Legend</span>
            <div className='flex items-center gap-2'>
              <Badge variant='outline' className='rounded-full px-2 py-0'>
                <Users className='me-1 size-3.5' /> users
              </Badge>
              <Badge variant='outline' className='rounded-full px-2 py-0'>
                Active
              </Badge>
            </div>
          </div>
          <Separator />
          <p>
            Drag and drop interactions are coming soon. For now, use the action
            buttons to reorganize the hierarchy.
          </p>
        </div>
      </footer> */}
      <footer className='border-border border-t p-4'>
        <p className='text-muted-foreground text-xs'>
          Showing {filteredTree.length} departments (API total: {rawNodes.length}).
          Adjust filters or search to refine the view.
        </p>
      </footer>
    </aside>
  )
}

type TreeNodeProps = {
  node: DepartmentNode
  expandedIds: Set<string>
  selectedId: string | null
  onToggle: (id: string) => void
  onSelect: (id: string) => void
  userCounts: Map<string, number>
}

function TreeNode({
  node,
  expandedIds,
  selectedId,
  onToggle,
  onSelect,
  userCounts,
}: TreeNodeProps) {
  const isExpanded = expandedIds.has(node.id)
  const isSelected = selectedId === node.id
  const hasChildren = node.children.length > 0
  const depthIndent = node.level * 16
  const userCount = userCounts.get(node.id) ?? 0

  return (
    <div key={node.id}>
      <div
        role='button'
        tabIndex={0}
        onClick={() => onSelect(node.id)}
        onKeyUp={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            onSelect(node.id)
          }
        }}
        className={cn(
          'group flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 transition-colors',
          isSelected
            ? 'bg-primary/10 text-primary-foreground ring-primary/40 dark:text-primary ring-1'
            : 'hover:bg-muted'
        )}
        style={{ paddingLeft: depthIndent + 8 }}
      >
        {hasChildren ? (
          <button
            type='button'
            className='hover:bg-muted-foreground/10 flex size-7 items-center justify-center rounded-md transition-colors'
            onClick={(event) => {
              event.stopPropagation()
              onToggle(node.id)
            }}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronDown className='size-4' />
            ) : (
              <ChevronRight className='size-4' />
            )}
          </button>
        ) : (
          <span className='bg-muted-foreground/40 mx-3.5 block size-1.5 rounded-full' />
        )}

        {hasChildren ? (
          isExpanded ? (
            <FolderOpen className='text-primary size-4' aria-hidden />
          ) : (
            <FolderGit2 className='text-primary size-4' aria-hidden />
          )
        ) : (
          <Users className='text-muted-foreground size-4' aria-hidden />
        )}

        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='flex items-center gap-2'>
            <span className='truncate text-sm font-medium'>{node.name}</span>
            {node.code ? (
              <span className='bg-muted text-muted-foreground truncate rounded-md px-1.5 py-0.5 font-mono text-[11px] uppercase'>
                {node.code}
              </span>
            ) : null}
            <Badge
              variant={node.isActive ? 'outline' : 'destructive'}
              className='rounded-full px-2 py-0 text-[11px]'
            >
              {node.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            <span>{node.path.slice(0, -1).join(' › ') || 'Root'}</span>
            <span aria-hidden>•</span>
            <span>{userCount} users</span>
          </div>
        </div>
      </div>

      {hasChildren && isExpanded ? (
        <div className='space-y-1'>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              expandedIds={expandedIds}
              onToggle={onToggle}
              onSelect={onSelect}
              selectedId={selectedId}
              userCounts={userCounts}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
