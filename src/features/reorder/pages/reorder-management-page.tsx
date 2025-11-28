import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { Bell, Package, History, Settings } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ReorderKPICards } from '../components/reorder-kpi-cards'
import { PendingAlertsTable } from '../components/pending-alerts-table'
import { AlertDetailDrawer } from '../components/alert-detail-drawer'
import { ResolvedAlerts } from '../components/resolved-alerts'
import { LowStockReport } from '@/features/inventory/stock-global/components/low-stock-report'
import { ReorderSettings } from '../components/reorder-settings'
import { ReorderAlert, AlertDetailData, ReorderKPI } from '../types'
import { toast } from 'sonner'

const route = getRouteApi('/_authenticated/test/')

// Dummy data for demonstration
const dummyKPI: ReorderKPI = {
  total_alerts: 24,
  critical_alerts: 8,
  average_lead_time: 14,
  last_generated: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
  next_check: new Date(Date.now() + 21 * 60 * 60 * 1000).toISOString(), // 21 hours from now
}

const dummyAlerts: ReorderAlert[] = [
  {
    id: '1',
    item_id: 'item-001',
    item_name: 'Steel Plate A4',
    item_sku: 'STL-A4-001',
    item_category: 'Raw Materials',
    item_type: 'Metal',
    current_stock: 45,
    reorder_point: 100,
    safety_stock: 50,
    lead_time_days: 7,
    shortage: 55,
    recommended_quantity: 200,
    status: 'pending',
    priority: 'critical',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Warehouse A',
  },
  {
    id: '2',
    item_id: 'item-002',
    item_name: 'Aluminum Rod 2m',
    item_sku: 'ALU-ROD-2M',
    item_category: 'Raw Materials',
    item_type: 'Metal',
    current_stock: 75,
    reorder_point: 100,
    safety_stock: 40,
    lead_time_days: 10,
    shortage: 25,
    recommended_quantity: 150,
    status: 'pending',
    priority: 'high',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Warehouse B',
  },
  {
    id: '3',
    item_id: 'item-003',
    item_name: 'Copper Wire 10mm',
    item_sku: 'COP-WIRE-10',
    item_category: 'Components',
    item_type: 'Electrical',
    current_stock: 120,
    reorder_point: 150,
    safety_stock: 60,
    lead_time_days: 5,
    shortage: 30,
    recommended_quantity: 100,
    status: 'pending',
    priority: 'medium',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    location: 'Warehouse A',
  },
  {
    id: '4',
    item_id: 'item-004',
    item_name: 'Plastic Pellets Type B',
    item_sku: 'PLA-PEL-B',
    item_category: 'Raw Materials',
    item_type: 'Plastic',
    current_stock: 180,
    reorder_point: 200,
    safety_stock: 80,
    lead_time_days: 14,
    shortage: 20,
    recommended_quantity: 250,
    status: 'processing',
    priority: 'low',
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    location: 'Warehouse C',
  },
  {
    id: '5',
    item_id: 'item-005',
    item_name: 'Rubber Gasket 50mm',
    item_sku: 'RUB-GAS-50',
    item_category: 'Components',
    item_type: 'Rubber',
    current_stock: 30,
    reorder_point: 80,
    safety_stock: 30,
    lead_time_days: 12,
    shortage: 50,
    recommended_quantity: 120,
    status: 'pending',
    priority: 'critical',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Warehouse A',
  },
  {
    id: '6',
    item_id: 'item-006',
    item_name: 'Stainless Bolts M8',
    item_sku: 'SS-BOLT-M8',
    item_category: 'Fasteners',
    item_type: 'Hardware',
    current_stock: 450,
    reorder_point: 500,
    safety_stock: 200,
    lead_time_days: 3,
    shortage: 50,
    recommended_quantity: 300,
    status: 'resolved',
    priority: 'low',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    resolved_by: 'John Smith',
    location: 'Warehouse B',
  },
]

const dummyItemConfigs = [
  {
    item_id: 'item-001',
    item_name: 'Steel Plate A4',
    reorder_point: 100,
    safety_stock: 50,
    lead_time_days: 7,
    auto_alert: true,
  },
  {
    item_id: 'item-002',
    item_name: 'Aluminum Rod 2m',
    reorder_point: 100,
    safety_stock: 40,
    lead_time_days: 10,
    auto_alert: true,
  },
  {
    item_id: 'item-003',
    item_name: 'Copper Wire 10mm',
    reorder_point: 150,
    safety_stock: 60,
    lead_time_days: 5,
    auto_alert: true,
  },
]

