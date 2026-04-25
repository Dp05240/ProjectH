# DESIGN.md
# Project{H}C — Complete Design & Technical Reference
# This file is the single source of truth for all design and technical decisions

---

## PROJECT OVERVIEW
Project{H}C is a residential home inspection and warranty management PWA for small home builders.
It replaces paper clipboard-based inspection workflows with a digital system.

## LIVE CREDENTIALS
- Supabase URL: https://lbgzamnkbytdhnokhvxy.supabase.co
- Supabase Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxiZ3phbW5rYnl0ZGhub2todnh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwNTYyMjksImV4cCI6MjA5MjYzMjIyOX0.dJPCql3_HNQSVHugA6I0--cnfr6z9PL2mcGMHdgCDbw
- App URL: https://projecth.nimphstudios.com
- Storage Bucket: inspection-photos
- Edge Function Base: https://lbgzamnkbytdhnokhvxy.supabase.co/functions/v1

---

## TECH STACK
- React 18 + Vite + TypeScript (strict mode)
- Tailwind CSS (utility classes only)
- React Router v6 (createBrowserRouter)
- TanStack Query v5
- @supabase/supabase-js v2
- react-hook-form + zod
- lucide-react (icons only)
- qrcode.react (QR generation)
- html5-qrcode (QR scanning)
- date-fns (date formatting)
- react-signature-canvas (signatures)

---

## DESIGN SYSTEM

### Color Tokens (use these exact values)
```css
/* Backgrounds */
--bg-primary: #FFFFFF
--bg-surface: #F5F7FA
--bg-sidebar: #0F172A

/* Borders */
--border: #E4E7EC
--border-strong: #C9CED6

/* Text */
--text-primary: #0F1117
--text-secondary: #4A5568
--text-muted: #9AA5B4
--text-white: #FFFFFF

/* Brand */
--blue-primary: #2563EB
--blue-light: #EFF6FF
--blue-mid: #BFDBFE
--navy: #0F172A
--amber: #F59E0B

/* Semantic */
--success: #059669
--success-bg: #ECFDF5
--warning: #D97706
--warning-bg: #FFFBEB
--danger: #DC2626
--danger-bg: #FEF2F2
--purple: #7C3AED
--purple-bg: #F5F3FF
```

### Typography
- Font family: Inter (loaded from Google Fonts in index.html)
- Page title: `text-xl font-semibold text-[#0F1117]`
- Section label: `text-xs font-medium text-[#9AA5B4] uppercase tracking-wider`
- Body text: `text-sm text-[#0F1117]`
- Muted text: `text-xs text-[#9AA5B4]`
- Table header: `text-xs font-medium text-[#4A5568] uppercase tracking-wide`

### Layout
- Sidebar: fixed left, 220px wide, bg `#0F172A`
- Main content: margin-left 220px, padding 24px
- Content max-width: 1100px (do NOT center with auto margins leaving dead space — left-align)
- Page header: flex row, title left, actions right, border-bottom, pb-4 mb-6
- No full-width stretching on desktop — content should feel tight and purposeful

### Components

#### Sidebar
```
Background: #0F172A
Logo: top-left, "Project{H}C" with {H} in #2563EB
Nav items: text-sm text-[#94A3B8], hover bg-[#1E293B], active bg-[#1E293B] text-white
Nav icon: 16px, mr-3
Bottom: user name + email in text-xs text-[#64748B], logout button
Width: 220px fixed
```

#### Cards
```
bg-white border border-[#E4E7EC] rounded-xl
Padding: p-5
Shadow: shadow-sm
Hover (if clickable): hover:border-[#C9CED6] hover:shadow-md transition-all duration-150
```

#### Buttons
```
Primary:   bg-[#2563EB] text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-[#1D4ED8]
Secondary: bg-white border border-[#E4E7EC] text-[#0F1117] rounded-lg px-4 py-2 text-sm hover:bg-[#F5F7FA]
Danger:    bg-[#DC2626] text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-[#B91C1C]
Ghost:     text-[#4A5568] hover:text-[#0F1117] hover:bg-[#F5F7FA] rounded-lg px-3 py-2 text-sm
Min height: 36px desktop, 44px mobile/iPad
```

