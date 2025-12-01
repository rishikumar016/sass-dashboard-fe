import { getRouteApi } from '@tanstack/react-router'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { MaterialRequestPrimaryButtons } from './components/material-request-primary-buttons'
import { MaterialRequestTable } from './components/material-request-table'

const route = getRouteApi('/_authenticated/test/')

// Mock data for demonstration
const mockData = [
  {
    id: '1',
    request_number: 'MR-2025-12-0001',
    title: 'Raw materials for Production Order #12345',
    description: 'Materials needed for production batch',
    status: 'PENDING',
    priority: 'HIGH',
    type: 'PRODUCTION',
    required_by_date: '2025-12-15T00:00:00Z',
    requested_date: '2025-12-01T00:00:00Z',
    fulfillment_percent: 0,
    is_urgent: true,
    department: { name: 'Production' },
    requested_by_user: { full_name: 'John Doe' },
    items: [{ id: '1' }, { id: '2' }],
  },
  {
    id: '2',
    request_number: 'MR-2025-12-0002',
    title: 'Maintenance spare parts for machinery',
    description: 'Quarterly maintenance requirements',
    status: 'APPROVED',
    priority: 'MEDIUM',
    type: 'MAINTENANCE',
    required_by_date: '2025-12-20T00:00:00Z',
    requested_date: '2025-11-28T00:00:00Z',
    fulfillment_percent: 45,
    is_urgent: false,
    department: { name: 'Maintenance' },
    requested_by_user: { full_name: 'Jane Smith' },
    items: [{ id: '3' }, { id: '4' }, { id: '5' }],
  },
  {
    id: '3',
    request_number: 'MR-2025-12-0003',
    title: 'Stock replenishment - Copper wire',
    description: 'Restock inventory below reorder point',
    status: 'FULFILLED',
    priority: 'LOW',
    type: 'STOCK_REPLENISHMENT',
    required_by_date: '2025-12-10T00:00:00Z',
    requested_date: '2025-11-25T00:00:00Z',
    fulfillment_percent: 100,
    is_urgent: false,
    department: { name: 'Store' },
    requested_by_user: { full_name: 'Bob Wilson' },
    items: [{ id: '6' }],
  },
  {
    id: '4',
    request_number: 'MR-2025-11-0045',
    title: 'Critical components for urgent order',
    description: 'Customer escalation - priority delivery',
    status: 'PARTIALLY_FULFILLED',
    priority: 'CRITICAL',
    type: 'PRODUCTION',
    required_by_date: '2025-11-30T00:00:00Z',
    requested_date: '2025-11-29T00:00:00Z',
    fulfillment_percent: 60,
    is_urgent: true,
    department: { name: 'Production' },
    requested_by_user: { full_name: 'Sarah Johnson' },
    items: [{ id: '7' }, { id: '8' }],
  },
  {
    id: '5',
    request_number: 'MR-2025-12-0004',
    title: 'Project materials for new facility',
    description: 'Construction project materials',
    status: 'DRAFT',
    priority: 'MEDIUM',
    type: 'PROJECT',
    required_by_date: '2026-01-15T00:00:00Z',
    requested_date: '2025-12-01T00:00:00Z',
    fulfillment_percent: 0,
    is_urgent: false,
    department: { name: 'Projects' },
    requested_by_user: { full_name: 'Mike Brown' },
    items: [{ id: '9' }, { id: '10' }, { id: '11' }],
  },
]

export function MaterialRequests() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              Material Requests
            </h2>
            <p className='text-muted-foreground'>
              Request and track materials for production, maintenance, and projects.
            </p>
          </div>
          <MaterialRequestPrimaryButtons />
        </div>
        <MaterialRequestTable data={mockData} search={search} navigate={navigate} />
      </Main>
    </>
  )
}
