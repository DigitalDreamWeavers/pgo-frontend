# Component Organization Quick Reference

## 📁 Folder Structure at a Glance

```
components/
│
├── 🔐 auth/
│   ├── ConvexClientProvider.tsx
│   └── LogoutButton.tsx
│
├── 📐 layout/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   └── Footer.tsx
│
├── 📊 dashboard/
│   ├── KPICard.tsx
│   ├── PersonalKPICard.tsx
│   ├── DetailedMetricCard.tsx
│   ├── SystemCard.tsx
│   ├── StatsCard.tsx
│   ├── SpeedometerCard.tsx
│   ├── DashboardGrid.tsx
│   ├── DocumentActivity.tsx
│   └── LoginTrail.tsx
│
├── 🔄 common/
│   ├── SearchBar.tsx
│   ├── Breadcrumbs.tsx
│   ├── TimeLocation.tsx
│   └── ThemeToggle.tsx
│
├── 🎨 ui/
│   ├── DetailView.tsx
│   ├── ExpandingAnimation.tsx
│   └── AIAssistant.tsx
│
└── index.ts (Barrel exports)
```

## 🎯 Where to Find Components

| Need | Location | Import |
|------|----------|--------|
| User authentication | `auth/` | `import { ConvexClientProvider } from "@/components/auth"` |
| Page header/nav | `layout/` | `import { Header, Sidebar } from "@/components/layout"` |
| KPI cards/metrics | `dashboard/` | `import { KPICard, PersonalKPICard } from "@/components/dashboard"` |
| Search or theme | `common/` | `import { SearchBar, ThemeToggle } from "@/components/common"` |
| Generic animations | `ui/` | `import { ExpandingAnimation } from "@/components/ui"` |

## ✨ Key Features

### Barrel Exports
Each folder has an `index.ts` that re-exports all components:
```typescript
// ✅ Clean import from category
import { Header, Sidebar } from "@/components/layout";

// ✅ Still works
import { Header } from "@/components/layout/Header";

// ✅ Also works - import from root
import { Header } from "@/components";
```

### Component Relationships

```
Dashboard Page
├── layout/Header
├── layout/Sidebar
├── common/SearchBar
├── common/Breadcrumbs
├── dashboard/KPICard
├── dashboard/PersonalKPICard
├── dashboard/DetailedMetricCard
├── dashboard/DashboardGrid
└── ui/AIAssistant

Mail Page
├── layout/Header
├── layout/Sidebar
├── common/Breadcrumbs
└── ui/AIAssistant
```

## 🚀 Adding a New Component

### Step 1: Determine Category
- **Auth-related?** → `auth/`
- **Page structure?** → `layout/`
- **Dashboard cards/metrics?** → `dashboard/`
- **Reusable tool?** → `common/`
- **Generic UI utility?** → `ui/`

### Step 2: Create File
```typescript
// components/dashboard/MyNewCard.tsx
"use client";

export function MyNewCard() {
  return <div>My Component</div>;
}
```

### Step 3: Update Category Index
```typescript
// components/dashboard/index.ts
export { KPICard } from "./KPICard";
export { MyNewCard } from "./MyNewCard";  // ← Add this
```

### Step 4: Use It
```typescript
import { MyNewCard } from "@/components/dashboard";
```

## 📋 Component Inventory

### 🔐 Auth (2)
- `ConvexClientProvider` - Wraps app with Convex auth
- `LogoutButton` - User logout

### 📐 Layout (3)
- `Header` - Top navigation bar
- `Sidebar` - Side navigation menu
- `Footer` - Page footer

### 📊 Dashboard (9)
- `KPICard` - Key performance indicator
- `PersonalKPICard` - User-specific metrics
- `DetailedMetricCard` - Metric breakdowns
- `SystemCard` - System status
- `StatsCard` - Statistics display
- `SpeedometerCard` - Gauge visualization
- `DashboardGrid` - Grid layout for cards
- `DocumentActivity` - Activity log
- `LoginTrail` - Login history

### 🔄 Common (4)
- `SearchBar` - Global search
- `Breadcrumbs` - Navigation breadcrumbs
- `TimeLocation` - Time/location display
- `ThemeToggle` - Dark/light mode

### 🎨 UI (3)
- `DetailView` - Detail page container
- `ExpandingAnimation` - Animation wrapper
- `AIAssistant` - AI chat interface

## 🎓 Import Cheat Sheet

```typescript
// Auth
import { ConvexClientProvider, LogoutButton } from "@/components/auth";

// Layout
import { Header, Sidebar, Footer } from "@/components/layout";

// Dashboard
import { 
  KPICard, 
  PersonalKPICard, 
  DetailedMetricCard,
  DashboardGrid 
} from "@/components/dashboard";

// Common
import { SearchBar, ThemeToggle } from "@/components/common";

// UI
import { AIAssistant, ExpandingAnimation } from "@/components/ui";

// All at once
import { Header, KPICard, SearchBar } from "@/components";
```

## 🔍 Finding Components

**By function:**
- Need to show metrics? → Look in `dashboard/`
- Need page navigation? → Look in `layout/`
- Need something reusable everywhere? → Look in `common/`

**By name pattern:**
- `*Card.tsx` → Usually in `dashboard/`
- `*Header.tsx` or `*Sidebar.tsx` → Usually in `layout/`
- Generic names → Could be in `ui/` or `common/`

## ✅ Best Practices

✅ Import from category index (barrel export)
```typescript
import { Header, Sidebar } from "@/components/layout";
```

✅ Group related imports
```typescript
import { KPICard, PersonalKPICard } from "@/components/dashboard";
import { Header, Sidebar } from "@/components/layout";
```

❌ Don't mix import styles in same file
```typescript
// Don't do this
import { Header } from "@/components/layout";
import { Sidebar } from "@/components/layout/Sidebar";
```

❌ Don't create deeply nested folders
```typescript
// Don't do this - too deep
components/dashboard/cards/kpi/KPICard.tsx
```

---

**For more details, see `COMPONENTS_STRUCTURE.md`**
