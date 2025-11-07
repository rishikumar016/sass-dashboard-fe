import { Shield, UserCheck, Users, CreditCard, Eye } from 'lucide-react'
import { type UserStatus } from './schema'

export const callTypes = new Map<UserStatus, string>([
  ['active', 'bg-teal-100/30 text-teal-900 dark:text-teal-200 border-teal-200'],
  ['inactive', 'bg-neutral-300/40 border-neutral-300'],
  ['invited', 'bg-sky-200/40 text-sky-900 dark:text-sky-100 border-sky-300'],
  [
    'suspended',
    'bg-destructive/10 dark:bg-destructive/50 text-destructive dark:text-primary border-destructive/10',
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
  },
  {
    id: 'admin',
    value: 'Admin',
    label: 'Admin',
    priority: 90,
    icon: UserCheck,
  },
  {
    id: 'production_manager',
    value: 'ProductionManager',
    label: 'Production Manager',
    priority: 70,
    icon: Users,
  },
  {
    id: 'inventory_manager',
    value: 'InventoryManager',
    label: 'Inventory Manager',
    priority: 70,
    icon: CreditCard,
  },
  {
    id: 'procurement_manager',
    value: 'ProcurementManager',
    label: 'Procurement Manager',
    priority: 70,
    icon: Users,
  },
  {
    id: 'quality_inspector',
    value: 'QualityInspector',
    label: 'Quality Inspector',
    priority: 60,
    icon: Users,
  },
  {
    id: 'operator',
    value: 'Operator',
    label: 'Operator',
    priority: 40,
    icon: Users,
  },
  {
    id: 'viewer',
    value: 'Viewer',
    label: 'Viewer',
    priority: 10,
    icon: Eye,
  },
] as const
