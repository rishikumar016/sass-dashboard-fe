export type ArtifactHistoryEntry = {
  date: string
  event: string
  actor: string
}

export type DigitalAssets = {
  documents_path: string
  model_file_path: string
  photos_path: string
  print_file_path: string
  scan_file_path: string
}

export type MoldSpecifications = {
  compatible_casting_materials: string[]
  curing_time_hours: number
  estimated_lifecycle_uses: number
  minimum_wall_thickness: number
  recommended_cavities: number
  recommended_material: string
}

export type DepartmentInfo = {
  id: string
  code: string
  name: string
  description: string
}

export type RoleInfo = {
  id: string
  name: string
  description: string
  priority: number
}

export type OperatorProfile = {
  id: string
  full_name: string
  employee_id: string
  email: string
  department: DepartmentInfo
  role: RoleInfo
}

export type MoldUsageLog = {
  id: string
  job_assignment_id: string
  work_order_id: string
  work_order_operation_id: string
  casting_cycles_count: number
  units_cast: number
  good_units: number
  defective_units: number
  duration_minutes: number
  usage_start_time: string
  usage_end_time: string
  cast_material_used: string
  material_weight: number
  bubbles_observed: boolean
  dimension_issues: boolean
  incomplete_casts: boolean
  flashing_observed: boolean
  degradation_factor: number
  health_degradation: number
  mold_health_before: number
  mold_health_after: number
  operator_notes: string
  operator: OperatorProfile
}

export type MoldLifecycleStatus =
  | 'NEW'
  | 'IN_USE'
  | 'RESERVED'
  | 'MAINTENANCE'
  | 'RETIRED'
  | 'ARCHIVED'

export type Mold = {
  id: string
  mold_number: string
  artifact_master: string
  artifact_master_id: string
  status: MoldLifecycleStatus
  is_active: boolean
  mold_material: string
  compatibility_cast_materials: string
  cost_allocation_method: 'AMORTIZED' | 'DIRECT'
  cost_per_use: number
  production_cost: number
  accumulated_cost_allocated: number
  remaining_cost_to_allocate: number
  max_lifecycle_uses: number
  current_use_count: number
  remaining_uses: number
  health_score: number
  average_casting_quality: number
  defect_rate: number
  total_good_castings: number
  total_defective_castings: number
  units_per_casting_cycle: number
  storage_location: string
  storage_rack_bin: string
  maintenance_notes: string
  next_maintenance_due_date?: string
  last_used_at?: string
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  retired_at?: string
  retired_by?: string
  retired_reason?: string
  usage_logs: MoldUsageLog[]
}

export type Artifact = {
  id: string
  artifact_code: string
  artifact_name: string
  description: string
  category: string
  physical_condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'CRITICAL'
  storage_location: string
  condition_notes?: string
  total_molds_created: number
  total_replicas_produced: number
  is_active: boolean
  archived_at?: string
  archived_by?: string
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  digital_assets: DigitalAssets
  mold_specifications: MoldSpecifications
  molds: Mold[]
  history: ArtifactHistoryEntry[]
}

const potteryOperatorDept: DepartmentInfo = {
  id: 'dept-pottery',
  code: 'POT',
  name: 'Pottery',
  description: 'Slip casting and hand-finishing',
}

const glazingDept: DepartmentInfo = {
  id: 'dept-glaze',
  code: 'GLZ',
  name: 'Glazing',
  description: 'Surface finishing and glaze lab',
}

const operatorRole: RoleInfo = {
  id: 'role-operator',
  name: 'Lead Operator',
  description: 'Manages mold usage on the shop floor',
  priority: 2,
}

