export type WorkCenterStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DOWN'
export type WorkCenterType =
  | 'MACHINE'
  | 'ASSEMBLY_LINE'
  | 'MANUAL_WORKSTATION'
  | 'INSPECTION_STATION'

export type ScheduleEntryStatus =
  | 'COMPLETED'
  | 'RUNNING'
  | 'SCHEDULED'
  | 'AVAILABLE'

export type ScheduleEntry = {
  id: string
  jobCode: string
  product: string
  start: string
  end: string
  durationHours: number
  quantity: number
  utilizationPercent: number
  status: ScheduleEntryStatus
}

export type UtilizationSnapshot = {
  label: string
  utilization: number
  trend: 'up' | 'down' | 'flat'
}

export type PerformanceMetrics = {
  today: UtilizationSnapshot
  week: UtilizationSnapshot
  month: UtilizationSnapshot
  idleHours: number
  downtimeHours: number
}

export type EquipmentAssociation = {
  id: string
  name: string
  status: 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE'
  nextMaintenance?: string
}

export type WorkCenter = {
  id: string
  work_center_code: string
  work_center_name: string
  work_center_type: WorkCenterType
  description: string
  notes?: string
  is_active: boolean
  available_hours_per_day: number
  capacity_per_shift: number
  labor_rate_per_hour: number
  overhead_rate_per_hour: number
  location_id: string
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  deleted_at?: string
  operational_state: WorkCenterStatus
  organizational_context: {
    department_id: string
    department_name: string
    plant_name: string
  }
  scheduling_summary: {
    timezone: string
    shifts_per_day: number
    next_maintenance_at?: string
  }
  utilization_snapshot: {
    utilization_percent: number
    scheduled_units_today: number
    total_units_capacity: number
    available_units: number
  }
  schedule_today: ScheduleEntry[]
  heatmap: number[]
  performance: PerformanceMetrics
  equipment: EquipmentAssociation[]
}

