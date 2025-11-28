export type AlertStatus = 'pending' | 'resolved' | 'processing'
export type AlertPriority = 'critical' | 'high' | 'medium' | 'low'

export interface ReorderAlert {
  id: string
  item_id: string
  item_name: string
  item_sku: string
  item_category?: string
  item_type?: string
  current_stock: number
  reorder_point: number
  safety_stock: number
  lead_time_days: number
  shortage: number
  recommended_quantity: number
  status: AlertStatus
  priority: AlertPriority
  created_at: string
  resolved_at?: string
  resolved_by?: string
  notes?: string
  location?: string
}

export interface StockLocation {
  location_id: string
  location_name: string
  quantity: number
  percentage: number
}

export interface StockMovement {
  id: string
  type: 'in' | 'out' | 'transfer' | 'adjustment'
  quantity: number
  date: string
  reference?: string
  notes?: string
}

export interface ReorderKPI {
  total_alerts: number
  critical_alerts: number
  average_lead_time: number
  last_generated: string
  next_check: string
}

export interface AlertDetailData extends ReorderAlert {
  stock_trend: Array<{
    date: string
    quantity: number
  }>
  location_breakdown: StockLocation[]
  recent_movements: StockMovement[]
}

export interface ReorderFilters {
  status?: AlertStatus[]
  priority?: AlertPriority[]
  category?: string[]
  item_type?: string[]
  location?: string[]
  search?: string
}
