import {
  ChevronDown,
  ChevronRight,
  FolderOpen,
  FolderGit2,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DepartmentNode } from '../utils/tree'
import { callTypes } from '../data/data'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import { useApi } from '@/api'

type TreeNodeProps = {
  node: DepartmentNode
  expandedIds: Set<string>
  onToggle: (id: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
}

export function TreeNode({
  node,
  expandedIds,
  onToggle,
  selectedId,
  onSelect,
}: TreeNodeProps) {
  const hasChildren = node.children.length > 0

  const isExpanded = expandedIds.has(node.id)
  const isSelected = selectedId === node.id
  const depthIndent = node.level * 16

  const { useUsers } = useApi()
  const { data: usersData } = useUsers()

  const users: ModelsUser[] = Array.isArray(usersData?.data)
    ? (usersData.data as ModelsUser[])
    : []

  const filteredUsers = users.filter(
    (user) => user.department?.id === node.id
  )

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
              className={cn(
                'rounded-full px-2 py-0 text-[11px]',
                node.isActive ? callTypes.get('active') : callTypes.get('inactive')
              )}
            >
              {node.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            <span>{node.path.slice(0, -1).join(' › ') || 'Root'}</span>
            <span aria-hidden>•</span>
            <span>{filteredUsers.length} users</span>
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
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
