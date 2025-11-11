export type ArtifactStatus = 'ACTIVE' | 'ARCHIVED' | 'OBSOLETE'
export type MoldStatus = 'ACTIVE' | 'RESERVED' | 'IN_USE' | 'WORN_OUT' | 'RETIRED'
export type MoldCondition = 'NEW' | 'GOOD' | 'WORN' | 'DAMAGED'
export type CapacityBand = 'green' | 'yellow' | 'red'

export type MoldUsage = {
  date: string
  workOrder: string
  quantity: number
  operator: string
  duration: string
}

export type MoldAllocation = {
  workOrder: string
  quantity: number
  startDate: string
  plannedEnd: string
  status: 'IN_PROGRESS' | 'PLANNED' | 'COMPLETED'
}

export type MoldMaintenanceNote = {
  date: string
  note: string
}

export type Mold = {
  id: string
  code: string
  name: string
  status: MoldStatus
  condition: MoldCondition
  type: string
  material: string
  initialCapacity: number
  currentCapacity: number
  unitsProduced: number
  creationDate: string
  lastUsedDate?: string
  expectedRetirementDate?: string
  creationCost: number
  costPerUnit: number
  location: string
  assignedWorkCenter: string
  maintenanceNotes: MoldMaintenanceNote[]
  usageHistory: MoldUsage[]
  allocations: MoldAllocation[]
}

export type Artifact = {
  id: string
  code: string
  name: string
  description: string
  category: string
  status: ArtifactStatus
  version: string
  designer: string
  designDate: string
  dimensions: string
  weight: number
  material: string
  features: string
  images: string[]
  molds: Mold[]
  history: {
    date: string
    event: string
    actor: string
  }[]
}