export function ReorderManagementPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const activeTab = (search as any).tab ?? 'pending'

  const [selectedAlert, setSelectedAlert] = useState<AlertDetailData | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleTabChange = (value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        tab: value as 'pending' | 'resolved' | 'low-stock' | 'settings',
      }),
    })
  }

  const handleViewDetail = (alert: ReorderAlert) => {
    // Enhance alert with additional detail data
    const detailData: AlertDetailData = {
      ...alert,
      stock_trend: [
        { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), quantity: 250 },
        { date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), quantity: 220 },
        { date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), quantity: 180 },
        { date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), quantity: 150 },
        { date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), quantity: 110 },
        { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), quantity: 70 },
        { date: new Date().toISOString(), quantity: alert.current_stock },
      ],
      location_breakdown: [
        { location_id: 'loc-1', location_name: 'Main Warehouse', quantity: Math.floor(alert.current_stock * 0.6), percentage: 60 },
        { location_id: 'loc-2', location_name: 'Production Floor', quantity: Math.floor(alert.current_stock * 0.3), percentage: 30 },
        { location_id: 'loc-3', location_name: 'Storage Area B', quantity: Math.floor(alert.current_stock * 0.1), percentage: 10 },
      ],
      recent_movements: [
        {
          id: 'mov-1',
          type: 'out',
          quantity: 50,
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          reference: 'PO-2024-001',
          notes: 'Production order fulfillment',
        },
        {
          id: 'mov-2',
          type: 'out',
          quantity: 30,
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          reference: 'PO-2024-002',
          notes: 'Customer order',
        },
        {
          id: 'mov-3',
          type: 'in',
          quantity: 100,
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          reference: 'GRN-2024-045',
          notes: 'Supplier delivery',
        },
      ],
    }

    setSelectedAlert(detailData)
    setDrawerOpen(true)
  }

  const handleResolve = (id: string) => {
    toast.success(`Alert ${id} marked as resolved`)
  }

  const handleBatchResolve = (ids: string[]) => {
    toast.success(`${ids.length} alerts marked as resolved`)
  }

  const handleCreateMaterialRequest = (alert: ReorderAlert | AlertDetailData) => {
    toast.info(`Creating material request for ${alert.item_name}`)
    // In real app, this would open a dialog or navigate to MR creation
  }

  const handleCreatePurchaseOrder = (alert: ReorderAlert | AlertDetailData) => {
    toast.info(`Creating purchase order for ${alert.item_name}`)
    // In real app, this would open a dialog or navigate to PO creation
  }

  const handleRunCheck = () => {
    toast.success('Running reorder check...')
  }

  const handleGenerateAlerts = () => {
    toast.success('Generating alerts...')
  }

  const handleExport = () => {
    toast.success('Exporting data...')
  }

  const handleSaveGlobalSettings = (settings: any) => {
    toast.success('Global settings saved successfully')
    console.log('Saving global settings:', settings)
  }

  const handleSaveItemConfig = (itemId: string, config: any) => {
    toast.success(`Settings saved for item ${itemId}`)
    console.log('Saving item config:', itemId, config)
  }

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

      <Main>
        <div className='space-y-6'>
          {/* Page Header */}
          <div>
            <div className='flex items-start justify-between'>
              <div>
                <h2 className='text-3xl font-bold tracking-tight'>
                  Reorder Management
                </h2>
                <p className='text-muted-foreground text-sm'>
                  Monitor stock levels, manage reorder alerts, and automate
                  replenishment.
                </p>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <ReorderKPICards
            data={dummyKPI}
            onRunCheck={handleRunCheck}
            onGenerateAlerts={handleGenerateAlerts}
            onExport={handleExport}
          />

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className='space-y-6'
          >
            <TabsList className='grid w-full grid-cols-4'>
              <TabsTrigger value='pending' className='gap-2'>
                <Bell className='h-4 w-4' />
                Pending Alerts
              </TabsTrigger>
              <TabsTrigger value='resolved' className='gap-2'>
                <History className='h-4 w-4' />
                Resolved
              </TabsTrigger>
              <TabsTrigger value='low-stock' className='gap-2'>
                <Package className='h-4 w-4' />
                Low Stock Report
              </TabsTrigger>
              <TabsTrigger value='settings' className='gap-2'>
                <Settings className='h-4 w-4' />
                Settings
              </TabsTrigger>
            </TabsList>

            {/* Pending Alerts Tab */}
            <TabsContent value='pending' className='space-y-4'>
              <PendingAlertsTable
                data={dummyAlerts}
                onResolve={handleResolve}
                onCreateMaterialRequest={handleCreateMaterialRequest}
                onCreatePurchaseOrder={handleCreatePurchaseOrder}
                onViewDetail={handleViewDetail}
                onBatchResolve={handleBatchResolve}
              />
            </TabsContent>

            {/* Resolved Alerts Tab */}
            <TabsContent value='resolved' className='space-y-4'>
              <ResolvedAlerts
                data={dummyAlerts}
                onViewDetail={handleViewDetail}
                onExport={handleExport}
              />
            </TabsContent>

            {/* Low Stock Report Tab */}
            <TabsContent value='low-stock' className='space-y-4'>
              <LowStockReport />
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value='settings' className='space-y-4'>
              <ReorderSettings
                itemConfigs={dummyItemConfigs}
                onSaveGlobal={handleSaveGlobalSettings}
                onSaveItem={handleSaveItemConfig}
              />
            </TabsContent>
          </Tabs>
        </div>
      </Main>

      {/* Alert Detail Drawer */}
      <AlertDetailDrawer
        alert={selectedAlert}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onResolve={handleResolve}
        onCreateMaterialRequest={handleCreateMaterialRequest}
        onCreatePurchaseOrder={handleCreatePurchaseOrder}
      />
    </>
  )
}