#### Inputs
```
border border-[#E4E7EC] rounded-lg px-3 py-2 text-sm bg-white
focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent
placeholder: text-[#9AA5B4]
Min height: 36px desktop, 44px mobile
Error state: border-[#DC2626] focus:ring-[#DC2626]
```

#### Status Badges
```
Scheduled:    bg-blue-50    text-blue-700   border border-blue-200
In Progress:  bg-amber-50   text-amber-700  border border-amber-200
Under Review: bg-purple-50  text-purple-700 border border-purple-200
Closed:       bg-green-50   text-green-700  border border-green-200
Open:         bg-gray-100   text-gray-600   border border-gray-200
Urgent:       bg-red-50     text-red-700    border border-red-200
Active:       bg-green-50   text-green-700  border border-green-200
Inactive:     bg-gray-100   text-gray-500   border border-gray-200
Style:        text-xs font-medium px-2 py-0.5 rounded-full
```

#### Severity Colors
```
Low:    left border #9CA3AF (gray)
Medium: left border #F59E0B (amber)
Urgent: left border #DC2626 (red)
```

#### Tables
```
Header row: bg-[#F5F7FA] text-xs font-medium text-[#4A5568] uppercase tracking-wide
Data rows: bg-white hover:bg-[#F5F7FA] border-b border-[#E4E7EC]
Row height: 48px minimum
Cell padding: px-4 py-3
```

#### Stat Cards (Dashboard)
```
4-column grid (responsive: 2 on tablet, 1 on mobile)
Each card: white bg, border, rounded-xl, p-5
Top: icon right-aligned in muted color
Middle: large number text-3xl font-semibold
Bottom: label text-sm text-muted
```

#### Modal
```
Overlay: bg-black/50
Dialog: bg-white rounded-xl p-6 max-w-md w-full shadow-xl
Header: title text-lg font-semibold + X button
Footer: flex justify-end gap-3
```

#### Empty State
```
Centered in container: py-16
Icon: 40px, text-muted, mb-4
Title: text-base font-medium text-primary, mb-2
Description: text-sm text-muted, mb-6
Action button (optional)
```

---

## DATABASE SCHEMA

### Table: profiles
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, FK → auth.users(id) |
| full_name | text | NOT NULL |
| email | text | NOT NULL |
| phone | text | nullable |
| created_at | timestamptz | DEFAULT now() |

### Table: inspectors
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, uuid_generate_v4() |
| auth_user_id | uuid | UNIQUE, FK → auth.users |
| full_name | text | NOT NULL |
| email | text | NOT NULL UNIQUE |
| phone | text | nullable |
| active | boolean | NOT NULL DEFAULT true |
| created_by | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |

### Table: contractors
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, uuid_generate_v4() |
| auth_user_id | uuid | UNIQUE, FK → auth.users |
| full_name | text | NOT NULL |
| company_name | text | nullable |
| email | text | NOT NULL UNIQUE |
| phone | text | nullable |
| trade_type | text | NOT NULL, CHECK enum |
| active | boolean | NOT NULL DEFAULT true |
| created_by | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |

### Table: properties
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| lot_number | text | NOT NULL |
| homeowner_name | text | NOT NULL |
| homeowner_email | text | nullable |
| homeowner_phone | text | nullable |
| address | text | NOT NULL |
| community_name | text | nullable |
| builder_name | text | nullable |
| last_walkthrough | date | nullable |
| next_walkthrough | date | nullable |
| created_by | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |

### Table: plos
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| plo_id | text | UNIQUE, auto-generated PLO-YYYY-NNN |
| property_id | uuid | NOT NULL, FK → properties(id) |
| inspection_type | text | NOT NULL, CHECK enum |
| assigned_inspector_id | uuid | nullable, FK → **inspectors.id** (NOT auth.users) |
| scheduled_date | date | nullable |
| scheduled_time | time | nullable |
| status | text | NOT NULL DEFAULT 'Scheduled' |
| notes | text | nullable |
| rooms_completed | jsonb | DEFAULT '{}' |
| homeowner_signature | text | nullable, base64 |
| inspector_signature | text | nullable, base64 |
| access_code | char(4) | nullable |
| closed_at | timestamptz | nullable |
| created_by | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |

