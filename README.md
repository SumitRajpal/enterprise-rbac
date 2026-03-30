# RBAC Admin Portal

**Enterprise Role-Based Access Control management system** built with Next.js 16, React 19, TypeScript 6, and Tailwind CSS 4.

A dual-portal admin application that lets a **Super Admin** provision enterprises and a dedicated **Enterprise Admin** manage granular CRUD permissions and feature assignments for every role within their organisation.

---

## Table of Contents

- [Live Demo / Credentials](#live-demo--credentials)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Permission System](#permission-system)
- [Feature Assignment System](#feature-assignment-system)
- [Authentication & Session](#authentication--session)
- [State Management](#state-management)
- [UI Design System](#ui-design-system)
- [Getting Started](#getting-started)
- [Key Design Decisions](#key-design-decisions)

---

## Live Demo / Credentials

| Role             | Username     | Password      | Entry point               |
|------------------|--------------|---------------|---------------------------|
| Super Admin      | `superadmin` | `password123` | `/super-admin/dashboard`  |
| Enterprise Admin | _set via SA_ | _set via SA_  | `/enterprise/dashboard`   |

> Enterprise Admin accounts are created by the Super Admin inside each enterprise's **Admins** tab.

---

## Tech Stack

| Layer         | Technology                                           |
|---------------|------------------------------------------------------|
| Framework     | Next.js 16 (App Router, React Server Components)     |
| UI Library    | React 19                                             |
| Language      | TypeScript 6                                         |
| Styling       | Tailwind CSS 4 + tw-animate-css                      |
| Components    | shadcn/ui (Radix UI via @base-ui/react)              |
| Icons         | Lucide React                                         |
| Notifications | Sonner                                               |
| Font          | Open Sans (Google Fonts, weights 300–800)            |
| Monospace     | Geist Mono (slugs, keys, code)                       |
| Persistence   | localStorage with ephemeral fallback                 |
| Auth          | Cookie-based session (no external provider)          |

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                            Browser                               │
│                                                                  │
│  ┌───────────────────────────┐  ┌─────────────────────────────┐  │
│  │    Super Admin Portal     │  │  Enterprise Admin Portal    │  │
│  │    /super-admin/**        │  │  /enterprise/**             │  │
│  │                           │  │                             │  │
│  │  • Dashboard              │  │  • Dashboard                │  │
│  │  • Enterprises (CRUD)     │  │  • Roles (CRUD)             │  │
│  │  • Enterprise Admins      │  │    └─ 3-step RoleBuilder    │  │
│  │  • Entity availability    │  │         Step 1: Entities    │  │
│  └───────────────────────────┘  │         Step 2: Permissions │  │
│                                 │         Step 3: Features    │  │
│                                 └─────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                       Shared Layer                          │ │
│  │  AuthProvider  →  session cookie  ←→  useAuth hook         │ │
│  │  StoreProvider →  Redux-like store ←→ useSelector/Dispatch │ │
│  │  localStorage  ←→  db.ts (versioned + ephemeral fallback)  │ │
│  └──────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

### Route Groups (Next.js App Router)

```
app/
 ├── (super-admin)/        ← shares SuperAdminLayout (indigo sidebar)
 │   └── super-admin/...
 ├── (enterprise)/         ← shares EnterpriseLayout (violet sidebar)
 │   └── enterprise/...
 └── login/                ← public, no layout wrapper
```

Route groups give each portal an independent layout (sidebar + topbar) without affecting URL paths.

### Middleware

`src/middleware.ts` runs on every request and enforces:
- Unauthenticated users → redirect to `/login`
- Wrong portal for session type → redirect to correct dashboard
- Public paths (`/login`) always allowed

---

## Project Structure

```
src/
├── app/
│   ├── (enterprise)/
│   │   ├── layout.tsx                    # Enterprise shell (sidebar + topbar)
│   │   └── enterprise/
│   │       ├── dashboard/page.tsx
│   │       └── roles/
│   │           ├── page.tsx              # Roles list
│   │           ├── new/page.tsx          # Create role (RoleBuilder)
│   │           └── [id]/
│   │               ├── page.tsx          # Role detail (read-only)
│   │               └── edit/page.tsx     # Edit role (RoleBuilder)
│   ├── (super-admin)/
│   │   ├── layout.tsx                    # Super Admin shell
│   │   └── super-admin/
│   │       ├── dashboard/page.tsx
│   │       └── enterprises/
│   │           ├── page.tsx              # Enterprises list
│   │           ├── new/page.tsx
│   │           └── [id]/
│   │               ├── page.tsx          # Enterprise overview
│   │               ├── edit/page.tsx
│   │               ├── admins/page.tsx   # Manage enterprise admins
│   │               └── entities/page.tsx # Assign available entities/features
│   ├── login/page.tsx                    # Split-panel login page
│   ├── globals.css                       # Tailwind 4, Open Sans, keyframes
│   └── layout.tsx                        # Root: fonts, providers, Toaster
│
├── components/
│   ├── domain/                           # Business-domain components
│   │   ├── EntityTree/
│   │   │   ├── EntityAvailabilitySelector.tsx  # SA: assign to enterprise
│   │   │   ├── EntityScopeSelector.tsx         # EA: pick entities for role
│   │   │   ├── EntityFeatureAssigner.tsx       # EA: assign features + values
│   │   │   └── entity-tree-utils.ts            # Tree build + selection logic
│   │   ├── PermissionMatrix/
│   │   │   ├── PermissionMatrix.tsx      # CRUD grid with toggle-all
│   │   │   └── PermissionRow.tsx         # Memoised row with Switch toggles
│   │   └── RoleBuilder/
│   │       ├── RoleBuilder.tsx           # Step orchestrator
│   │       ├── RoleBuilderStep1.tsx      # Name + entity selection
│   │       ├── RoleBuilderStep2.tsx      # Permission matrix
│   │       └── RoleBuilderStep3.tsx      # Feature assignment
│   ├── layout/
│   │   ├── SuperAdminSidebar.tsx         # Collapsible (indigo-950 theme)
│   │   ├── EnterpriseAdminSidebar.tsx    # Collapsible (violet-950 theme)
│   │   └── TopBar.tsx                   # Breadcrumb + notifications + user
│   ├── primitives/                       # Generic reusable components
│   │   ├── DataTable/                    # Searchable + sortable table
│   │   ├── StatsCard/                    # KPI card with trend indicator
│   │   ├── StepWizard/                   # Multi-step form shell
│   │   ├── ToggleMatrix/                 # Generic boolean grid
│   │   └── TreeSelect/                   # Checkbox tree (indeterminate state)
│   ├── shared/
│   │   ├── ConfirmDialog.tsx
│   │   ├── EmptyState.tsx
│   │   └── PageHeader.tsx
│   └── ui/                               # shadcn/ui base primitives
│
├── hooks/
│   ├── useAuth.ts                        # login / logout / session
│   ├── useEnterprises.ts                 # enterprise CRUD + stats
│   ├── useEnterpriseForm.ts              # enterprise form state
│   ├── useRoles.ts                       # role CRUD for current enterprise
│   ├── useRoleBuilderForm.ts             # RoleBuilder multi-step state
│   └── useSelector.ts                    # typed store selector + dispatch
│
└── lib/
    ├── types.ts                          # All TypeScript interfaces
    ├── constants.ts                      # 20-entity master list
    ├── validators.ts                     # Pure validation functions
    ├── entity-utils.ts                   # Entity definition helpers
    ├── permission-cascade.ts             # Cascade rules + disabled perms
    ├── utils.ts                          # cn(), formatDate(), etc.
    ├── auth/
    │   ├── auth.ts                       # Session encode/decode (cookie)
    │   └── AuthProvider.tsx              # React context for session
    ├── db/
    │   ├── db.ts                         # localStorage abstraction
    │   ├── storage-types.ts              # Versioned storage schema
    │   └── migrators.ts                  # Schema migration handlers
    └── store/
        ├── store.ts                      # createStore (Redux-like)
        ├── StoreProvider.tsx             # React context for store
        ├── actions.ts                    # Action creators
        └── selectors.ts                  # Memoised selectors
```

---

## Data Model

```
Enterprise
├── id                  UUID
├── name                string
├── slug                string            (URL-safe, unique)
├── createdAt           ISO timestamp
├── enterpriseAdmins[]
│   ├── id
│   ├── username
│   └── passwordHash
├── availableEntities   string[]          ← entity IDs enabled by SA
├── availableFeatures   Record<entityId, featureId[]>
└── roles[]
    ├── id
    ├── name
    ├── stale           boolean           ← true when entity list changed post-creation
    ├── permissions     Record<entityId, Permission>
    │                   Permission = { read, write, edit, delete }  (all boolean)
    └── features        EntityFeatureMap
                        = Record<entityId, Record<featureId, FeatureAssignment>>
                          FeatureAssignment = { enabled: boolean, value?: string }
```

### Entity Master List (20 entities, 6 features each)

| Entity        | Sample Features                                         |
|---------------|---------------------------------------------------------|
| Lectures      | youtube, download, subtitles, live_stream, recording, captions |
| Courses       | certificates, preview, bulk_enroll, ...                 |
| Users         | sso, bulk_import, profile_fields, ...                   |
| Assignments   | plagiarism, peer_review, rubrics, ...                   |
| Reports       | export_pdf, scheduled, custom_fields, ...               |
| + 15 more     | see `src/lib/constants.ts`                              |

---

## Permission System

### Permission Keys

| Key      | Meaning                     |
|----------|-----------------------------|
| `read`   | View any record             |
| `write`  | Create new records          |
| `edit`   | Modify existing records     |
| `delete` | Remove records              |

### Cascade Rules (`src/lib/permission-cascade.ts`)

| Permission enabled | Auto-enables `read` | Reason                         |
|--------------------|---------------------|--------------------------------|
| `write`            | ✅                   | Can't create without viewing   |
| `edit`             | ✅                   | Can't edit without viewing     |
| `delete`           | ✅                   | Can't delete without viewing   |

`read` is **implicitly required** by all other permissions. The toggle is locked and visually disabled whenever any of write / edit / delete is active.

### Role Builder — 3 Steps

```
Step 1 — Scope
  ├── Enter role name (max 60 chars)
  └── Pick entities from enterprise's available list

Step 2 — Permissions
  ├── PermissionMatrix: one row per selected entity
  ├── Columns: Read / Write / Edit / Delete  (Switch toggles)
  └── Toggle-all buttons in column headers

Step 3 — Features
  ├── EntityFeatureAssigner: tree of selected entities and their features
  ├── Enable individual features per entity
  └── Optional value field per feature (YouTube key, stream URL, etc.)
```

---

## Feature Assignment System

The Super Admin controls which entities and features are **available per enterprise** at `/super-admin/enterprises/[id]/entities`.

The Enterprise Admin can only assign features the SA has unlocked. Features support an optional `value` string for configuration data that differs per deployment.

```
SA enables for Enterprise A:
  lectures → [youtube, subtitles]
  reports  → [export_pdf]

EA creates Role "Teacher":
  lectures → youtube  (enabled, value: "AIzaSy...")
  lectures → subtitles (enabled)
  reports  → export_pdf (disabled)
```

---

## Authentication & Session

- **Super Admin** is hardcoded (`superadmin / password123`) — no DB required.
- **Enterprise Admins** are stored in `enterprise.enterpriseAdmins[]` with hashed passwords.
- On login a signed session is written to an HTTP cookie (`rbac_session`).
- `AuthProvider` reads the cookie on mount and exposes `session` via React context.
- `middleware.ts` validates the cookie on every navigation and redirects accordingly.
- Sessions survive full-page refreshes (cookie-based, not memory-only).

---

## State Management

A lightweight Redux-like store (`src/lib/store/store.ts`) manages all application state:

```
AppState
├── session         Session | null
├── enterprises     Enterprise[]
├── status          'idle' | 'loading' | 'error'
├── error           string | null
├── isDirty         boolean   ← unsaved changes flag
└── ephemeralMode   boolean   ← localStorage unavailable
```

**Actions** (`actions.ts`): `setSession`, `createEnterprise`, `updateEnterprise`, `deleteEnterprise`, `createRole`, `updateRole`, `deleteRole`, `setAvailableEntities`, `addAdmin`, `removeAdmin`, …

**Persistence**: every state mutation is serialised to `localStorage` via `db.ts`. If localStorage is unavailable (private browsing, storage quota), the app runs in **ephemeral mode** — an amber banner warns the user that data will not persist.

---

## UI Design System

### Typography — Open Sans

| Weight | Tailwind Class  | Usage                                       |
|--------|-----------------|---------------------------------------------|
| 300    | `font-light`    | Long-form prose, subtle helper text         |
| 400    | `font-normal`   | Body copy, table cells, input values        |
| 500    | `font-medium`   | Captions, badges, secondary labels          |
| 600    | `font-semibold` | Nav items, form labels, card sub-headings   |
| 700    | `font-bold`     | Page headings (h1/h2), section titles       |
| 800    | `font-extrabold`| Display headings, hero text, stat numbers   |

> `font-black` (900) is intentionally unused — Open Sans does not include a Black cut and would silently fall back to a system font.

Monospace: **Geist Mono** — slugs, API keys, code snippets.

### Colour Palette

| Token             | Value                        | Usage                          |
|-------------------|------------------------------|--------------------------------|
| Primary gradient  | Indigo 600 → Violet 600      | CTA buttons, active states     |
| Super Admin bg    | `indigo-950` (#1e1b4b)       | SA portal sidebar              |
| Enterprise bg     | `violet-950`                 | EA portal sidebar              |
| App canvas        | `slate-50`                   | Main content background        |
| Card surface      | `white` + `slate-100` border | Content cards                  |
| Destructive       | Red 500                      | Delete actions, error states   |

### CSS Animations (`globals.css`)

| Keyframe          | Duration | Usage                           |
|-------------------|----------|---------------------------------|
| `float-slow`      | 8 s      | Login bg orb 1                  |
| `float-medium`    | 6 s      | Login bg orb 2                  |
| `float-fast`      | 5 s      | Login bg orb 3                  |
| `fade-up`         | 0.5 s    | Staggered content entrance      |
| `shimmer`         | 1.4 s    | Skeleton / loading states       |
| `glow-pulse`      | 3 s      | Status dot indicators           |
| `gradient-shift`  | 10 s     | Animated gradient text          |

### Login Page Layout

```
┌───────────────────────────────┬──────────────────┐
│  LEFT  (flex-1, dark)         │  RIGHT (440px)   │
│                               │                  │
│  gradient-dark-panel bg       │  White panel     │
│  + 3 floating ambient orbs    │                  │
│  + 32px grid-dot overlay      │  Welcome back    │
│                               │  Username field  │
│  • Brand wordmark (700)       │  Password field  │
│  • Hero headline (800)        │  Sign-in button  │
│  • Feature cards (glass)      │                  │
│  • Bottom stats (800 / 500)   │  Demo creds      │
└───────────────────────────────┴──────────────────┘
            Hidden on mobile → form fills screen
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install & Run

```bash
# Clone the repository
git clone https://github.com/SumitRajpal/enterprise-rbac.git
cd enterprise-rbac

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects automatically to `/login`.

### Build for Production

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

---

## Key Design Decisions

**1. No external database**
All data lives in `localStorage`. This makes the project fully self-contained with zero infrastructure — ideal for demos and prototypes. The `db.ts` abstraction isolates persistence so swapping in a real API is a single-layer change.

**2. Route groups for dual portals**
Next.js `(super-admin)` and `(enterprise)` route groups give each portal its own layout component without touching URL paths. Middleware enforces portal/role separation on every request.

**3. Permission cascade at the UI level**
Cascade logic (`permission-cascade.ts`) runs synchronously in the browser — no round-trips required. Disabled switches are visually locked and annotated so users understand why `read` can't be toggled off when `write` is active.

**4. Stale role detection**
If a Super Admin removes an entity from an enterprise's available list *after* a role was already created with that entity, the role is flagged `stale: true`. The Enterprise Admin sees a warning badge and is prompted to review the role.

**5. Ephemeral mode fallback**
Rather than crashing when `localStorage` is unavailable, the app detects the failure on boot and falls back to in-memory state, surfacing a persistent amber banner. This keeps the app functional in private-browsing and restricted environments.

**6. Open Sans strict weight scale**
Open Sans (300–800) provides clean, professional legibility at all scales. The type hierarchy is enforced by convention — no two adjacent levels use the same weight — making the visual hierarchy self-evident without relying purely on size.

---

## Author

**Sumit Rajpal**
GitHub: [@SumitRajpal](https://github.com/SumitRajpal)
