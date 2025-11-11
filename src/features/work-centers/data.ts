export type WorkCenterStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DOWN'
export type WorkCenterType =
  | 'MACHINE'
  | 'ASSEMBLY_LINE'
  | 'MANUAL_WORKSTATION'
  | 'INSPECTION_STATION'

export type ScheduleEntry = {
  id: string
  jobCode: string
  product: string
  start: string
  end: string
  durationHours: number
  quantity: number
  utilizationPercent: number
  status: 'SCHEDULED' | 'RUNNING' | 'AVAILABLE'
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
  code: string
  name: string
  type: WorkCenterType
  status: WorkCenterStatus
  department: string
  location: string
  description: string
  capacityUnitsPerHour: number
  maxHoursPerDay: number
  requiresSetup: boolean
  setupTimeMinutes: number
  parallelOperations: number
  costPerHour: number
  machineCost: number
  laborCost: number
  overheadCost: number
  utilizationPercent: number
  scheduledUnitsToday: number
  totalUnitsCapacity: number
  availableUnits: number
  schedule: ScheduleEntry[]
  heatmap: number[]
  performance: PerformanceMetrics
  equipment: EquipmentAssociation[]
}

export const workCenters: WorkCenter[] = [
  {
    id: 'wc-ceramics-press-01',
    code: 'MC-PRESS-01',
    name: "Hydraulic Press - Floor A",
    type: 'MACHINE',
    status: 'ACTIVE',
    department: 'Ceramics Production',
    location: 'Hall A • Cell 3',
    description:
      'Primary hydraulic press for forming clay blanks. Supports slip-casting dies with quick change setup.',
    capacityUnitsPerHour: 18,
    maxHoursPerDay: 9,
    requiresSetup: true,
    setupTimeMinutes: 25,
    parallelOperations: 1,
    costPerHour: 120,
    machineCost: 65,
    laborCost: 35,
    overheadCost: 20,
    utilizationPercent: 68,
    scheduledUnitsToday: 110,
    totalUnitsCapacity: 162,
    availableUnits: 52,
    schedule: [
      {
        id: 'sch-01',
        jobCode: 'WO-2025-1101',
        product: 'Planter Base M',
        start: '08:00',
        end: '09:30',
        durationHours: 1.5,
        quantity: 27,
        utilizationPercent: 30,
        status: 'COMPLETED',
      },
      {
        id: 'sch-02',
        jobCode: 'WO-2025-1107',
        product: 'Ceramic Lid L',
        start: '09:45',
        end: '12:15',
        durationHours: 2.5,
        quantity: 45,
        utilizationPercent: 40,
        status: 'RUNNING',
      },
      {
        id: 'sch-03',
        jobCode: '—',
        product: 'Available Slot',
        start: '12:15',
        end: '13:00',
        durationHours: 0.75,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-04',
        jobCode: 'WO-2025-1114',
        product: 'Bowl Core',
        start: '13:00',
        end: '16:30',
        durationHours: 3.5,
        quantity: 38,
        utilizationPercent: 45,
        status: 'SCHEDULED',
      },
    ],
    heatmap: [1, 1, 1, 1, 0, 0, 1],
    performance: {
      today: { label: 'Today', utilization: 68, trend: 'up' },
      week: { label: 'This Week', utilization: 74, trend: 'flat' },
      month: { label: 'This Month', utilization: 71, trend: 'down' },
      idleHours: 1.5,
      downtimeHours: 0.5,
    },
    equipment: [
      {
        id: 'eq-press-01',
        name: 'Die Set: Medium Cylinder',
        status: 'IN_USE',
      },
      {
        id: 'eq-press-02',
        name: 'Die Set: Wide Planter',
        status: 'AVAILABLE',
      },
      {
        id: 'eq-press-03',
        name: 'Hydraulic Pump',
        status: 'MAINTENANCE',
        nextMaintenance: '2025-11-20',
      },
    ],
  },
  {
    id: 'wc-assembly-01',
    code: 'AL-ASSEMBLY-01',
    name: 'Glazing Assembly Line',
    type: 'ASSEMBLY_LINE',
    status: 'MAINTENANCE',
    department: 'Finishing',
    location: 'Building B • Line 2',
    description:
      'Automated glazing line with dual spray booths. Currently undergoing nozzle replacement maintenance.',
    capacityUnitsPerHour: 60,
    maxHoursPerDay: 10,
    requiresSetup: false,
    setupTimeMinutes: 0,
    parallelOperations: 2,
    costPerHour: 180,
    machineCost: 90,
    laborCost: 55,
    overheadCost: 35,
    utilizationPercent: 0,
    scheduledUnitsToday: 0,
    totalUnitsCapacity: 600,
    availableUnits: 600,
    schedule: [
      {
        id: 'sch-05',
        jobCode: '—',
        product: 'Maintenance Window',
        start: '08:00',
        end: '11:00',
        durationHours: 3,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-06',
        jobCode: '—',
        product: 'Calibration',
        start: '11:00',
        end: '15:00',
        durationHours: 4,
        quantity: 0,
        utilizationPercent: 0,
        status: 'AVAILABLE',
      },
      {
        id: 'sch-07',
        jobCode: 'WO-2025-1120',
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
      week: { label: 'This Week', utilization: 42, trend: 'down' },
      month: { label: 'This Month', utilization: 56, trend: 'down' },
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
    id: 'wc-manual-01',
    code: 'MW-STATION-03',
    name: "Hand Finishing Station",
    type: 'MANUAL_WORKSTATION',
    status: 'ACTIVE',
    department: 'Finishing',
    location: 'Workshop C • Table 6',
    description:
      'Manual finishing and inspection point for premium pieces. Handles detailed polishing and embellishments.',
    capacityUnitsPerHour: 12,
    maxHoursPerDay: 8,
    requiresSetup: false,
    setupTimeMinutes: 0,
    parallelOperations: 1,
    costPerHour: 75,
    machineCost: 10,
    laborCost: 55,
    overheadCost: 10,
    utilizationPercent: 82,
    scheduledUnitsToday: 72,
    totalUnitsCapacity: 96,
    availableUnits: 24,
    schedule: [
      {
        id: 'sch-08',
        jobCode: 'WO-2025-1098',
        product: 'Limited Vase - Trim',
        start: '08:30',
        end: '11:00',
        durationHours: 2.5,
        quantity: 24,
        utilizationPercent: 35,
        status: 'COMPLETED',
      },
      {
        id: 'sch-09',
        jobCode: 'WO-2025-1105',
        product: 'Gold Rim Application',
        start: '11:15',
        end: '13:00',
        durationHours: 1.75,
        quantity: 18,
        utilizationPercent: 25,
        status: 'RUNNING',
      },
      {
        id: 'sch-10',
        jobCode: 'WO-2025-1112',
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
      today: { label: 'Today', utilization: 82, trend: 'up' },
      week: { label: 'This Week', utilization: 78, trend: 'up' },
      month: { label: 'This Month', utilization: 75, trend: 'flat' },
      idleHours: 0.75,
      downtimeHours: 0,
    },
    equipment: [
      {
        id: 'eq-manual-01',
        name: 'Rotary Polisher',
        status: 'AVAILABLE',
      },
      {
        id: 'eq-manual-02',
        name: 'Detail Brush Set',
        status: 'IN_USE',
      },
      {
        id: 'eq-manual-03',
        name: 'Gold Leaf Applicator',
        status: 'IN_USE',
      },
    ],
  },
  {
    id: 'wc-inspection-01',
    code: 'IN-INSPECT-02',
    name: 'Quality Inspection Station B',
    type: 'INSPECTION_STATION',
    status: 'ACTIVE',
    department: 'Quality Assurance',
    location: 'QA Lab • Room 4',
    description:
      'Inspection station with digital calipers, glaze scanner, and defect tracking system. Supports random sampling.',
    capacityUnitsPerHour: 30,
    maxHoursPerDay: 7,
    requiresSetup: false,
    setupTimeMinutes: 0,
    parallelOperations: 1,
    costPerHour: 55,
    machineCost: 15,
    laborCost: 30,
    overheadCost: 10,
    utilizationPercent: 48,
    scheduledUnitsToday: 72,
    totalUnitsCapacity: 210,
    availableUnits: 138,
    schedule: [
      {
        id: 'sch-11',
        jobCode: 'WO-2025-1102',
        product: 'Planter Batch QA',
        start: '08:15',
        end: '10:00',
        durationHours: 1.75,
        quantity: 36,
        utilizationPercent: 20,
        status: 'COMPLETED',
      },
      {
        id: 'sch-12',
        jobCode: 'WO-2025-1109',
        product: 'Vase Dimensional Check',
        start: '10:30',
        end: '12:00',
        durationHours: 1.5,
        quantity: 24,
        utilizationPercent: 15,
        status: 'RUNNING',
      },
      {
        id: 'sch-13',
        jobCode: 'WO-2025-1115',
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
      today: { label: 'Today', utilization: 48, trend: 'flat' },
      week: { label: 'This Week', utilization: 52, trend: 'up' },
      month: { label: 'This Month', utilization: 49, trend: 'flat' },
      idleHours: 2.25,
      downtimeHours: 0,
    },
    equipment: [
      {
        id: 'eq-inspect-01',
        name: '3D Surface Scanner',
        status: 'IN_USE',
      },
      {
        id: 'eq-inspect-02',
        name: 'Digital Caliper Station',
        status: 'AVAILABLE',
      },
    ],
  },
]

export const departments = Array.from(
  new Set(workCenters.map((center) => center.department))
).sort()

export const workCenterTypes: WorkCenterType[] = [
  'MACHINE',
  'ASSEMBLY_LINE',
  'MANUAL_WORKSTATION',
  'INSPECTION_STATION',
]