### Table: inspection_items
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| plo_id | uuid | NOT NULL, FK → plos(id) ON DELETE CASCADE |
| room | text | NOT NULL, CHECK enum |
| description | text | nullable |
| photo_url | text | nullable, storage PATH not full URL |
| trade_type | text | nullable, CHECK enum |
| severity | text | NOT NULL DEFAULT 'Low' |
| is_hazard | boolean | NOT NULL DEFAULT false |
| item_status | text | NOT NULL DEFAULT 'Open' |
| line_order | integer | NOT NULL DEFAULT 0 |
| created_at | timestamptz | DEFAULT now() |

### Table: work_orders
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| work_order_id | text | UNIQUE, auto-generated WO-YYYY-NNN |
| plo_id | uuid | NOT NULL, FK → plos(id) |
| assigned_contractor_id | uuid | nullable, FK → **contractors.id** (NOT auth.users) |
| status | text | NOT NULL DEFAULT 'Open' |
| notes | text | nullable |
| created_by | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |

### Enums (CHECK constraints, not Postgres enums)
```
inspection_type: 'Pre-Drywall' | 'Home Demo' | '30-Day' | 'Interim' | '1-Year'
plo_status:      'Scheduled' | 'In Progress' | 'Under Review' | 'Closed'
room:            'Kitchen' | 'Living Room' | 'Master Bedroom' | 'Bedroom 2' | 'Bedroom 3' | 'Bathroom' | 'Master Bath' | 'Laundry' | 'Garage' | 'Basement' | 'Exterior' | 'Roof' | 'Other'
trade_type:      'Painter' | 'Plumber' | 'Electrician' | 'Carpenter' | 'Hardware' | 'HVAC' | 'Roofer' | 'General'
severity:        'Low' | 'Medium' | 'Urgent'
item_status:     'Open' | 'In Progress' | 'Resolved'
wo_status:       'Open' | 'In Progress' | 'Closed'
```

---

## TYPESCRIPT TYPES (src/lib/types.ts)

```typescript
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
```

---

## AUTH SYSTEM

### Three user types — how they are stored:

| Role | Auth table | Profile table | Login |
|------|-----------|---------------|-------|
| Property Manager | auth.users | profiles (id = auth.uid()) | Email/password via app |
| Inspector | auth.users | inspectors (auth_user_id = auth.uid()) | Email/password via app |
| Contractor | auth.users | contractors (auth_user_id = auth.uid()) | Email/password via app |

### useAuth fetchProfile logic:
```
1. Get auth.uid() from session
2. Check profiles WHERE id = auth.uid() → if found → role = 'property_manager'
                                           authId = auth.uid()
                                           rowId = auth.uid() (same for PM)
3. Check inspectors WHERE auth_user_id = auth.uid() → if found → role = 'inspector'
                                                        authId = auth.uid()
                                                        rowId = inspectors.id (DIFFERENT)
4. Check contractors WHERE auth_user_id = auth.uid() → if found → role = 'contractor'
                                                         authId = auth.uid()
                                                         rowId = contractors.id (DIFFERENT)
5. If none found → return null (show "Account not configured" error)
```

### NO SIGNUP PAGE
- Property managers are created directly in Supabase Auth dashboard
- Inspectors and contractors are created by PM via Users module using Edge Function
- /signup route does NOT exist

### Edge Function for user creation:
```
URL: https://lbgzamnkbytdhnokhvxy.supabase.co/functions/v1/create-user
Method: POST
Headers: Authorization: Bearer {session.access_token}
Body: {
  role: 'inspector' | 'contractor'
  email: string
  password: string
  full_name: string
  phone?: string
  trade_type?: string    (required for contractor)
  company_name?: string  (optional for contractor)
}
```

---

## ROUTING

