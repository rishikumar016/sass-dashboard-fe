import {
  AudioWaveform,
  BarChart3,
  Box,
  Boxes,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Cog,
  Command,
  Database,
  Factory,
  FileText,
  FileX,
  GalleryVerticalEnd,
  GitBranch,
  ListTree,
  MapPin,
  Package,
  Route,
  Settings,
  Shapes,
  ShieldCheck,
  Star,
  Store,
  Timer,
  UserCog,
  Users,
} from 'lucide-react'

import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'Shadcn Admin',
      logo: Command,
      plan: 'Vite + ShadcnUI',
    },
    {
      name: 'Acme Inc',
      logo: GalleryVerticalEnd,
      plan: 'Enterprise',
    },
    {
      name: 'Acme Corp.',
      logo: AudioWaveform,
      plan: 'Startup',
    },
  ],
  navGroups: [
    {
      title: '🧩 General',

      // icon: Users,
      items: [
        {
          title: 'Users',
          url: '/users',
          icon: Users,
        },
        // {
        //   title: 'Roles & Permissions',
        //   url: '/roles',
        //   icon: ShieldCheck,
        // },
        {
          title: 'Departments',
          url: '/departments',
          icon: Building2,
        },
        {
          title: 'Artifact Masters',
          url: '/artifact-masters',
          icon: Box,
        },
        {
          title: 'Work Centers',
          url: '/work-centers',
          icon: Factory,
        },
        {
          title: 'Processes',
          url: '/processes',
          icon: GitBranch,
        },
        {
          title: 'BOM',
          url: '/bom',
          icon: ListTree,
        },
        {
          title: 'Routings',
          url: '/routings',
          icon: Route,
        },
      ],
    },
    {
      title: '📦 Inventory & Materials',
      items: [
        {
          title: 'Inventory & Materials',
          icon: Boxes,
          items: [
            {
              title: 'Categories',
              url: '/inventory/categories',
              icon: ListTree,
            },
            {
              title: 'Locations',
              url: '/inventory/locations',
              icon: MapPin,
            },
            {
              title: 'Items',
              url: '/inventory/items',
              icon: Package,
            },
            {
              title: 'Stock',
              url: '/inventory/stock',
              icon: BarChart3,
            },
            {
              title: 'Reorder',
              url: '/inventory/reorder-management',
              icon: Shapes,
            },
          ],
        },
      ],
    },
    {
      title: '💼 Procurement',
      items: [
        {
          title: 'Procurement',
          icon: ClipboardList,
          items: [
            {
              title: 'Material Requests',
              url: '/procurement/material-request',
              icon: FileText,
            },
            {
              title: 'RFQs',
              url: '/procurement/rfqs',
              icon: FileText,
            },
            {
              title: 'Quotations',
              url: '/procurement/quotations',
              icon: ClipboardList,
            },
            {
              title: 'Purchase Orders',
              url: '/procurement/purchase-orders',
              icon: ClipboardList,
            },
            {
              title: 'GRNs',
              url: '/procurement/grns',
              icon: ClipboardCheck,
            },
            {
              title: 'Vendors',
              url: '/procurement/vendors',
              icon: Store,
            },
            {
              title: 'Vendor Evaluations',
              url: '/procurement/vendor-evaluations',
              icon: Star,
            },
          ],
        },
      ],
    },
    {
      title: '🧰 Production',
      items: [
        {
          title: 'Production',
          icon: Factory,
          items: [
            {
              title: 'Work Orders',
              url: '/production/work-orders',
              icon: ClipboardCheck,
            },
            {
              title: 'Operations',
              url: '/production/operations',
              icon: Cog,
            },
            {
              title: 'Job Assignments',
              url: '/production/job-assignments',
              icon: UserCog,
            },
            {
              title: 'Time Logs',
              url: '/production/time-logs',
              icon: Timer,
            },
          ],
        },
      ],
    },
    {
      title: '🧪 Quality & Inspection',
      items: [
        {
          title: 'Quality & Inspection',
          icon: ShieldCheck,
          items: [
            {
              title: 'Inspection Plans',
              url: '/quality/inspection-plans',
              icon: ClipboardCheck,
            },
            {
              title: 'Checkpoints',
              url: '/quality/checkpoints',
              icon: ShieldCheck,
            },
            {
              title: 'NCRs',
              url: '/quality/ncrs',
              icon: FileX,
            },
            {
              title: 'Approvals',
              url: '/quality/approvals',
              icon: CheckCircle2,
            },
          ],
        },
      ],
    },
    {
      title: '📈 Reports & Analytics',
      items: [
        {
          title: 'Reports & Analytics',
          icon: BarChart3,
          items: [
            {
              title: 'Production',
              url: '/reports/production',
              icon: BarChart3,
            },
            {
              title: 'Procurement',
              url: '/reports/procurement',
              icon: ClipboardList,
            },
            {
              title: 'Inventory',
              url: '/reports/inventory',
              icon: Boxes,
            },
            {
              title: 'Quality',
              url: '/reports/quality',
              icon: CheckCircle2,
            },
            {
              title: 'Cost',
              url: '/reports/cost',
              icon: Calculator,
            },
          ],
        },
      ],
    },
    {
      title: '⚙️ System Administration',
      items: [
        {
          title: 'System Administration',
          icon: Settings,
          items: [
            {
              title: 'Settings',
              url: '/admin/settings',
              icon: Settings,
            },
            {
              title: 'Backup & Restore',
              url: '/admin/backup-restore',
              icon: Database,
            },
            {
              title: 'Audit Logs',
              url: '/admin/audit-logs',
              icon: FileText,
            },
          ],
        },
      ],
    },
  ],
}
