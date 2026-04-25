// ============================================
// CORE IDENTITY — CRITICAL
// ============================================

export type UserRole = 'property_manager' | 'inspector' | 'contractor'

// IMPORTANT: Inspector and contractor have TWO different IDs
// authId = auth.uid() — use ONLY for auth comparisons, never as FK
// rowId  = table PK  — use for ALL database foreign key queries
export interface UserProfile {
  authId: string          // auth.uid() — NEVER use for FK queries
  rowId: string           // profiles.id | inspectors.id | contractors.id
  role: UserRole
  full_name: string
  email: string
  phone?: string
  trade_type?: string     // contractors only
  company_name?: string   // contractors only
  active?: boolean        // inspectors and contractors only
}

// ============================================
// DATABASE ROW TYPES
// ============================================

export interface Profile {
  id: string
  full_name: string
  email: string
  phone: string | null
  created_at: string
}

export interface Inspector {
  id: string
  auth_user_id: string | null
  full_name: string
  email: string
  phone: string | null
  active: boolean
  created_by: string | null
  created_at: string
}

export interface Contractor {
  id: string
  auth_user_id: string | null
  full_name: string
  company_name: string | null
  email: string
  phone: string | null
  trade_type: TradeType
  active: boolean
  created_by: string | null
  created_at: string
}

export interface Property {
  id: string
  lot_number: string
  homeowner_name: string
  homeowner_email: string | null
  homeowner_phone: string | null
  address: string
  community_name: string | null
  builder_name: string | null
  last_walkthrough: string | null
  next_walkthrough: string | null
  created_by: string | null
  created_at: string
}

export type InspectionType = 'Pre-Drywall' | 'Home Demo' | '30-Day' | 'Interim' | '1-Year'
export type PLOStatus = 'Scheduled' | 'In Progress' | 'Under Review' | 'Closed'

export interface PLO {
  id: string
  plo_id: string
  property_id: string
  inspection_type: InspectionType
  assigned_inspector_id: string | null  // FK → inspectors.id
  scheduled_date: string | null
  scheduled_time: string | null
  status: PLOStatus
  notes: string | null
  rooms_completed: Partial<Record<Room, boolean>>
  homeowner_signature: string | null
  inspector_signature: string | null
  access_code: string | null
  closed_at: string | null
  created_by: string | null
  created_at: string
  // Joined relations (optional)
  property?: Property
  inspector?: Inspector
}

export type Room =
  | 'Kitchen' | 'Living Room' | 'Master Bedroom' | 'Bedroom 2' | 'Bedroom 3'
  | 'Bathroom' | 'Master Bath' | 'Laundry' | 'Garage' | 'Basement'
  | 'Exterior' | 'Roof' | 'Other'

export type TradeType =
  | 'Painter' | 'Plumber' | 'Electrician' | 'Carpenter'
  | 'Hardware' | 'HVAC' | 'Roofer' | 'General'

export type Severity = 'Low' | 'Medium' | 'Urgent'
export type ItemStatus = 'Open' | 'In Progress' | 'Resolved'

export interface InspectionItem {
  id: string
  plo_id: string
  room: Room
  description: string | null
  photo_url: string | null      // storage PATH, not full URL
  trade_type: TradeType | null
  severity: Severity
  is_hazard: boolean
  item_status: ItemStatus
  line_order: number
  created_at: string
}

export type WorkOrderStatus = 'Open' | 'In Progress' | 'Closed'

export interface WorkOrder {
  id: string
  work_order_id: string
  plo_id: string
  assigned_contractor_id: string | null  // FK → contractors.id
  status: WorkOrderStatus
  notes: string | null
  created_by: string | null
  created_at: string
  // Joined relations (optional)
  plo?: PLO
  contractor?: Contractor
}

export interface DashboardStats {
  totalProperties: number
  activePLOs: number
  urgentItems: number
  closedThisMonth: number
}

// Computed types
export interface PropertyWithPLOCount extends Property {
  plo_count: number
}