```
PUBLIC:
/login                              LoginPage

PROPERTY MANAGER (/pm/*):
/pm/dashboard                       PM Dashboard
/pm/properties                      Properties list
/pm/properties/new                  New Property
/pm/properties/:id                  Property Detail
/pm/plos                            PLOs list
/pm/plos/new                        New PLO
/pm/plos/:id                        PLO Detail
/pm/plos/:id/print                  Work Order Print
/pm/work-orders                     Work Orders list
/pm/work-orders/:id                 Work Order Detail
/pm/users/inspectors                Inspectors management
/pm/users/contractors               Contractors management

INSPECTOR (/inspector/*):
/inspector/dashboard                Inspector Dashboard
/inspector/plos/new                 New PLO (existing property only)

CONTRACTOR (/contractor/*):
/contractor/dashboard               Contractor Dashboard
/contractor/work-orders             Work Orders
/contractor/work-orders/:id         Work Order Detail
/contractor/plos/:id                PLO view only

SHARED (all authenticated):
/inspect/:plo_id                    Inspection form (no layout shell)
/inspect/:plo_id/complete           Sign off
/scan                               QR Scanner

* → NotFoundPage
```

### Route guards:
- No profile after valid session → show error message (NOT redirect to login)
- Wrong role for route → redirect to that role's dashboard
- PM → /pm/dashboard
- Inspector → /inspector/dashboard
- Contractor → /contractor/dashboard

---

## USER ACCESS MATRIX

| Feature | Property Manager | Inspector | Contractor |
|---------|-----------------|-----------|------------|
| Dashboard | Full stats | Own PLOs + WOs | Own WOs only |
| Properties | Full CRUD | View only | View only |
| PLOs | Full CRUD | View assigned, conduct inspection | View related, update item status |
| Inspection form | View | Full access on assigned | — |
| Work Orders | Full CRUD + assign contractor | View related | View assigned, update status |
| Users | Full CRUD | — | — |
| QR Scan | — | ✓ | ✓ |

---

## PAGE SPECIFICATIONS

### LoginPage
- Centered card, max-width 400px, vertically centered
- Project{H}C logo: "Project" in text-primary, "{H}C" with H in #2563EB
- Subtitle: "Inspection & Warranty Management"
- Email input + Password input
- "Sign in" primary button (full width)
- Error message below button if login fails
- NO signup link, NO forgot password link (v1)

### PM Dashboard
- Header: "Dashboard" | buttons: "+ New Property" (secondary) + "+ New PLO" (primary)
- Stats row: 4 cards
  - Total Properties: count from properties
  - Active PLOs: count from plos WHERE status != 'Closed'
  - Urgent Items: count from inspection_items WHERE severity='Urgent' AND item_status!='Resolved'
  - Closed This Month: count from plos WHERE status='Closed' AND closed_at >= startOfMonth
- PLO table: PLO ID (blue link) | LOT # | Homeowner | Type | Inspector | Scheduled | Status badge
- Empty state if no PLOs

### Properties Page
- Header: "Properties" | "+ New Property" button
- Search: filter by lot_number or homeowner_name (client-side)
- Grid: 3 cols desktop, 2 tablet, 1 mobile, gap-4
- Property card:
  - Top: LOT [number] (text-2xl font-bold) + community badge (right)
  - Homeowner name (text-sm font-medium)
  - Address (text-xs text-muted)
  - Bottom row: last walkthrough | next walkthrough | PLO count badge
  - Full card is clickable → property detail

### New Property Form
- Back button + "New Property" title
- Max-width 640px
- Section "Lot": Lot Number* | Community Name | Builder Name
- Section "Homeowner": Full Name* | Email | Phone | Address*
- Section "Schedule": Last Walkthrough (date) | Next Walkthrough (date) — side by side
- Footer: Cancel (secondary) | Save Property (primary)

### Property Detail
- Back link "← Properties"
- Header card: LOT [number] large + community badge | homeowner name/email/phone | address | builder | last/next walkthrough | Edit button
- "Punch List Orders" section: table + "+ New PLO" button
- PLO table same as dashboard but filtered to this property

### New PLO Form
- Back button
- "Select Property" section:
  - Search input → live filter dropdown showing lot # + homeowner
  - Selected property shown as card (lot, address, homeowner)
  - Clear/change button
- "Inspection Details" section:
  - Inspection Type (select dropdown)
  - Assign Inspector (select dropdown — active inspectors only)
  - Date (date input) + Time (time input) side by side
- "Notes" section: textarea
- Footer: Cancel | "Create PLO" (primary)
- On success → navigate to /pm/plos/:id/print