export const workCenters: WorkCenter[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    work_center_code: 'WC-001',
    work_center_name: 'CNC Mill Station 1',
    work_center_type: 'MACHINE',
    description: 'High-precision CNC milling center for metal parts.',
    notes: 'Calibrate probing arm weekly.',
    is_active: true,
    available_hours_per_day: 16,
    capacity_per_shift: 120,
    labor_rate_per_hour: 25,
    overhead_rate_per_hour: 15,
    location_id: 'plant-a-machining',
    created_at: '2025-01-20T10:00:00Z',
    created_by: 'Neeraj Mehta',
    updated_at: '2025-11-10T08:30:00Z',
    updated_by: 'Seema Rao',
    operational_state: 'ACTIVE',
    organizational_context: {
      department_id: 'dept-machining',
      department_name: 'Machining',
      plant_name: 'Plant A • Bay 1',
    },
    scheduling_summary: {
      timezone: 'Asia/Kolkata',
      shifts_per_day: 2,
      next_maintenance_at: '2025-11-20T08:00:00Z',
    },
    utilization_snapshot: {
      utilization_percent: 72,
      scheduled_units_today: 108,
      total_units_capacity: 150,
      available_units: 42,
    },
    schedule_today: [
      {
        id: 'sch-cnc-01',
        jobCode: 'WO-2025-1401',
        product: 'Valve Block',
        start: '06:00',
        end: '08:00',
        durationHours: 2,
        quantity: 24,
        utilizationPercent: 30,
        status: 'COMPLETED',
      },
      {
        id: 'sch-cnc-02',
        jobCode: 'WO-2025-1406',
        product: 'Actuator Housing',
        start: '08:15',
        end: '12:00',
        durationHours: 3.75,
        quantity: 36,
        utilizationPercent: 40,
        status: 'RUNNING',
      },
      {
        id: 'sch-cnc-03',
        jobCode: '—',
        product: 'Available slot',
        start: '12:15',
        end: '13:00',
        durationHours: 0.75,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-cnc-04',
        jobCode: 'WO-2025-1410',
        product: 'Pump Plate',
        start: '13:00',
        end: '16:30',
        durationHours: 3.5,
        quantity: 48,
        utilizationPercent: 45,
        status: 'SCHEDULED',
      },
    ],
    heatmap: [1, 1, 1, 1, 0, 0, 1],
    performance: {
      today: { label: 'Today', utilization: 72, trend: 'up' },
      week: { label: 'This Week', utilization: 74, trend: 'flat' },
      month: { label: 'This Month', utilization: 71, trend: 'down' },
      idleHours: 1.25,
      downtimeHours: 0.5,
    },
    equipment: [
      {
        id: 'eq-cnc-01',
        name: 'Tool Magazine A',
        status: 'IN_USE',
      },
      {
        id: 'eq-cnc-02',
        name: 'Probing Arm',
        status: 'AVAILABLE',
      },
      {
        id: 'eq-cnc-03',
        name: 'Coolant Pump',
        status: 'MAINTENANCE',
        nextMaintenance: '2025-11-20',
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440010',
    work_center_code: 'WC-014',
    work_center_name: 'Glazing Assembly Line',
    work_center_type: 'ASSEMBLY_LINE',
    description: 'Automated glazing line with dual spray booths.',
    notes: 'Currently undergoing nozzle replacement.',
    is_active: false,
    available_hours_per_day: 10,
    capacity_per_shift: 300,
    labor_rate_per_hour: 32,
    overhead_rate_per_hour: 25,
    location_id: 'plant-b-finishing',
    created_at: '2024-06-11T05:00:00Z',
    created_by: 'Operations Team',
    updated_at: '2025-11-08T12:10:00Z',
    updated_by: 'Maintenance Planner',
    operational_state: 'MAINTENANCE',
    organizational_context: {
      department_id: 'dept-finishing',
      department_name: 'Finishing',
      plant_name: 'Plant B • Line 2',
    },
    scheduling_summary: {
      timezone: 'Asia/Kolkata',
      shifts_per_day: 1,
      next_maintenance_at: '2025-11-15T06:00:00Z',
    },
    utilization_snapshot: {
      utilization_percent: 0,
      scheduled_units_today: 0,
      total_units_capacity: 300,
      available_units: 300,
    },
    schedule_today: [
      {
        id: 'sch-glaze-01',
        jobCode: '—',
        product: 'Maintenance window',
        start: '08:00',
        end: '11:00',
        durationHours: 3,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-glaze-02',
        jobCode: '—',
        product: 'Calibration',
        start: '11:00',
        end: '14:30',
        durationHours: 3.5,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-glaze-03',
        jobCode: 'WO-2025-1505',
        product: 'Premium Vase Finish',
        start: '15:00',
        end: '18:00',
        durationHours: 3,
        quantity: 180,
        utilizationPercent: 30,
        status: 'SCHEDULED',
      },
    ],
    heatmap: [0, 0, 0, 0, 0, 0, 0],
    performance: {
      today: { label: 'Today', utilization: 0, trend: 'down' },
      week: { label: 'This Week', utilization: 25, trend: 'down' },
      month: { label: 'This Month', utilization: 42, trend: 'down' },
      idleHours: 6,
      downtimeHours: 2,
    },
    equipment: [
      {
        id: 'eq-glaze-01',
        name: 'Spray Booth A',
        status: 'MAINTENANCE',
        nextMaintenance: '2025-11-11',
      },
      {
        id: 'eq-glaze-02',
        name: 'Spray Booth B',
        status: 'MAINTENANCE',
        nextMaintenance: '2025-11-11',
      },
      {
        id: 'eq-glaze-03',
        name: 'UV Dryer Tunnel',
        status: 'AVAILABLE',
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440020',
    work_center_code: 'WC-033',
    work_center_name: 'Hand Finishing Station',
    work_center_type: 'MANUAL_WORKSTATION',
    description:
      'Manual finishing and inspection point for premium pieces with detailed embellishments.',
    notes: 'Assign senior artisans for gold-trim lots.',
    is_active: true,
    available_hours_per_day: 8,
    capacity_per_shift: 90,
    labor_rate_per_hour: 28,
    overhead_rate_per_hour: 12,
    location_id: 'workshop-c-table-6',
    created_at: '2024-04-02T07:20:00Z',
    created_by: 'Craft Ops',
    updated_at: '2025-11-09T09:30:00Z',
    updated_by: 'Shift Supervisor',
    operational_state: 'ACTIVE',
    organizational_context: {
      department_id: 'dept-artisans',
      department_name: 'Finishing',
      plant_name: 'Workshop C • Table 6',
    },
    scheduling_summary: {
      timezone: 'Asia/Kolkata',
      shifts_per_day: 1,
    },
    utilization_snapshot: {
      utilization_percent: 84,
      scheduled_units_today: 76,
      total_units_capacity: 96,
      available_units: 20,
    },
    schedule_today: [
      {
        id: 'sch-hand-01',
        jobCode: 'WO-2025-1520',
        product: 'Limited Vase Trim',
        start: '08:30',
        end: '11:00',
        durationHours: 2.5,
        quantity: 24,
        utilizationPercent: 35,
        status: 'COMPLETED',
      },
      {
        id: 'sch-hand-02',
        jobCode: 'WO-2025-1526',
        product: 'Gold Rim Application',
        start: '11:15',
        end: '13:00',
        durationHours: 1.75,
        quantity: 18,
        utilizationPercent: 25,
        status: 'RUNNING',
      },
      {
        id: 'sch-hand-03',
        jobCode: 'WO-2025-1530',
        product: 'Texture Finishing',
        start: '14:00',
        end: '16:30',
        durationHours: 2.5,
        quantity: 20,
        utilizationPercent: 28,
        status: 'SCHEDULED',
      },
    ],
    heatmap: [1, 1, 1, 0, 1, 1, 0],
    performance: {
      today: { label: 'Today', utilization: 84, trend: 'up' },
      week: { label: 'This Week', utilization: 78, trend: 'up' },
      month: { label: 'This Month', utilization: 75, trend: 'flat' },
      idleHours: 0.5,
      downtimeHours: 0,
    },
    equipment: [
      {
        id: 'eq-hand-01',
        name: 'Rotary Polisher',
        status: 'AVAILABLE',
      },
      {
        id: 'eq-hand-02',
        name: 'Detail Brush Set',
        status: 'IN_USE',
      },
      {
        id: 'eq-hand-03',
        name: 'Gold Leaf Applicator',
        status: 'IN_USE',
      },
    ],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440030',
    work_center_code: 'WC-045',
    work_center_name: 'Quality Inspection Station B',
    work_center_type: 'INSPECTION_STATION',
    description:
      'Inspection station with digital calipers, glaze scanner, and defect tracking.',
    notes: 'Use for random sampling on premium runs.',
    is_active: true,
    available_hours_per_day: 7,
    capacity_per_shift: 210,
    labor_rate_per_hour: 22,
    overhead_rate_per_hour: 10,
    location_id: 'qa-lab-room-4',
    created_at: '2024-09-01T09:00:00Z',
    created_by: 'QA Lead',
    updated_at: '2025-11-07T14:20:00Z',
    updated_by: 'QA Scheduler',
    operational_state: 'ACTIVE',
    organizational_context: {
      department_id: 'dept-qa',
      department_name: 'Quality Assurance',
      plant_name: 'QA Lab • Room 4',
    },
    scheduling_summary: {
      timezone: 'Asia/Kolkata',
      shifts_per_day: 1,
    },
    utilization_snapshot: {
      utilization_percent: 52,
      scheduled_units_today: 80,
      total_units_capacity: 210,
      available_units: 130,
    },
    schedule_today: [
      {
        id: 'sch-qa-01',
        jobCode: 'WO-2025-1541',
        product: 'Planter Batch QA',
        start: '08:15',
        end: '10:00',
        durationHours: 1.75,
        quantity: 36,
        utilizationPercent: 20,
        status: 'COMPLETED',
      },
      {
        id: 'sch-qa-02',
        jobCode: 'WO-2025-1548',
        product: 'Vase Dimensional Check',
        start: '10:30',
        end: '12:00',
        durationHours: 1.5,
        quantity: 24,
        utilizationPercent: 15,
        status: 'RUNNING',
      },
      {
        id: 'sch-qa-03',
        jobCode: 'WO-2025-1552',
        product: 'Glaze Surface Scan',
        start: '14:00',
        end: '16:30',
        durationHours: 2.5,
        quantity: 12,
        utilizationPercent: 13,
        status: 'SCHEDULED',
      },
    ],
    heatmap: [1, 1, 0, 1, 0, 0, 0],
    performance: {
      today: { label: 'Today', utilization: 52, trend: 'flat' },
      week: { label: 'This Week', utilization: 54, trend: 'up' },
      month: { label: 'This Month', utilization: 49, trend: 'flat' },
      idleHours: 2.25,
      downtimeHours: 0,
    },
    equipment: [
      {
        id: 'eq-qa-01',
        name: '3D Surface Scanner',
        status: 'IN_USE',
      },
      {
        id: 'eq-qa-02',
        name: 'Digital Caliper Station',
        status: 'AVAILABLE',
      },
    ],
  },
]

export const departments = Array.from(
  new Set(
    workCenters.map((center) => center.organizational_context.department_name)
  )
).sort()

export const workCenterTypes: WorkCenterType[] = Array.from(
  new Set(workCenters.map((center) => center.work_center_type))
)