export const artifacts: Artifact[] = [
  {
    id: 'art-pot-200',
    code: 'ART-POT-200MM',
    name: 'Ceramic Pot 200mm',
    description:
      'Traditional hand-thrown ceramic pot designed for indoor plants. Supports multi-mold production with slip casting.',
    category: 'POT',
    status: 'ACTIVE',
    version: '1.0',
    designer: 'Anita Rao',
    designDate: '2025-01-12',
    dimensions: '20 × 20 × 25 cm',
    weight: 2.5,
    material: 'Ceramic',
    features: 'Hand-thrown style, traditional glaze, improved drainage channel',
    images: [],
    molds: [
      {
        id: 'mold-pot-200-1',
        code: 'MOLD-POT-200-001',
        name: 'Ceramic Pot 200mm - Mold 1',
        status: 'IN_USE',
        condition: 'WORN',
        type: 'SLIP_MOLD',
        material: 'Plaster',
        initialCapacity: 500,
        currentCapacity: 110,
        unitsProduced: 390,
        creationDate: '2025-01-15',
        lastUsedDate: '2025-11-08',
        expectedRetirementDate: '2025-12-20',
        creationCost: 2000,
        costPerUnit: 4,
        location: 'Storage A1',
        assignedWorkCenter: 'WC-POTTERY-1',
        maintenanceNotes: [
          {
            date: '2025-09-20',
            note: 'Minor chip repaired near base cavity. Monitor for wear.',
          },
          {
            date: '2025-10-28',
            note: 'Applied sealant to extend capacity by 40 cycles.',
          },
        ],
        usageHistory: [
          {
            date: '2025-11-08',
            workOrder: 'WO-2025-1045',
            quantity: 60,
            operator: 'Miguel S.',
            duration: '6h 20m',
          },
          {
            date: '2025-10-29',
            workOrder: 'WO-2025-0998',
            quantity: 80,
            operator: 'Lina K.',
            duration: '7h 05m',
          },
          {
            date: '2025-10-12',
            workOrder: 'WO-2025-0941',
            quantity: 70,
            operator: 'Pavel T.',
            duration: '6h 45m',
          },
        ],
        allocations: [
          {
            workOrder: 'WO-2025-1093',
            quantity: 50,
            startDate: '2025-11-15',
            plannedEnd: '2025-11-18',
            status: 'PLANNED',
          },
        ],
      },
      {
        id: 'mold-pot-200-2',
        code: 'MOLD-POT-200-002',
        name: 'Ceramic Pot 200mm - Mold 2',
        status: 'ACTIVE',
        condition: 'GOOD',
        type: 'SLIP_MOLD',
        material: 'Plaster',
        initialCapacity: 500,
        currentCapacity: 360,
        unitsProduced: 140,
        creationDate: '2025-04-05',
        lastUsedDate: '2025-11-02',
        expectedRetirementDate: '2026-03-30',
        creationCost: 2050,
        costPerUnit: 4.1,
        location: 'Storage A1',
        assignedWorkCenter: 'WC-POTTERY-1',
        maintenanceNotes: [
          {
            date: '2025-08-03',
            note: 'Routine cleaning performed. No defects observed.',
          },
        ],
        usageHistory: [
          {
            date: '2025-11-02',
            workOrder: 'WO-2025-1032',
            quantity: 40,
            operator: 'Miguel S.',
            duration: '4h 15m',
          },
          {
            date: '2025-10-10',
            workOrder: 'WO-2025-0912',
            quantity: 30,
            operator: 'Lina K.',
            duration: '3h 40m',
          },
        ],
        allocations: [
          {
            workOrder: 'WO-2025-1045',
            quantity: 60,
            startDate: '2025-11-19',
            plannedEnd: '2025-11-22',
            status: 'PLANNED',
          },
        ],
      },
      {
        id: 'mold-pot-200-3',
        code: 'MOLD-POT-200-003',
        name: 'Ceramic Pot 200mm - Mold 3',
        status: 'ACTIVE',
        condition: 'NEW',
        type: 'PRESS_MOLD',
        material: 'Silicone',
        initialCapacity: 600,
        currentCapacity: 590,
        unitsProduced: 10,
        creationDate: '2025-10-18',
        lastUsedDate: '2025-11-05',
        expectedRetirementDate: '2026-07-12',
        creationCost: 3200,
        costPerUnit: 5.3,
        location: 'Storage B4',
        assignedWorkCenter: 'WC-POTTERY-2',
        maintenanceNotes: [],
        usageHistory: [
          {
            date: '2025-11-05',
            workOrder: 'WO-2025-1021',
            quantity: 10,
            operator: 'Sara H.',
            duration: '1h 45m',
          },
        ],
        allocations: [],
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
    code: 'ART-BOWL-160MM',
    name: 'Serving Bowl 160mm',
    description:
      'Lightweight serving bowl with reinforced rim for improved durability. Supports multi-color glazing.',
    category: 'BOWL',
    status: 'ACTIVE',
    version: '1.2',
    designer: 'Jai Malhotra',
    designDate: '2024-11-06',
    dimensions: '16 × 16 × 7 cm',
    weight: 1.3,
    material: 'Stoneware',
    features: 'Reinforced rim, multi-color glaze ready, stackable lip',
    images: [],
    molds: [
      {
        id: 'mold-bowl-160-1',
        code: 'MOLD-BOWL-160-001',
        name: 'Serving Bowl 160mm - Mold 1',
        status: 'RESERVED',
        condition: 'WORN',
        type: 'PRESS_MOLD',
        material: 'Plaster',
        initialCapacity: 450,
        currentCapacity: 95,
        unitsProduced: 355,
        creationDate: '2024-12-10',
        lastUsedDate: '2025-11-06',
        expectedRetirementDate: '2025-12-01',
        creationCost: 1900,
        costPerUnit: 4.2,
        location: 'Storage C2',
        assignedWorkCenter: 'WC-BOWL-1',
        maintenanceNotes: [
          {
            date: '2025-07-18',
            note: 'Surface polishing completed after micro cracks observed.',
          },
        ],
        usageHistory: [
          {
            date: '2025-11-06',
            workOrder: 'WO-2025-1081',
            quantity: 50,
            operator: 'Nina D.',
            duration: '5h 10m',
          },
          {
            date: '2025-10-20',
            workOrder: 'WO-2025-0977',
            quantity: 60,
            operator: 'Paulo R.',
            duration: '5h 55m',
          },
        ],
        allocations: [
          {
            workOrder: 'WO-2025-1108',
            quantity: 80,
            startDate: '2025-11-12',
            plannedEnd: '2025-11-16',
            status: 'IN_PROGRESS',
          },
        ],
      },
      {
        id: 'mold-bowl-160-2',
        code: 'MOLD-BOWL-160-002',
        name: 'Serving Bowl 160mm - Mold 2',
        status: 'ACTIVE',
        condition: 'GOOD',
        type: 'PRESS_MOLD',
        material: 'Silicone',
        initialCapacity: 500,
        currentCapacity: 440,
        unitsProduced: 60,
        creationDate: '2025-06-02',
        lastUsedDate: '2025-10-25',
        expectedRetirementDate: '2026-05-18',
        creationCost: 3150,
        costPerUnit: 6.3,
        location: 'Storage C3',
        assignedWorkCenter: 'WC-BOWL-2',
        maintenanceNotes: [
          {
            date: '2025-09-01',
            note: 'Alignment pins lubricated. Ready for high-volume run.',
          },
        ],
        usageHistory: [
          {
            date: '2025-10-25',
            workOrder: 'WO-2025-0988',
            quantity: 40,
            operator: 'Nina D.',
            duration: '4h 25m',
          },
        ],
        allocations: [],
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
        event: 'Version 1.1: Rim reinforcement specification added',
        actor: 'Design Council',
      },
      {
        date: '2025-08-09',
        event: 'Version 1.2: Updated glaze tolerances and surface finish',
        actor: 'Quality Team',
      },
    ],
  },
  {
    id: 'art-vase-240',
    code: 'ART-VASE-240MM',
    name: 'Decorative Vase 240mm',
    description:
      'Tall decorative vase with narrow neck designed for premium collections. Includes two-piece mold for finishing.',
    category: 'VASE',
    status: 'ACTIVE',
    version: '0.9',
    designer: 'Kavya Nair',
    designDate: '2025-02-22',
    dimensions: '18 × 18 × 24 cm',
    weight: 3.1,
    material: 'Porcelain',
    features:
      'Two-piece casting with hand-carved relief pattern, gloss finish, optional gold trim',
    images: [],
    molds: [
      {
        id: 'mold-vase-240-1',
        code: 'MOLD-VASE-240-001',
        name: 'Decorative Vase 240mm - Mold 1',
        status: 'WORN_OUT',
        condition: 'DAMAGED',
        type: 'SLIP_MOLD',
        material: 'Plaster',
        initialCapacity: 400,
        currentCapacity: 18,
        unitsProduced: 382,
        creationDate: '2024-08-14',
        lastUsedDate: '2025-10-29',
        expectedRetirementDate: '2025-11-10',
        creationCost: 2800,
        costPerUnit: 7,
        location: 'Storage D5',
        assignedWorkCenter: 'WC-VASE-1',
        maintenanceNotes: [
          {
            date: '2025-10-30',
            note: 'Neck section cracked; recommend immediate replacement.',
          },
          {
            date: '2025-07-11',
            note: 'Surface warp detected after firing; adjusted pouring temperature.',
          },
        ],
        usageHistory: [
          {
            date: '2025-10-29',
            workOrder: 'WO-2025-0969',
            quantity: 30,
            operator: 'Sanjay P.',
            duration: '7h 35m',
          },
          {
            date: '2025-09-22',
            workOrder: 'WO-2025-0875',
            quantity: 45,
            operator: 'Elena M.',
            duration: '8h 10m',
          },
        ],
        allocations: [],
      },
      {
        id: 'mold-vase-240-2',
        code: 'MOLD-VASE-240-002',
        name: 'Decorative Vase 240mm - Mold 2',
        status: 'ACTIVE',
        condition: 'GOOD',
        type: 'SLIP_MOLD',
        material: 'Resin',
        initialCapacity: 450,
        currentCapacity: 390,
        unitsProduced: 60,
        creationDate: '2025-06-22',
        lastUsedDate: '2025-11-04',
        expectedRetirementDate: '2026-06-20',
        creationCost: 3600,
        costPerUnit: 8,
        location: 'Storage D6',
        assignedWorkCenter: 'WC-VASE-1',
        maintenanceNotes: [
          {
            date: '2025-09-25',
            note: 'Temperature cycle validation complete. Ready for high gloss finish.',
          },
        ],
        usageHistory: [
          {
            date: '2025-11-04',
            workOrder: 'WO-2025-1055',
            quantity: 30,
            operator: 'Elena M.',
            duration: '6h 55m',
          },
        ],
        allocations: [
          {
            workOrder: 'WO-2025-1122',
            quantity: 40,
            startDate: '2025-11-18',
            plannedEnd: '2025-11-22',
            status: 'PLANNED',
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
        event: 'Gold trim experiment initiated (pending approval)',
        actor: 'Creative Team',
      },
    ],
  },
]

export const categories = Array.from(
  new Set(artifacts.map((artifact) => artifact.category))
)