### PLO Detail
- Back link "← PLOs"
- Header card:
  - Left: LOT [number] large + PLO ID (text-blue-600) + Status badge
  - Sub: inspection type + date + inspector name
  - Sub: homeowner + address
  - Right: QR code 80px + "Print Work Order" button
- Stats row: Items | Urgent | Hazards (3 mini cards)
- Inspection Items section (if any):
  - Grouped by room with room header
  - Each item: severity border + description + trade badge + hazard icon + status badge
  - Sorted by line_order within room
- Actions (PM only): "Submit for Review" button if status = 'Scheduled' or 'In Progress'
- Work Order section (if WO exists): link to work order

### Work Order Print Page
- Print button (hidden on print)
- Back button (hidden on print)
- Printable document:
  LEFT COLUMN:
    - Project{H}C logo
    - "WORK ORDER" label (text-xs uppercase tracking-wide text-muted)
    - PLO ID (text-2xl font-bold)
    - Inspection type
  RIGHT COLUMN:
    - "LOT" label
    - Lot number (text-7xl font-bold)
    - QR code 120px
  DIVIDER
  2-COLUMN GRID:
    - HOMEOWNER | SCHEDULED
    - [name]    | [date + time]
    - ADDRESS   | INSPECTOR
    - [address] | [name]
    - COMMUNITY | PHONE
    - [name]    | [phone]
  ACCESS CODE BOX:
    - Border box, centered
    - "ACCESS CODE" label
    - 4-digit code large (text-3xl font-mono font-bold)
    - "Use this code if prompted when scanning QR"
  NOTES BOX (if notes)
  FOOTER: "Scan the QR code to open this inspection in Project{H}C — projecth.nimphstudios.com"
- QR encodes: https://projecth.nimphstudios.com/inspect/[plo_id]

### Work Orders Page (PM)
- Header: "Work Orders"
- Status filter tabs: All | Open | In Progress | Closed
- Table: WO ID | PLO ID | LOT # | Homeowner | Assigned To | Created | Status | Actions
- "Assign" button in Actions if no contractor assigned
- Assign contractor: dropdown modal → updates assigned_contractor_id
- Row click → work order detail

### Work Order Detail (PM)
- Header: WO ID + PLO ID + status
- Property info card
- Assigned contractor (editable — dropdown to change)
- Items grouped by TRADE TYPE
  - Each trade section: trade name header
  - Items: room label + description + severity + hazard + status
- Update WO status button

### Users — Inspectors
- Header: "Inspectors" | "Add Inspector" button
- Table: Name | Email | Phone | Status (Active/Inactive badge) | Actions
- Actions: Edit (pencil) | Activate/Deactivate toggle
- Cannot deactivate yourself (compare inspector.auth_user_id === session.user.id)
- Add Inspector modal:
  - Full Name* | Email* | Password* (no default value shown) | Phone
  - Submit → calls Edge Function
  - Show spinner during call
  - Show success or error message
- Edit modal: Full Name + Phone only (not email or password)

### Users — Contractors
- Same as Inspectors plus:
  - Company Name field
  - Trade Type (required dropdown)
- Table: Name | Company | Trade | Email | Phone | Status | Actions

### Inspector Dashboard
- Greeting: time-aware ("Good morning/afternoon/evening, [first name]")
  - morning: 5am–12pm | afternoon: 12pm–5pm | evening: 5pm–5am
- QR Scan button top-right
- "Today's Inspections" section:
  - Date display: "Today, [Day Month Date]"
  - Large job cards (full width):
    - LOT [number] (text-2xl font-bold) + inspection type badge
    - Homeowner name + address
    - Time (text-xl)
    - Status badge
    - "Open Inspection" blue full-width button → /inspect/:plo_id
  - CRITICAL: fetch plos WHERE assigned_inspector_id = profile.rowId (inspectors.id NOT auth.uid())
- "Upcoming" section:
  - Cards grouped by date for next 7 days
  - Smaller card style
- Empty state: "No inspections scheduled for today"

### Inspection Page (/inspect/:plo_id)
No AppLayout shell — standalone page.

SCREEN A — Room Selection:
- Sticky navy header (z-50):
  - Left: LOT [number] white bold + PLO ID blue
  - Right: "[N] items" amber badge