export const artifacts: Artifact[] = [
  {
    id: 'art-pot-200',
    artifact_code: 'ART-POT-200MM',
    artifact_name: 'Ceramic Pot 200mm',
    description:
      'Traditional hand-thrown ceramic pot designed for indoor plants. Slip casting ready with improved drainage channel.',
    category: 'POT',
    physical_condition: 'EXCELLENT',
    storage_location: 'Vault A • Row 1',
    condition_notes: 'Monitoring chip repairs on Mold 1.',
    total_molds_created: 3,
    total_replicas_produced: 540,
    is_active: true,
    created_at: '2025-01-12T09:15:00Z',
    created_by: 'Anita Rao',
    updated_at: '2025-11-10T06:30:00Z',
    updated_by: 'Miguel Santiago',
    digital_assets: {
      documents_path: 'https://cdn.varaha.local/docs/art-pot-200mm.pdf',
      model_file_path: 'https://cdn.varaha.local/cad/art-pot-200mm.step',
      photos_path: 'https://cdn.varaha.local/photos/art-pot-200mm/',
      print_file_path: 'https://cdn.varaha.local/prints/art-pot-200mm.stl',
      scan_file_path: 'https://cdn.varaha.local/scans/art-pot-200mm.obj',
    },
    mold_specifications: {
      compatible_casting_materials: ['Earthenware slip', 'Stoneware slip'],
      curing_time_hours: 12,
      estimated_lifecycle_uses: 500,
      minimum_wall_thickness: 4,
      recommended_cavities: 1,
      recommended_material: 'Ceramic slip, low-fire',
    },
    molds: [
      {
        id: 'mold-pot-200-1',
        mold_number: 'MOLD-POT-200-001',
        artifact_master: 'Ceramic Pot 200mm',
        artifact_master_id: 'art-pot-200',
        status: 'IN_USE',
        is_active: true,
        mold_material: 'Plaster',
        compatibility_cast_materials: 'Earthenware slip',
        cost_allocation_method: 'AMORTIZED',
        cost_per_use: 4,
        production_cost: 2000,
        accumulated_cost_allocated: 1680,
        remaining_cost_to_allocate: 320,
        max_lifecycle_uses: 500,
        current_use_count: 390,
        remaining_uses: 110,
        health_score: 34,
        average_casting_quality: 94,
        defect_rate: 0.8,
        total_good_castings: 380,
        total_defective_castings: 10,
        units_per_casting_cycle: 10,
        storage_location: 'Storage A1',
        storage_rack_bin: 'Rack A1-Bin-03',
        maintenance_notes: 'Sealant applied Oct 28; monitor base cavity.',
        next_maintenance_due_date: '2025-11-25',
        last_used_at: '2025-11-08T16:00:00Z',
        created_at: '2025-01-15T08:00:00Z',
        created_by: 'Anita Rao',
        updated_at: '2025-11-08T18:30:00Z',
        updated_by: 'Miguel Santiago',
        usage_logs: [
          {
            id: 'usage-pot-200-1-1',
            job_assignment_id: 'JA-2025-431',
            work_order_id: 'WO-2025-1045',
            work_order_operation_id: 'WO-2025-1045-OP1',
            casting_cycles_count: 6,
            units_cast: 60,
            good_units: 59,
            defective_units: 1,
            duration_minutes: 380,
            usage_start_time: '2025-11-08T08:00:00Z',
            usage_end_time: '2025-11-08T14:20:00Z',
            cast_material_used: 'Earthenware slip v2',
            material_weight: 42,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: true,
            degradation_factor: 0.04,
            health_degradation: 2,
            mold_health_before: 36,
            mold_health_after: 34,
            operator_notes: 'Minor flashing on rim; trimmed post-cast.',
            operator: {
              id: 'op-miguel-s',
              full_name: 'Miguel Santiago',
              employee_id: 'EMP-311',
              email: 'miguel.santiago@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
          {
            id: 'usage-pot-200-1-2',
            job_assignment_id: 'JA-2025-417',
            work_order_id: 'WO-2025-0998',
            work_order_operation_id: 'WO-2025-0998-OP1',
            casting_cycles_count: 8,
            units_cast: 80,
            good_units: 78,
            defective_units: 2,
            duration_minutes: 425,
            usage_start_time: '2025-10-29T07:30:00Z',
            usage_end_time: '2025-10-29T14:35:00Z',
            cast_material_used: 'Earthenware slip v1',
            material_weight: 56,
            bubbles_observed: false,
            dimension_issues: true,
            incomplete_casts: false,
            flashing_observed: false,
            degradation_factor: 0.05,
            health_degradation: 3,
            mold_health_before: 39,
            mold_health_after: 36,
            operator_notes: 'Slight dimension variance, recalibrated clamps.',
            operator: {
              id: 'op-lina-k',
              full_name: 'Lina Kovac',
              employee_id: 'EMP-314',
              email: 'lina.kovac@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
        ],
      },
      {
        id: 'mold-pot-200-2',
        mold_number: 'MOLD-POT-200-002',
        artifact_master: 'Ceramic Pot 200mm',
        artifact_master_id: 'art-pot-200',
        status: 'RESERVED',
        is_active: true,
        mold_material: 'Plaster',
        compatibility_cast_materials: 'Stoneware slip',
        cost_allocation_method: 'AMORTIZED',
        cost_per_use: 4.1,
        production_cost: 2050,
        accumulated_cost_allocated: 820,
        remaining_cost_to_allocate: 1230,
        max_lifecycle_uses: 500,
        current_use_count: 140,
        remaining_uses: 360,
        health_score: 76,
        average_casting_quality: 97,
        defect_rate: 0.3,
        total_good_castings: 139,
        total_defective_castings: 1,
        units_per_casting_cycle: 10,
        storage_location: 'Storage A1',
        storage_rack_bin: 'Rack A1-Bin-04',
        maintenance_notes: 'Routine cleaning Aug 03.',
        next_maintenance_due_date: '2026-01-05',
        last_used_at: '2025-11-02T12:00:00Z',
        created_at: '2025-04-05T10:00:00Z',
        created_by: 'Anita Rao',
        updated_at: '2025-11-02T14:00:00Z',
        updated_by: 'Miguel Santiago',
        usage_logs: [
          {
            id: 'usage-pot-200-2-1',
            job_assignment_id: 'JA-2025-402',
            work_order_id: 'WO-2025-1032',
            work_order_operation_id: 'WO-2025-1032-OP1',
            casting_cycles_count: 4,
            units_cast: 40,
            good_units: 40,
            defective_units: 0,
            duration_minutes: 255,
            usage_start_time: '2025-11-02T06:30:00Z',
            usage_end_time: '2025-11-02T10:45:00Z',
            cast_material_used: 'Stoneware slip v1',
            material_weight: 28,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: false,
            degradation_factor: 0.01,
            health_degradation: 0.5,
            mold_health_before: 77,
            mold_health_after: 76,
            operator_notes: 'Ready for multi-color glazing batch.',
            operator: {
              id: 'op-miguel-s',
              full_name: 'Miguel Santiago',
              employee_id: 'EMP-311',
              email: 'miguel.santiago@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
        ],
      },
      {
        id: 'mold-pot-200-3',
        mold_number: 'MOLD-POT-200-003',
        artifact_master: 'Ceramic Pot 200mm',
        artifact_master_id: 'art-pot-200',
        status: 'NEW',
        is_active: true,
        mold_material: 'Silicone',
        compatibility_cast_materials: 'Porcelain slip',
        cost_allocation_method: 'DIRECT',
        cost_per_use: 5.3,
        production_cost: 3200,
        accumulated_cost_allocated: 320,
        remaining_cost_to_allocate: 2880,
        max_lifecycle_uses: 600,
        current_use_count: 10,
        remaining_uses: 590,
        health_score: 95,
        average_casting_quality: 99,
        defect_rate: 0.1,
        total_good_castings: 10,
        total_defective_castings: 0,
        units_per_casting_cycle: 10,
        storage_location: 'Storage B4',
        storage_rack_bin: 'Rack B4-Bin-02',
        maintenance_notes: 'Break-in completed. Calibrated Nov 05.',
        next_maintenance_due_date: '2026-02-10',
        last_used_at: '2025-11-05T09:30:00Z',
        created_at: '2025-10-18T09:00:00Z',
        created_by: 'Supply Chain',
        updated_at: '2025-11-05T11:00:00Z',
        updated_by: 'Sara Hernandez',
        usage_logs: [
          {
            id: 'usage-pot-200-3-1',
            job_assignment_id: 'JA-2025-445',
            work_order_id: 'WO-2025-1021',
            work_order_operation_id: 'WO-2025-1021-OP1',
            casting_cycles_count: 1,
            units_cast: 10,
            good_units: 10,
            defective_units: 0,
            duration_minutes: 105,
            usage_start_time: '2025-11-05T07:45:00Z',
            usage_end_time: '2025-11-05T09:30:00Z',
            cast_material_used: 'Porcelain slip pilot batch',
            material_weight: 7,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: false,
            degradation_factor: 0,
            health_degradation: 0,
            mold_health_before: 95,
            mold_health_after: 95,
            operator_notes: 'Calibration pass successful.',
            operator: {
              id: 'op-sara-h',
              full_name: 'Sara Hernandez',
              employee_id: 'EMP-327',
              email: 'sara.hernandez@varaha.com',
              department: glazingDept,
              role: {
                ...operatorRole,
                name: 'Process Engineer',
              },
            },
          },
        ],
      },
    ],
    history: [
      {
        date: '2025-01-12',
        event: 'Initial artifact created, version 1.0 released',
        actor: 'Anita Rao',
      },
      {
        date: '2025-04-02',
        event: 'Glaze formula updated to improve color depth',
        actor: 'Design Council',
      },
      {
        date: '2025-09-15',
        event: 'Added drainage channel improvement notes',
        actor: 'Production Feedback',
      },
    ],
  },
  {
    id: 'art-bowl-160',
    artifact_code: 'ART-BOWL-160MM',
    artifact_name: 'Serving Bowl 160mm',
    description:
      'Lightweight serving bowl with reinforced rim and multi-color glazing support.',
    category: 'BOWL',
    physical_condition: 'GOOD',
    storage_location: 'Vault B • Row 4',
    total_molds_created: 2,
    total_replicas_produced: 415,
    is_active: true,
    created_at: '2024-11-06T05:00:00Z',
    created_by: 'Jai Malhotra',
    updated_at: '2025-10-20T11:10:00Z',
    updated_by: 'Quality Team',
    digital_assets: {
      documents_path: 'https://cdn.varaha.local/docs/art-bowl-160mm.pdf',
      model_file_path: 'https://cdn.varaha.local/cad/art-bowl-160mm.step',
      photos_path: 'https://cdn.varaha.local/photos/art-bowl-160mm/',
      print_file_path: 'https://cdn.varaha.local/prints/art-bowl-160mm.stl',
      scan_file_path: 'https://cdn.varaha.local/scans/art-bowl-160mm.obj',
    },
    mold_specifications: {
      compatible_casting_materials: ['Stoneware slip', 'Porcelain slip'],
      curing_time_hours: 10,
      estimated_lifecycle_uses: 450,
      minimum_wall_thickness: 3.5,
      recommended_cavities: 2,
      recommended_material: 'Stoneware slip reinforced',
    },
    molds: [
      {
        id: 'mold-bowl-160-1',
        mold_number: 'MOLD-BOWL-160-001',
        artifact_master: 'Serving Bowl 160mm',
        artifact_master_id: 'art-bowl-160',
        status: 'IN_USE',
        is_active: true,
        mold_material: 'Plaster',
        compatibility_cast_materials: 'Stoneware slip',
        cost_allocation_method: 'AMORTIZED',
        cost_per_use: 4.2,
        production_cost: 1900,
        accumulated_cost_allocated: 1425,
        remaining_cost_to_allocate: 475,
        max_lifecycle_uses: 450,
        current_use_count: 355,
        remaining_uses: 95,
        health_score: 28,
        average_casting_quality: 92,
        defect_rate: 1.6,
        total_good_castings: 349,
        total_defective_castings: 6,
        units_per_casting_cycle: 8,
        storage_location: 'Storage C2',
        storage_rack_bin: 'Rack C2-Bin-01',
        maintenance_notes: 'Micro cracks observed July 18; polished surface.',
        next_maintenance_due_date: '2025-11-30',
        last_used_at: '2025-11-06T15:00:00Z',
        created_at: '2024-12-10T06:00:00Z',
        created_by: 'Supply Chain',
        updated_at: '2025-11-06T18:00:00Z',
        updated_by: 'Nina Dsouza',
        usage_logs: [
          {
            id: 'usage-bowl-160-1-1',
            job_assignment_id: 'JA-2025-512',
            work_order_id: 'WO-2025-1081',
            work_order_operation_id: 'WO-2025-1081-OP2',
            casting_cycles_count: 6,
            units_cast: 48,
            good_units: 47,
            defective_units: 1,
            duration_minutes: 310,
            usage_start_time: '2025-11-06T07:15:00Z',
            usage_end_time: '2025-11-06T12:25:00Z',
            cast_material_used: 'Stoneware slip reinforced',
            material_weight: 33,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: true,
            degradation_factor: 0.04,
            health_degradation: 2,
            mold_health_before: 30,
            mold_health_after: 28,
            operator_notes: 'Trimmed flashing near rim.',
            operator: {
              id: 'op-nina-d',
              full_name: 'Nina Dsouza',
              employee_id: 'EMP-298',
              email: 'nina.dsouza@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
        ],
      },
      {
        id: 'mold-bowl-160-2',
        mold_number: 'MOLD-BOWL-160-002',
        artifact_master: 'Serving Bowl 160mm',
        artifact_master_id: 'art-bowl-160',
        status: 'RESERVED',
        is_active: true,
        mold_material: 'Silicone',
        compatibility_cast_materials: 'Porcelain slip',
        cost_allocation_method: 'DIRECT',
        cost_per_use: 6.3,
        production_cost: 3150,
        accumulated_cost_allocated: 378,
        remaining_cost_to_allocate: 2772,
        max_lifecycle_uses: 500,
        current_use_count: 60,
        remaining_uses: 440,
        health_score: 88,
        average_casting_quality: 99,
        defect_rate: 0.2,
        total_good_castings: 60,
        total_defective_castings: 0,
        units_per_casting_cycle: 12,
        storage_location: 'Storage C3',
        storage_rack_bin: 'Rack C3-Bin-02',
        maintenance_notes: 'Alignment pins lubricated Sept 01.',
        next_maintenance_due_date: '2026-03-01',
        last_used_at: '2025-10-25T11:45:00Z',
        created_at: '2025-06-02T06:30:00Z',
        created_by: 'Supply Chain',
        updated_at: '2025-10-25T13:00:00Z',
        updated_by: 'Nina Dsouza',
        usage_logs: [
          {
            id: 'usage-bowl-160-2-1',
            job_assignment_id: 'JA-2025-477',
            work_order_id: 'WO-2025-0988',
            work_order_operation_id: 'WO-2025-0988-OP1',
            casting_cycles_count: 4,
            units_cast: 40,
            good_units: 40,
            defective_units: 0,
            duration_minutes: 265,
            usage_start_time: '2025-10-25T06:45:00Z',
            usage_end_time: '2025-10-25T11:10:00Z',
            cast_material_used: 'Porcelain slip v1',
            material_weight: 24,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: false,
            degradation_factor: 0.01,
            health_degradation: 0.5,
            mold_health_before: 88.5,
            mold_health_after: 88,
            operator_notes: 'Ready for high-gloss finish run.',
            operator: {
              id: 'op-nina-d',
              full_name: 'Nina Dsouza',
              employee_id: 'EMP-298',
              email: 'nina.dsouza@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
        ],
      },
    ],
    history: [
      {
        date: '2024-11-06',
        event: 'Artifact baseline created from legacy mold',
        actor: 'Jai Malhotra',
      },
      {
        date: '2025-03-15',
        event: 'Rim reinforcement spec added (v1.1)',
        actor: 'Design Council',
      },
      {
        date: '2025-08-09',
        event: 'Multi-color glaze tolerances updated',
        actor: 'Quality Team',
      },
    ],
  },
  {
    id: 'art-vase-240',
    artifact_code: 'ART-VASE-240MM',
    artifact_name: 'Decorative Vase 240mm',
    description:
      'Tall decorative vase for premium collections with two-piece mold and relief pattern.',
    category: 'VASE',
    physical_condition: 'FAIR',
    storage_location: 'Vault D • Row 2',
    condition_notes: 'Legacy mold nearing retirement; replacement in progress.',
    total_molds_created: 2,
    total_replicas_produced: 442,
    is_active: true,
    created_at: '2025-02-22T04:30:00Z',
    created_by: 'Kavya Nair',
    updated_at: '2025-10-30T15:40:00Z',
    updated_by: 'Production Engineering',
    digital_assets: {
      documents_path: 'https://cdn.varaha.local/docs/art-vase-240mm.pdf',
      model_file_path: 'https://cdn.varaha.local/cad/art-vase-240mm.step',
      photos_path: 'https://cdn.varaha.local/photos/art-vase-240mm/',
      print_file_path: 'https://cdn.varaha.local/prints/art-vase-240mm.stl',
      scan_file_path: 'https://cdn.varaha.local/scans/art-vase-240mm.obj',
    },
    mold_specifications: {
      compatible_casting_materials: ['Porcelain slip', 'Bone china slip'],
      curing_time_hours: 14,
      estimated_lifecycle_uses: 420,
      minimum_wall_thickness: 3,
      recommended_cavities: 1,
      recommended_material: 'Porcelain slip premium',
    },
    molds: [
      {
        id: 'mold-vase-240-1',
        mold_number: 'MOLD-VASE-240-001',
        artifact_master: 'Decorative Vase 240mm',
        artifact_master_id: 'art-vase-240',
        status: 'MAINTENANCE',
        is_active: false,
        mold_material: 'Plaster',
        compatibility_cast_materials: 'Porcelain slip',
        cost_allocation_method: 'AMORTIZED',
        cost_per_use: 7,
        production_cost: 2800,
        accumulated_cost_allocated: 2660,
        remaining_cost_to_allocate: 140,
        max_lifecycle_uses: 400,
        current_use_count: 382,
        remaining_uses: 18,
        health_score: 12,
        average_casting_quality: 86,
        defect_rate: 2.1,
        total_good_castings: 372,
        total_defective_castings: 10,
        units_per_casting_cycle: 6,
        storage_location: 'Storage D5',
        storage_rack_bin: 'Rack D5-Bin-01',
        maintenance_notes: 'Neck section cracked; recommend replacement.',
        next_maintenance_due_date: '2025-11-10',
        last_used_at: '2025-10-29T18:10:00Z',
        created_at: '2024-08-14T05:00:00Z',
        created_by: 'Legacy Vendor',
        updated_at: '2025-10-30T09:30:00Z',
        updated_by: 'Maintenance Team',
        retired_at: '2025-11-10T00:00:00Z',
        retired_by: 'Maintenance Team',
        retired_reason: 'Neck fracture',
        usage_logs: [
          {
            id: 'usage-vase-240-1-1',
            job_assignment_id: 'JA-2025-388',
            work_order_id: 'WO-2025-0969',
            work_order_operation_id: 'WO-2025-0969-OP2',
            casting_cycles_count: 5,
            units_cast: 30,
            good_units: 28,
            defective_units: 2,
            duration_minutes: 455,
            usage_start_time: '2025-10-29T08:10:00Z',
            usage_end_time: '2025-10-29T15:45:00Z',
            cast_material_used: 'Porcelain slip premium',
            material_weight: 38,
            bubbles_observed: true,
            dimension_issues: true,
            incomplete_casts: false,
            flashing_observed: true,
            degradation_factor: 0.12,
            health_degradation: 5,
            mold_health_before: 17,
            mold_health_after: 12,
            operator_notes: 'Crack observed near neck; halted run.',
            operator: {
              id: 'op-sanjay-p',
              full_name: 'Sanjay Patel',
              employee_id: 'EMP-265',
              email: 'sanjay.patel@varaha.com',
              department: potteryOperatorDept,
              role: operatorRole,
            },
          },
        ],
      },
      {
        id: 'mold-vase-240-2',
        mold_number: 'MOLD-VASE-240-002',
        artifact_master: 'Decorative Vase 240mm',
        artifact_master_id: 'art-vase-240',
        status: 'IN_USE',
        is_active: true,
        mold_material: 'Resin',
        compatibility_cast_materials: 'Porcelain slip',
        cost_allocation_method: 'DIRECT',
        cost_per_use: 8,
        production_cost: 3600,
        accumulated_cost_allocated: 480,
        remaining_cost_to_allocate: 3120,
        max_lifecycle_uses: 450,
        current_use_count: 60,
        remaining_uses: 390,
        health_score: 82,
        average_casting_quality: 97,
        defect_rate: 0.5,
        total_good_castings: 60,
        total_defective_castings: 0,
        units_per_casting_cycle: 10,
        storage_location: 'Storage D6',
        storage_rack_bin: 'Rack D6-Bin-02',
        maintenance_notes: 'Temperature cycle validation complete.',
        next_maintenance_due_date: '2025-12-15',
        last_used_at: '2025-11-04T14:50:00Z',
        created_at: '2025-06-22T07:00:00Z',
        created_by: 'Supply Chain',
        updated_at: '2025-11-04T17:00:00Z',
        updated_by: 'Elena Mirov',
        usage_logs: [
          {
            id: 'usage-vase-240-2-1',
            job_assignment_id: 'JA-2025-501',
            work_order_id: 'WO-2025-1055',
            work_order_operation_id: 'WO-2025-1055-OP1',
            casting_cycles_count: 3,
            units_cast: 30,
            good_units: 30,
            defective_units: 0,
            duration_minutes: 415,
            usage_start_time: '2025-11-04T08:00:00Z',
            usage_end_time: '2025-11-04T14:55:00Z',
            cast_material_used: 'Porcelain slip premium',
            material_weight: 21,
            bubbles_observed: false,
            dimension_issues: false,
            incomplete_casts: false,
            flashing_observed: false,
            degradation_factor: 0.01,
            health_degradation: 0.5,
            mold_health_before: 82.5,
            mold_health_after: 82,
            operator_notes: 'Ready for gold-trim finishing stage.',
            operator: {
              id: 'op-elena-m',
              full_name: 'Elena Mirov',
              employee_id: 'EMP-284',
              email: 'elena.mirov@varaha.com',
              department: glazingDept,
              role: operatorRole,
            },
          },
        ],
      },
    ],
    history: [
      {
        date: '2025-02-22',
        event: 'Concept artifact drafted for premium release',
        actor: 'Kavya Nair',
      },
      {
        date: '2025-05-30',
        event: 'Two-piece mold design approved',
        actor: 'Production Engineering',
      },
      {
        date: '2025-09-01',
        event: 'Gold trim pilot initiated',
        actor: 'Creative Team',
      },
    ],
  },
]

export const categories = Array.from(
  new Set(artifacts.map((artifact) => artifact.category))
)
export const physicalConditions = Array.from(
  new Set(artifacts.map((artifact) => artifact.physical_condition))
)
