import { Shield, UserCheck, Users, CreditCard, Eye } from 'lucide-react'
import { type UserStatus } from './schema'

export const callTypes = new Map<UserStatus, string>([
  [
    'active',
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 dark:border-emerald-500/50',
  ],
  [
    'inactive',
    'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30 dark:border-slate-500/50',
  ],
  [
    'invited',
    'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30 dark:border-blue-500/50',
  ],
  [
    'suspended',
    'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30 dark:border-red-500/50',
  ],
])

export const roles = [
  {
    label: 'Superadmin',
    value: 'superadmin',
    icon: Shield,
  },
  {
    label: 'Admin',
    value: 'admin',
    icon: UserCheck,
  },
  {
    label: 'Manager',
    value: 'manager',
    icon: Users,
  },
  {
    label: 'Cashier',
    value: 'cashier',
    icon: CreditCard,
  },
] as const

export const PredefinedRoles = [
  {
    id: 'superadmin',
    value: 'SuperAdmin',
    label: 'Super Admin',
    priority: 100,
    icon: Shield,
    badgeClass:
      'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30 dark:border-purple-500/50',
  },
  {
    id: 'admin',
    value: 'Admin',
    label: 'Admin',
    priority: 90,
    icon: UserCheck,
    badgeClass:
      'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30 dark:border-indigo-500/50',
  },
  {
    id: 'production_manager',
    value: 'ProductionManager',
    label: 'Production Manager',
    priority: 70,
    icon: Users,
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 dark:border-amber-500/50',
  },
  {
    id: 'inventory_manager',
    value: 'InventoryManager',
    label: 'Inventory Manager',
    priority: 70,
    icon: CreditCard,
    badgeClass:
      'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/30 dark:border-cyan-500/50',
  },
  {
    id: 'procurement_manager',
    value: 'ProcurementManager',
    label: 'Procurement Manager',
    priority: 70,
    icon: Users,
    badgeClass:
      'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/30 dark:border-teal-500/50',
  },
  {
    id: 'quality_inspector',
    value: 'QualityInspector',
    label: 'Quality Inspector',
    priority: 60,
    icon: Users,
    badgeClass:
      'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30 dark:border-pink-500/50',
  },
  {
    id: 'operator',
    value: 'Operator',
    label: 'Operator',
    priority: 40,
    icon: Users,
    badgeClass:
      'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30 dark:border-orange-500/50',
  },
  {
    id: 'viewer',
    value: 'Viewer',
    label: 'Viewer',
    priority: 10,
    icon: Eye,
    badgeClass:
      'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30 dark:border-slate-500/50',
  },
] as const