- Sub-header: homeowner name + inspection type + scheduled date
- "Start Inspection" button: visible if status = 'Scheduled' → sets 'In Progress'
- Progress bar: "[X] of 13 rooms visited" with blue fill
- Room grid (2 cols, 64px min per tile):
  - No items: bg-white border-[#E4E7EC] text-primary
  - Has items: border-[#2563EB] border-2 (blue)
  - Has urgent/hazard: border-[#DC2626] border-2 (red)
  - Complete: bg-[#ECFDF5] border-[#059669] (green)
  - Item count: amber badge top-right of tile
- "Complete Inspection" sticky bottom bar (shows after ≥1 item):
  - Blue full-width button → /inspect/:plo_id/complete

SCREEN B — Room Detail:
(replaces Screen A content, same header)
- Sticky white sub-bar:
  - Breadcrumb: "← All Rooms" (clickable) " › " Room Name
  - Right: "🎤 Voice" button — grayed, click shows toast "Voice logging coming soon — Beta"
  - Bottom: subtle "✓ Saved" appears briefly after each save
- Room title: text-xl font-semibold
- Lined item list:
  Each row (min 52px height):
  - Line number: text-xs text-muted w-6
  - Text input: flex-1, one line, placeholder "Add finding...", saves on blur (debounced 500ms)
  - Trade select: small pill select (Painter/Plumber/etc) saves on change
  - Severity dot: 12px circle, tap cycles Low(gray)→Medium(amber)→Urgent(red), saves on click
  - Hazard flag 🚩: gray normally, red when active, tap toggles, saves on click
  - Camera icon: tap → opens file input with capture="environment" → shows thumbnail on that row
  - Each field saves individually — do NOT batch saves
- "+ Add line" button: inserts new row, focus text input
- "Mark room complete ✓" button at bottom: merges rooms_completed, returns to Screen A

Photo storage:
  - Upload path: `{plo_id}/{room_name}/{uuid}.jpg`
  - Store the PATH in photo_url column (not full URL)
  - To display: use createSignedUrl(path, 3600)

Line order:
  - On add: MAX(line_order) for that plo+room from cache + 1
  - Use optimistic update: add to cache immediately, then insert to DB
  - On conflict: refetch items for that room

### Complete Inspection (/inspect/:plo_id/complete)
- Same sticky navy header
- Back button → /inspect/:plo_id
- "Review & Sign Off" title
- Summary stats: Total Items | Urgent | Hazards
- Items list (read-only): grouped by room, same card style as PLO detail
- Sign Off section:
  - "Homeowner Signature" label + canvas (react-signature-canvas, 300×150px)
  - Clear button below each canvas
  - "Inspector Signature" label + canvas
  - Both required validation before submit
- "Submit Inspection" blue full-width button:
  - Saves homeowner_signature + inspector_signature (base64) to plo
  - Sets plo.status = 'Under Review'
  - This triggers auto_create_work_order DB trigger
  - Navigate → /inspector/dashboard

### Contractor Dashboard
- Header: "My Work Orders"
- Stats: Open | In Progress | Closed counts
- Work orders table: WO ID | PLO ID | LOT # | Homeowner | Status | View button
- Empty state
- CRITICAL: fetch work_orders WHERE assigned_contractor_id = profile.rowId (contractors.id NOT auth.uid())

### Contractor Work Order Detail
- Header: WO ID + status
- Property info (view only)
- PLO info (view only)
- Items grouped by contractor's trade_type:
  - Show items WHERE trade_type = contractor.trade_type
  - ALSO show items WHERE trade_type IS NULL (unassigned items visible to all)
  - Each item: room + description + severity + hazard flag
  - Item status dropdown: Open → In Progress → Resolved
  - Status change saves immediately to inspection_items

### Contractor PLO Detail (/contractor/plos/:id)
- View only — no edit capabilities
- Shows PLO info + property info
- Shows inspection items (all rooms, read-only)
- Back to work order link

### QR Scan Page (/scan)
- Full screen, no layout shell
- html5-qrcode camera
- Dark overlay with white scan frame (240×240px centered)
- "Scanning for QR code..." text below frame
- Cancel button bottom → navigate back
- On scan success: navigate to /inspect/[decoded_plo_id]
- Error handling: camera permission denied → show instructions + retry button
- accessible to inspector and contractor roles

---

## HOOKS IMPLEMENTATION GUIDE

### useAuth (src/hooks/useAuth.ts)
```typescript
// State:
const [user, setUser] = useState<User | null>(null)
const [profile, setProfile] = useState<UserProfile | null>(null)
const [loading, setLoading] = useState(true)
const [profileError, setProfileError] = useState<string | null>(null)

// fetchProfile(authUid: string): Promise<UserProfile | null>
// 1. Check profiles WHERE id = authUid → PM
// 2. Check inspectors WHERE auth_user_id = authUid → Inspector
// 3. Check contractors WHERE auth_user_id = authUid → Contractor
// 4. Return null if none found

// Profile building:
// For PM:
return {
  authId: authUid,
  rowId: authUid,  // same for PM
  role: 'property_manager',
  full_name: row.full_name,
  email: row.email,
  phone: row.phone ?? undefined,
}

// For Inspector:
return {
  authId: authUid,
  rowId: row.id,   // DIFFERENT — inspectors.id
  role: 'inspector',
  full_name: row.full_name,
  email: row.email,
  phone: row.phone ?? undefined,
  active: row.active,
}

// For Contractor:
return {
  authId: authUid,
  rowId: row.id,   // DIFFERENT — contractors.id
  role: 'contractor',
  full_name: row.full_name,
  email: row.email,
  phone: row.phone ?? undefined,
  trade_type: row.trade_type,
  company_name: row.company_name ?? undefined,
  active: row.active,
}
```

### useInspectorSchedule (src/hooks/useInspectorSchedule.ts)
```typescript
// ALWAYS use profile.rowId — this is inspectors.id
// NEVER use profile.authId for this query

const fetchSchedule = (inspectorRowId: string) =>
  supabase
    .from('plos')
    .select('*, property:properties(*)')
    .eq('assigned_inspector_id', inspectorRowId)  // rowId HERE
    .not('scheduled_date', 'is', null)
    .order('scheduled_date', { ascending: true })
    .order('scheduled_time', { ascending: true, nullsFirst: false })
```

### useContractorWorkOrders (src/hooks/useWorkOrders.ts)
```typescript
// ALWAYS use profile.rowId — this is contractors.id
const fetchContractorWorkOrders = (contractorRowId: string) =>
  supabase
    .from('work_orders')
    .select('*, plo:plos(*, property:properties(*))')
    .eq('assigned_contractor_id', contractorRowId)  // rowId HERE
    .order('created_at', { ascending: false })
```

### useDashboardStats (src/hooks/useDashboardStats.ts)
```typescript
// Closed This Month — uses closed_at column (NOT created_at)
const monthStart = startOfMonth(new Date()).toISOString()
const monthEnd = endOfMonth(new Date()).toISOString()

supabase.from('plos')
  .select('id', { count: 'exact', head: true })
  .eq('status', 'Closed')
  .gte('closed_at', monthStart)   // closed_at — NOT created_at
  .lte('closed_at', monthEnd)
```

### Photo handling (src/pages/inspector/InspectionPage.tsx)
```typescript
// Upload
const path = `${ploId}/${room}/${crypto.randomUUID()}.jpg`
await supabase.storage.from('inspection-photos').upload(path, blob, {
  contentType: 'image/jpeg',
  upsert: false,
})
// Store path in DB — NOT a URL
await supabase.from('inspection_items').update({ photo_url: path }).eq('id', itemId)

// Display — always use signed URL
const { data } = await supabase.storage
  .from('inspection-photos')
  .createSignedUrl(path, 3600)
const displayUrl = data?.signedUrl
```

### Creating Inspector/Contractor (via Edge Function)
```typescript
const createUser = async (payload: CreateUserPayload) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')

  const res = await fetch(
    `${import.meta.env.VITE_EDGE_FUNCTION_URL}/create-user`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    }
  )

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error ?? 'Failed to create user')
  }

  return res.json()
}
```

---

## FILE STRUCTURE
```
projecthc/
├── .cursorrules              ← AI behavior rules
├── DESIGN.md                 ← This file
├── .env.local                ← env vars (not committed)
├── .gitignore
├── index.html                ← loads Inter font
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── lib/
    │   ├── supabase.ts       ← anon client ONLY
    │   ├── types.ts          ← all interfaces
    │   ├── utils.ts          ← helpers
    │   ├── format.ts         ← date/time formatters
    │   └── qr.ts             ← QR URL builder
    ├── hooks/
    │   ├── useAuth.ts
    │   ├── useProperties.ts
    │   ├── usePLOs.ts
    │   ├── useInspectionItems.ts
    │   ├── useWorkOrders.ts
    │   ├── useInspectors.ts
    │   ├── useContractors.ts
    │   ├── useDashboardStats.ts
    │   └── useInspectorSchedule.ts
    ├── components/
    │   ├── layout/
    │   │   ├── AppLayout.tsx
    │   │   ├── Sidebar.tsx
    │   │   └── PageHeader.tsx
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Select.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Card.tsx
    │   │   ├── Spinner.tsx
    │   │   ├── Toast.tsx
    │   │   ├── EmptyState.tsx
    │   │   └── Table.tsx
    │   └── shared/
    │       ├── StatusBadge.tsx
    │       └── SeverityBadge.tsx
    └── pages/
        ├── auth/
        │   └── LoginPage.tsx
        ├── pm/
        │   ├── Dashboard.tsx
        │   ├── Properties/
        │   │   ├── PropertiesPage.tsx
        │   │   ├── NewPropertyPage.tsx
        │   │   └── PropertyDetailPage.tsx
        │   ├── PLOs/
        │   │   ├── PLOsPage.tsx
        │   │   ├── NewPLOPage.tsx
        │   │   ├── PLODetailPage.tsx
        │   │   └── WorkOrderPrintPage.tsx
        │   ├── WorkOrders/
        │   │   ├── WorkOrdersPage.tsx
        │   │   └── WorkOrderDetailPage.tsx
        │   └── Users/
        │       ├── InspectorsPage.tsx
        │       └── ContractorsPage.tsx
        ├── inspector/
        │   ├── InspectorDashboard.tsx
        │   ├── InspectionPage.tsx
        │   └── CompleteInspectionPage.tsx
        ├── contractor/
        │   ├── ContractorDashboard.tsx
        │   ├── ContractorWorkOrdersPage.tsx
        │   ├── ContractorWorkOrderDetailPage.tsx
        │   └── ContractorPLODetailPage.tsx
        └── shared/
            ├── QRScanPage.tsx
            └── NotFoundPage.tsx
```

---

## ENV VARIABLES (.env.local)
```
VITE_SUPABASE_URL=https://lbgzamnkbytdhnokhvxy.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxiZ3phbW5rYnl0ZGhub2todnh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwNTYyMjksImV4cCI6MjA5MjYzMjIyOX0.dJPCql3_HNQSVHugA6I0--cnfr6z9PL2mcGMHdgCDbw
VITE_APP_URL=https://projecth.nimphstudios.com
VITE_STORAGE_BUCKET=inspection-photos
VITE_EDGE_FUNCTION_URL=https://lbgzamnkbytdhnokhvxy.supabase.co/functions/v1
```

NEVER add VITE_SUPABASE_SERVICE_ROLE_KEY — it does not exist in this project.

---

## KNOWN ANTI-PATTERNS — NEVER DO THESE

1. `supabase.from('inspectors').eq('auth_user_id', profile.rowId)` ← WRONG, use profile.authId
2. `supabase.from('plos').eq('assigned_inspector_id', profile.authId)` ← WRONG, use profile.rowId
3. `import { createClient } from '@supabase/supabase-js'; createClient(url, SERVICE_ROLE_KEY)` ← NEVER
4. `inspectors.is_active` ← WRONG, column is `active`
5. `contractors.is_active` ← WRONG, column is `active`
6. `getPublicUrl()` for photos ← WRONG, use createSignedUrl()
7. Generating PLO/WO IDs in frontend code ← WRONG, DB triggers handle this
8. Storing full photo URL in photo_url column ← WRONG, store path only
9. Using closed_at for anything other than "Closed This Month" stat ← it exists for that purpose
