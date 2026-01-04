# System / Platform - Developer Console

> Trang cấu hình cấp hệ thống dành cho Developers với quyền cao nhất, ảnh hưởng toàn bộ hệ thống bao gồm cả Admin Dashboard.

## Tổng quan

**Mục đích**: Cung cấp giao diện quản lý hạ tầng kỹ thuật, monitoring, feature flags, và các cấu hình ảnh hưởng toàn cục.

**Đối tượng sử dụng**: Developers, DevOps, System Administrators

**Khác biệt với Admin**:
- Admin: Quản lý nội dung, users, sản phẩm (business logic)
- System: Quản lý hạ tầng, performance, integrations, feature toggles (technical infrastructure)

---

## Layout Structure

### Khác biệt với Admin Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER (Dark theme - phân biệt với Admin)                      │
│  Logo "System" | Environment Badge | Search | Alerts | Profile  │
├──────────────┬──────────────────────────────────────────────────┤
│              │                                                   │
│   SIDEBAR    │              MAIN CONTENT                        │
│   (Compact)  │                                                   │
│              │   ┌─────────────────────────────────────────┐    │
│   Overview   │   │  Breadcrumb: System > Feature Flags     │    │
│   ─────────  │   ├─────────────────────────────────────────┤    │
│   Monitoring │   │                                         │    │
│   Features   │   │           Page Content                  │    │
│   Integrations│  │                                         │    │
│   SEO        │   │                                         │    │
│   Security   │   └─────────────────────────────────────────┘    │
│   Logs       │                                                   │
│   Config     │                                                   │
│              │                                                   │
├──────────────┴──────────────────────────────────────────────────┤
│  STATUS BAR: System Health: ● Healthy | API: 45ms | DB: 12ms   │
└─────────────────────────────────────────────────────────────────┘
```

### Design System

**Color Scheme** (Dark-first để phân biệt với Admin):
```css
/* System Dashboard - Dark Theme */
--system-bg: #0f172a;           /* slate-900 */
--system-sidebar: #1e293b;      /* slate-800 */
--system-card: #1e293b;         /* slate-800 */
--system-border: #334155;       /* slate-700 */
--system-accent: #22d3ee;       /* cyan-400 - tech feel */
--system-success: #4ade80;      /* green-400 */
--system-warning: #fbbf24;      /* amber-400 */
--system-error: #f87171;        /* red-400 */
```

**Typography**:
- Font: JetBrains Mono hoặc Fira Code cho metrics/logs
- Monospace cho code snippets, API keys, env variables

---

## Routing Structure (CRUD Pages)

### Tổng quan Routes

```
/system                           # Dashboard Overview
/system/monitoring                # Real-time Metrics
/system/monitoring/bandwidth      # Bandwidth & Usage
/system/monitoring/errors         # Error Tracking
/system/monitoring/performance    # Performance Metrics

# FEATURE FLAGS - Full CRUD
/system/features                  # List all feature flags
/system/features/create           # Create new flag
/system/features/:id/edit         # Edit flag

# EXPERIMENTS - Full CRUD
/system/experiments               # List experiments
/system/experiments/create        # Create experiment
/system/experiments/:id/edit      # Edit experiment

# INTEGRATIONS - Full CRUD per type
/system/integrations              # Overview all integrations
/system/integrations/analytics              # List analytics providers
/system/integrations/analytics/create       # Add new analytics
/system/integrations/analytics/:id/edit     # Configure analytics
/system/integrations/payments               # List payment gateways
/system/integrations/payments/create        # Add payment gateway
/system/integrations/payments/:id/edit      # Configure payment
/system/integrations/email                  # List email services
/system/integrations/email/create           # Add email service
/system/integrations/email/:id/edit         # Configure email
/system/integrations/storage                # List storage providers
/system/integrations/storage/create         # Add storage
/system/integrations/storage/:id/edit       # Configure storage

# SEO - Mixed (some CRUD, some single page)
/system/seo                       # SEO Overview
/system/seo/sitemap               # Sitemap config (single page)
/system/seo/robots                # Robots.txt editor (single page)
/system/seo/schema                # Schema markup templates
/system/seo/schema/create         # Create schema template
/system/seo/schema/:id/edit       # Edit schema template
/system/seo/opengraph             # Open Graph defaults (single page)

# API KEYS - Full CRUD
/system/security/api-keys         # List API keys
/system/security/api-keys/create  # Create new key
/system/security/api-keys/:id/edit # Edit key permissions

# RATE LIMITING RULES - Full CRUD
/system/security/rate-limits      # List rate limit rules
/system/security/rate-limits/create  # Create rule
/system/security/rate-limits/:id/edit # Edit rule

# IP MANAGEMENT - Full CRUD
/system/security/ip-rules         # List IP whitelist/blacklist
/system/security/ip-rules/create  # Add IP rule
/system/security/ip-rules/:id/edit # Edit IP rule

# CORS - Single page config
/system/security/cors             # CORS configuration

# AUDIT LOG - List only (readonly)
/system/security/audit            # View audit logs

# LOGS - List only (readonly)
/system/logs                      # Application logs
/system/logs/errors               # Error logs

# ENVIRONMENT VARIABLES - Full CRUD
/system/config/env                # List all env vars
/system/config/env/create         # Add new variable
/system/config/env/:key/edit      # Edit variable

# CACHE - Single page
/system/config/cache              # Cache management

# SCHEDULED TASKS - Full CRUD
/system/config/tasks              # List scheduled tasks
/system/config/tasks/create       # Create task
/system/config/tasks/:id/edit     # Edit task

# QUEUE WORKERS - List + Actions
/system/config/queues             # List queue workers

# WEBHOOKS - Full CRUD
/system/webhooks                  # List webhooks
/system/webhooks/create           # Create webhook
/system/webhooks/:id/edit         # Edit webhook

# DATABASE TOOLS - Single page
/system/config/database           # Database tools

# DEPLOYMENTS - List + Actions (no create via UI)
/system/deployments               # Deployment history
/system/deployments/:id           # Deployment details

# HEALTH CHECKS - List + Config
/system/health                    # Health check status
/system/health/config             # Configure health checks
```

### Tổng số trang: ~52 pages

| Resource | List | Create | Edit | View | Notes |
|----------|------|--------|------|------|-------|
| Feature Flags | ✅ | ✅ | ✅ | - | Full CRUD |
| Experiments | ✅ | ✅ | ✅ | - | Full CRUD |
| Analytics Integrations | ✅ | ✅ | ✅ | - | Full CRUD |
| Payment Gateways | ✅ | ✅ | ✅ | - | Full CRUD |
| Email Services | ✅ | ✅ | ✅ | - | Full CRUD |
| Storage Providers | ✅ | ✅ | ✅ | - | Full CRUD |
| Schema Templates | ✅ | ✅ | ✅ | - | Full CRUD |
| API Keys | ✅ | ✅ | ✅ | - | Full CRUD |
| Rate Limit Rules | ✅ | ✅ | ✅ | - | Full CRUD |
| IP Rules | ✅ | ✅ | ✅ | - | Full CRUD |
| Environment Variables | ✅ | ✅ | ✅ | - | Full CRUD |
| Scheduled Tasks | ✅ | ✅ | ✅ | - | Full CRUD |
| Webhooks | ✅ | ✅ | ✅ | - | Full CRUD |
| Sitemap | - | - | - | - | Single config page |
| Robots.txt | - | - | - | - | Single editor page |
| Open Graph | - | - | - | - | Single config page |
| CORS | - | - | - | - | Single config page |
| Cache | - | - | - | - | Single management page |
| Database | - | - | - | - | Single tools page |
| Audit Logs | ✅ | - | - | ✅ | Read-only |
| App Logs | ✅ | - | - | ✅ | Read-only |
| Queue Workers | ✅ | - | - | - | List + actions only |
| Deployments | ✅ | - | - | ✅ | List + view details |
| Health Checks | ✅ | - | ✅ | - | List + config |

---

## Sidebar Menu Structure

```
🏠 Overview (Dashboard hệ thống)

📊 Monitoring
  ├── Real-time Metrics
  ├── Bandwidth & Usage
  ├── Error Tracking
  └── Performance

🎛️ Feature Flags
  ├── All Features (list, create, edit)
  ├── Experiments (list, create, edit)
  └── Rollout Rules

🔌 Integrations
  ├── Analytics (list, create, edit)
  ├── Payment Gateways (list, create, edit)
  ├── Email Services (list, create, edit)
  ├── Cloud Storage (list, create, edit)
  └── Third-party APIs

🔍 SEO & Discovery
  ├── Sitemap Generator (config page)
  ├── Robots.txt (editor page)
  ├── Schema Markup (list, create, edit)
  └── Open Graph Defaults (config page)

🔒 Security
  ├── API Keys (list, create, edit)
  ├── Rate Limiting (list, create, edit)
  ├── CORS Settings (config page)
  ├── IP Rules (list, create, edit)
  └── Audit Log (list only)

📜 Logs & Debug
  ├── Application Logs
  ├── Error Logs
  ├── Audit Trail
  └── Debug Console

⚙️ Configuration
  ├── Environment Variables
  ├── Cache Management
  ├── Queue Workers
  ├── Scheduled Tasks
  └── Database Tools

🚀 Deployments
  ├── Current Version
  ├── Release History
  ├── Rollback
  └── Health Checks
```

---

## Chi tiết từng trang

### 1. Overview Dashboard (`/system`)

**Layout**: Grid 12 columns

**Row 1: System Health Cards (4 cards)**
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ ● HEALTHY    │ │ API LATENCY  │ │ DB QUERIES   │ │ MEMORY USAGE │
│ All systems  │ │    45ms      │ │   1.2k/min   │ │    68%       │
│ operational  │ │   ↓12%       │ │   ↑5%        │ │   ↑2%        │
│              │ │ avg last 1h  │ │ last 5 min   │ │ 2.7GB/4GB    │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

**Card Component**:
```tsx
interface SystemHealthCard {
  status: 'healthy' | 'degraded' | 'down';
  title: string;
  value: string;
  change: { value: string; trend: 'up' | 'down' | 'neutral' };
  subtitle: string;
  sparkline?: number[]; // Mini chart data
}
```

**Row 2: Bandwidth & Traffic (Full width chart)**
```
┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH USAGE                          [7d] [30d] [90d] [1y]  │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │                                                             │ │
│ │     ╭──╮                    ╭─────╮                         │ │
│ │    ╱    ╲                  ╱       ╲       ╭──              │ │
│ │ ──╱      ╲────────────────╱         ╲─────╯                 │ │
│ │                                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Total: 125.4 GB    Avg: 4.18 GB/day    Peak: 8.2 GB (Jan 15)   │
│                                                                 │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐    │
│ │ API Requests    │ │ Static Assets   │ │ Media Files     │    │
│ │ 45.2 GB (36%)   │ │ 32.1 GB (26%)   │ │ 48.1 GB (38%)   │    │
│ │ ████████░░░░░░  │ │ █████░░░░░░░░░  │ │ ████████░░░░░░  │    │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

**Row 3: Quick Actions & Recent Alerts (2 columns)**
```
┌────────────────────────────────┐ ┌────────────────────────────────┐
│ QUICK ACTIONS                  │ │ RECENT ALERTS                  │
├────────────────────────────────┤ ├────────────────────────────────┤
│                                │ │                                │
│ [🔄 Clear Cache] [🔄 Rebuild] │ │ ⚠️ High memory usage (68%)     │
│ [📊 Run Health Check]          │ │    2 minutes ago               │
│ [🔧 Maintenance Mode]          │ │                                │
│ [📦 Backup Now]                │ │ ✅ SSL Certificate renewed     │
│                                │ │    1 hour ago                  │
│                                │ │                                │
│                                │ │ ⚠️ API rate limit reached     │
│                                │ │    (user: api_client_5)        │
│                                │ │    3 hours ago                 │
│                                │ │                                │
│                                │ │ [View All Alerts →]            │
└────────────────────────────────┘ └────────────────────────────────┘
```

**Row 4: Feature Flags Status & Active Experiments**
```
┌────────────────────────────────┐ ┌────────────────────────────────┐
│ FEATURE FLAGS STATUS           │ │ ACTIVE EXPERIMENTS             │
├────────────────────────────────┤ ├────────────────────────────────┤
│                                │ │                                │
│ ● Cart Module          [ON ]  │ │ 🧪 New Checkout Flow           │
│ ● Wishlist             [ON ]  │ │    50% rollout | 2,340 users   │
│ ● Reviews              [OFF]  │ │    Conversion: +12%            │
│ ● Live Chat            [ON ]  │ │                                │
│ ● AI Recommendations   [OFF]  │ │ 🧪 Dark Mode Default           │
│                                │ │    10% rollout | 468 users    │
│ 5/8 features enabled           │ │    Engagement: +5%            │
│ [Manage Features →]            │ │                                │
│                                │ │ [View All Experiments →]       │
└────────────────────────────────┘ └────────────────────────────────┘
```

---

### 2. Monitoring - Real-time Metrics (`/system/monitoring`)

**Header**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Real-time Metrics                                               │
│ Auto-refresh: [5s ▼]  Last updated: 2 seconds ago  [⟳ Refresh] │
└─────────────────────────────────────────────────────────────────┘
```

**Metrics Grid (6 cards)**:
```tsx
interface MetricCard {
  id: string;
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  threshold: { warning: number; critical: number };
  history: number[]; // Last 60 data points for sparkline
}

const metrics: MetricCard[] = [
  { 
    id: 'cpu', 
    label: 'CPU Usage', 
    value: '45', 
    unit: '%',
    status: 'normal',
    threshold: { warning: 70, critical: 90 }
  },
  { 
    id: 'memory', 
    label: 'Memory', 
    value: '2.7', 
    unit: 'GB / 4GB',
    status: 'warning',
    threshold: { warning: 3, critical: 3.5 }
  },
  { 
    id: 'disk', 
    label: 'Disk Usage', 
    value: '156', 
    unit: 'GB / 500GB',
    status: 'normal',
    threshold: { warning: 400, critical: 450 }
  },
  { 
    id: 'requests', 
    label: 'Requests/min', 
    value: '1,247', 
    unit: 'req/min',
    status: 'normal',
    threshold: { warning: 5000, critical: 8000 }
  },
  { 
    id: 'latency', 
    label: 'Avg Latency', 
    value: '45', 
    unit: 'ms',
    status: 'normal',
    threshold: { warning: 200, critical: 500 }
  },
  { 
    id: 'errors', 
    label: 'Error Rate', 
    value: '0.12', 
    unit: '%',
    status: 'normal',
    threshold: { warning: 1, critical: 5 }
  },
];
```

**Live Request Stream**:
```
┌─────────────────────────────────────────────────────────────────┐
│ LIVE REQUEST STREAM                              [Pause] [Clear]│
├─────────────────────────────────────────────────────────────────┤
│ TIME       METHOD  PATH                  STATUS  LATENCY  SIZE  │
│ ─────────────────────────────────────────────────────────────── │
│ 14:32:15   GET     /api/products         200     23ms     4.2KB │
│ 14:32:15   POST    /api/cart/add         201     45ms     0.8KB │
│ 14:32:14   GET     /api/user/profile     200     12ms     1.1KB │
│ 14:32:14   GET     /assets/hero.webp     200     8ms      125KB │
│ 14:32:13   POST    /api/auth/refresh     200     67ms     0.5KB │
│ 14:32:13   GET     /api/products?cat=5   200     34ms     8.9KB │
│ 14:32:12   GET     /api/menu             304     5ms      -     │
│ ...                                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

### 3. Monitoring - Bandwidth & Usage (`/system/monitoring/bandwidth`)

**Overview Cards**:
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ THIS MONTH   │ │ TODAY        │ │ PEAK HOUR    │ │ ESTIMATED    │
│ 125.4 GB     │ │ 4.2 GB       │ │ 2.1 GB       │ │ MONTHLY COST │
│ of 500GB     │ │ ↑12% vs avg  │ │ 14:00-15:00  │ │ $45.20       │
│ ██████░░░░░░ │ │              │ │              │ │ ↑$5 vs last  │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

**Bandwidth Breakdown Table**:
```
┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH BREAKDOWN                    [Export CSV] [Set Alert] │
├─────────────────────────────────────────────────────────────────┤
│ CATEGORY          │ REQUESTS   │ BANDWIDTH  │ AVG SIZE │ TREND │
│ ─────────────────────────────────────────────────────────────── │
│ API Responses     │ 1.2M       │ 45.2 GB    │ 38KB     │ ↑ 8%  │
│ ├─ /api/products  │ 450K       │ 18.5 GB    │ 42KB     │ ↑ 12% │
│ ├─ /api/users     │ 320K       │ 8.2 GB     │ 26KB     │ ↓ 3%  │
│ └─ /api/orders    │ 180K       │ 12.1 GB    │ 68KB     │ ↑ 5%  │
│                   │            │            │          │       │
│ Static Assets     │ 2.8M       │ 32.1 GB    │ 11KB     │ ↓ 2%  │
│ ├─ JavaScript     │ 1.2M       │ 15.4 GB    │ 13KB     │ ↓ 5%  │
│ ├─ CSS            │ 800K       │ 4.2 GB     │ 5KB      │ = 0%  │
│ └─ Fonts          │ 400K       │ 8.5 GB     │ 21KB     │ ↑ 2%  │
│                   │            │            │          │       │
│ Media Files       │ 890K       │ 48.1 GB    │ 54KB     │ ↑ 15% │
│ ├─ Images         │ 750K       │ 35.2 GB    │ 47KB     │ ↑ 18% │
│ └─ Videos         │ 140K       │ 12.9 GB    │ 92KB     │ ↑ 8%  │
└─────────────────────────────────────────────────────────────────┘
```

**Bandwidth Alerts Configuration**:
```
┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH ALERTS                                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Daily Limit Alert                                               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Notify when daily usage exceeds: [10    ] GB                │ │
│ │ Channels: [✓] Email  [✓] Slack  [ ] SMS                     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Monthly Budget Alert                                            │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Warn at: [80 ]% of monthly quota (500GB)                    │ │
│ │ Critical at: [95 ]%                                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Spike Detection                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Alert if traffic spikes [200]% above hourly average         │ │
│ │ [✓] Auto-enable rate limiting when spike detected           │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│                                           [Cancel] [Save Alerts]│
└─────────────────────────────────────────────────────────────────┘
```

---

### 4. Feature Flags (`/system/features`)

**Header với Filter**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Feature Flags                                     [+ New Flag]  │
├─────────────────────────────────────────────────────────────────┤
│ [All] [Enabled] [Disabled] [Experiments]     🔍 Search flags... │
└─────────────────────────────────────────────────────────────────┘
```

**Feature Flag Cards**:
```
┌─────────────────────────────────────────────────────────────────┐
│ ● CART_MODULE                                         [ON ◉───] │
├─────────────────────────────────────────────────────────────────┤
│ Enables shopping cart functionality across the platform         │
│                                                                 │
│ Affected Areas:                                                 │
│ • Product pages (Add to Cart button)                            │
│ • Navigation (Cart icon & counter)                              │
│ • Checkout flow                                                 │
│ • Admin Dashboard > Orders section                              │
│                                                                 │
│ Dependencies: CHECKOUT_MODULE, PAYMENT_GATEWAY                  │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ⚠️ Disabling this will hide cart UI for all users and       │ │
│ │    affect 3 dependent features                               │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Created: Jan 10, 2024    Last toggled: Jan 28, 2024 by admin   │
│                                          [Edit] [View History]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ ○ WISHLIST_MODULE                                   [OFF ───◉] │
├─────────────────────────────────────────────────────────────────┤
│ Allows users to save products to wishlist                       │
│                                                                 │
│ Affected Areas:                                                 │
│ • Product pages (Add to Wishlist button)                        │
│ • User profile (Wishlist tab)                                   │
│ • Admin Dashboard > Wishlist analytics                          │
│                                                                 │
│ Dependencies: None                                              │
│                                                                 │
│ Created: Jan 10, 2024    Last toggled: Never                   │
│                                          [Edit] [View History]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 🧪 NEW_CHECKOUT_FLOW                              [EXPERIMENT]  │
├─────────────────────────────────────────────────────────────────┤
│ A/B test for new streamlined checkout experience                │
│                                                                 │
│ Rollout: █████████░░░░░░░░░░░ 50%                              │
│ Users in experiment: 2,340                                      │
│                                                                 │
│ Metrics (vs Control):                                          │
│ • Conversion Rate: +12.4% ↑                                    │
│ • Cart Abandonment: -8.2% ↓                                    │
│ • Avg Checkout Time: -23s ↓                                    │
│                                                                 │
│ Status: Running since Jan 20, 2024                             │
│                                                                 │
│           [Pause] [Increase Rollout] [End & Apply] [End & Discard]│
└─────────────────────────────────────────────────────────────────┘
```

**Create/Edit Feature Flag Modal**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Create Feature Flag                                        [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Flag Key *                                                      │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ REVIEWS_MODULE                                              │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ Use UPPER_SNAKE_CASE. This cannot be changed later.            │
│                                                                 │
│ Description *                                                   │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Enables product reviews and ratings functionality           │ │
│ │                                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Type                                                            │
│ (●) Boolean Toggle    ( ) Percentage Rollout    ( ) User Segment│
│                                                                 │
│ Default State                                                   │
│ ( ) Enabled    (●) Disabled                                     │
│                                                                 │
│ Affected Areas (for documentation)                              │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ • Product detail pages                                      │ │
│ │ • User profile - My Reviews                                 │ │
│ │ • Admin Dashboard - Reviews management                      │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Dependencies                                                    │
│ [Select dependent features...              ▼]                   │
│                                                                 │
│                                         [Cancel] [Create Flag]  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 5. Integrations - Analytics (`/system/integrations/analytics`)

**Connected Analytics Providers**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Analytics Integrations                        [+ Add Provider]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ [G] Google Analytics 4              ● Connected    [Edit] │   │
│ │     Measurement ID: G-XXXXXXXXXX                          │   │
│ │     Last sync: 2 minutes ago                              │   │
│ │     Events tracked: Page Views, Purchases, Sign Ups      │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ [U] Umami                           ● Connected    [Edit] │   │
│ │     Website ID: a1b2c3d4-xxxx-xxxx                        │   │
│ │     Self-hosted: https://analytics.yoursite.com           │   │
│ │     Privacy-friendly, GDPR compliant                      │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ [P] Plausible                       ○ Not Connected       │   │
│ │     Privacy-focused analytics alternative                 │   │
│ │                                            [Connect →]    │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ [M] Mixpanel                        ○ Not Connected       │   │
│ │     Product analytics & user behavior tracking            │   │
│ │                                            [Connect →]    │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Analytics Configuration Form (Google Analytics)**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Google Analytics 4 Configuration                           [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Measurement ID *                                                │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ G-XXXXXXXXXX                                                │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Events to Track                                                 │
│ [✓] Page Views                                                  │
│ [✓] Purchases (e-commerce)                                      │
│ [✓] Sign Ups                                                    │
│ [✓] Add to Cart                                                 │
│ [ ] Scroll Depth                                                │
│ [ ] Video Engagement                                            │
│ [✓] Search Queries                                              │
│ [ ] Form Submissions                                            │
│                                                                 │
│ Enhanced Measurement                                            │
│ [✓] Enable enhanced measurement (outbound clicks, file downloads)│
│                                                                 │
│ User ID Tracking                                                │
│ [✓] Send User ID for logged-in users                            │
│     ⚠️ Ensure privacy policy mentions cross-device tracking     │
│                                                                 │
│ Debug Mode                                                      │
│ [ ] Enable debug mode (logs events to console)                  │
│                                                                 │
│                                 [Disconnect] [Cancel] [Save]    │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6. SEO & Discovery - Sitemap (`/system/seo/sitemap`)

**Sitemap Configuration**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Sitemap Generator                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Sitemap URL: https://yoursite.com/sitemap.xml                  │
│ Last generated: Jan 28, 2024 at 14:32      [🔄 Regenerate Now] │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Auto-generation Schedule                                    │ │
│ │ (●) Daily at [02:00 ▼]                                      │ │
│ │ ( ) Weekly on [Monday ▼] at [02:00 ▼]                       │ │
│ │ ( ) On content publish (real-time)                          │ │
│ │ ( ) Manual only                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CONTENT TYPES TO INCLUDE                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Content Type      │ Include │ Priority │ Change Freq │ Count   │
│ ─────────────────────────────────────────────────────────────── │
│ 📄 Pages          │  [✓]    │ [1.0 ▼]  │ [Monthly ▼] │ 12      │
│ 📝 Posts          │  [✓]    │ [0.8 ▼]  │ [Weekly ▼]  │ 156     │
│ 🛍️ Products       │  [✓]    │ [0.9 ▼]  │ [Weekly ▼]  │ 342     │
│ 📁 Categories     │  [✓]    │ [0.7 ▼]  │ [Monthly ▼] │ 24      │
│ 🏷️ Tags           │  [ ]    │ [0.5 ▼]  │ [Monthly ▼] │ 89      │
│ 👤 Authors        │  [ ]    │ [0.4 ▼]  │ [Monthly ▼] │ 5       │
│                                                                 │
│ Total URLs in sitemap: 534                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ EXCLUSION RULES                                    [+ Add Rule] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ • Exclude URLs matching: /admin/*                     [Remove]  │
│ • Exclude URLs matching: /api/*                       [Remove]  │
│ • Exclude URLs matching: /preview/*                   [Remove]  │
│ • Exclude posts with status: Draft, Archived          [Remove]  │
│ • Exclude products with status: Out of Stock          [Remove]  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SITEMAP INDEX (for large sites)                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ [✓] Split sitemap by type (recommended for >1000 URLs)          │
│                                                                 │
│ Generated sitemaps:                                             │
│ • /sitemap-pages.xml      (12 URLs)                             │
│ • /sitemap-posts.xml      (156 URLs)                            │
│ • /sitemap-products.xml   (342 URLs)                            │
│ • /sitemap-categories.xml (24 URLs)                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

                                              [Cancel] [Save & Generate]
```

---

### 7. SEO - Robots.txt (`/system/seo/robots`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Robots.txt Editor                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ URL: https://yoursite.com/robots.txt                           │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ # Robots.txt for yoursite.com                               │ │
│ │ # Generated by System Dashboard                             │ │
│ │                                                             │ │
│ │ User-agent: *                                               │ │
│ │ Allow: /                                                    │ │
│ │ Disallow: /admin/                                           │ │
│ │ Disallow: /api/                                             │ │
│ │ Disallow: /preview/                                         │ │
│ │ Disallow: /*.json$                                          │ │
│ │ Disallow: /search?*                                         │ │
│ │                                                             │ │
│ │ # Sitemaps                                                  │ │
│ │ Sitemap: https://yoursite.com/sitemap.xml                   │ │
│ │                                                             │ │
│ │ # Crawl-delay for aggressive bots                           │ │
│ │ User-agent: AhrefsBot                                       │ │
│ │ Crawl-delay: 10                                             │ │
│ │                                                             │ │
│ │ User-agent: SemrushBot                                      │ │
│ │ Crawl-delay: 10                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Quick Actions:                                                  │
│ [Block All Bots] [Allow All] [Block AI Bots] [Reset to Default] │
│                                                                 │
│ Common Bot Rules:                                               │
│ [+ Block Googlebot] [+ Block Bingbot] [+ Block GPTBot]          │
│ [+ Block CCBot] [+ Block ClaudeBot]                             │
│                                                                 │
│                                              [Cancel] [Save]    │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8. Security - API Keys (`/system/security/api-keys`)

```
┌─────────────────────────────────────────────────────────────────┐
│ API Keys Management                              [+ Create Key] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ Mobile App API Key                          ● Active      │   │
│ │ ─────────────────────────────────────────────────────────│   │
│ │ Key: sk_live_••••••••••••••••••••••4f2a      [👁️] [📋]   │   │
│ │                                                          │   │
│ │ Permissions: read:products, read:users, write:orders     │   │
│ │ Rate Limit: 1000 req/min                                 │   │
│ │ Created: Jan 10, 2024 | Last used: 2 minutes ago         │   │
│ │ Expires: Never                                           │   │
│ │                                                          │   │
│ │                              [Edit] [Rotate] [Revoke]    │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ Third-party Integration                     ● Active      │   │
│ │ ─────────────────────────────────────────────────────────│   │
│ │ Key: sk_live_••••••••••••••••••••••8b3c      [👁️] [📋]   │   │
│ │                                                          │   │
│ │ Permissions: read:products, read:categories              │   │
│ │ Rate Limit: 100 req/min                                  │   │
│ │ IP Whitelist: 192.168.1.100, 10.0.0.0/24                 │   │
│ │ Created: Jan 15, 2024 | Last used: 1 hour ago            │   │
│ │ Expires: Mar 15, 2024                                    │   │
│ │                                                          │   │
│ │                              [Edit] [Rotate] [Revoke]    │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ Development Key                             ○ Revoked     │   │
│ │ ─────────────────────────────────────────────────────────│   │
│ │ Key: sk_test_••••••••••••••••••••••1a2b                   │   │
│ │                                                          │   │
│ │ Revoked on Jan 25, 2024 by admin                         │   │
│ │ Reason: Suspected leak                                   │   │
│ │                                                          │   │
│ │                                           [Delete]       │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Create API Key Modal**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Create API Key                                             [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Key Name *                                                      │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Partner Integration - Company X                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Environment                                                     │
│ (●) Production (sk_live_...)    ( ) Development (sk_test_...)   │
│                                                                 │
│ Permissions                                                     │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Products     [✓] Read    [ ] Write    [ ] Delete           │ │
│ │ Categories   [✓] Read    [ ] Write    [ ] Delete           │ │
│ │ Orders       [✓] Read    [✓] Write    [ ] Delete           │ │
│ │ Users        [ ] Read    [ ] Write    [ ] Delete           │ │
│ │ Settings     [ ] Read    [ ] Write    [ ] Delete           │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Rate Limiting                                                   │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [500    ] requests per [minute ▼]                           │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ IP Restrictions (optional)                                      │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 192.168.1.100                                               │ │
│ │ 10.0.0.0/24                                                 │ │
│ │ (one per line, supports CIDR notation)                      │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Expiration                                                      │
│ ( ) Never expires                                               │
│ (●) Expires on [2024-06-30      📅]                             │
│                                                                 │
│                                       [Cancel] [Create Key]     │
└─────────────────────────────────────────────────────────────────┘
```

---

### 9. Security - Rate Limiting (`/system/security/rate-limiting`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Rate Limiting Configuration                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Global Settings                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [✓] Enable rate limiting globally                           │ │
│ │                                                             │ │
│ │ Default limit: [100   ] requests per [minute ▼]             │ │
│ │ Block duration: [15    ] minutes after limit exceeded       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ ENDPOINT-SPECIFIC RULES                            [+ Add Rule] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Endpoint Pattern    │ Limit      │ Window  │ Action   │        │
│ ─────────────────────────────────────────────────────────────── │
│ POST /api/auth/*    │ 5 req      │ 1 min   │ Block    │ [Edit] │
│ POST /api/orders    │ 10 req     │ 1 min   │ Block    │ [Edit] │
│ GET /api/products   │ 200 req    │ 1 min   │ Throttle │ [Edit] │
│ POST /api/upload    │ 20 req     │ 5 min   │ Block    │ [Edit] │
│ * /api/admin/*      │ 50 req     │ 1 min   │ Block    │ [Edit] │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CURRENTLY BLOCKED IPs                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ IP Address      │ Reason           │ Blocked At     │ Unblock  │
│ ─────────────────────────────────────────────────────────────── │
│ 45.33.32.156    │ Rate limit (auth)│ 10 min ago     │ [Unblock]│
│ 192.168.1.55    │ Rate limit (API) │ 25 min ago     │ [Unblock]│
│ 103.21.244.0    │ Manual block     │ 2 days ago     │ [Unblock]│
│                                                                 │
│ No other IPs currently blocked                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 10. Logs - Application Logs (`/system/logs`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Application Logs                                                │
├─────────────────────────────────────────────────────────────────┤
│ Level: [All ▼] [Error] [Warning] [Info] [Debug]                │
│ Source: [All ▼]    Date: [Today ▼]    🔍 [Search logs...]      │
│                                          [↓ Export] [🔄 Refresh]│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ TIME         LEVEL   SOURCE      MESSAGE                        │
├─────────────────────────────────────────────────────────────────┤
│ 14:32:15.234 ERROR   api/orders  Payment gateway timeout        │
│              ├─ Request ID: req_abc123                          │
│              ├─ User ID: 456                                    │
│              ├─ Stack trace: PaymentService.php:125             │
│              └─ [View Full Trace]                               │
│                                                                 │
│ 14:32:10.102 WARN    scheduler   Slow query detected (>2s)      │
│              ├─ Query: SELECT * FROM products WHERE...          │
│              ├─ Duration: 2.34s                                 │
│              └─ [View Query Plan]                               │
│                                                                 │
│ 14:32:05.891 INFO    api/auth    User login successful          │
│              ├─ User: john@example.com                          │
│              ├─ IP: 192.168.1.100                               │
│              └─ Device: Chrome/Windows                          │
│                                                                 │
│ 14:32:01.445 DEBUG   cache       Cache hit: product_list_page_1 │
│              └─ TTL remaining: 245s                             │
│                                                                 │
│ 14:31:58.223 INFO    api/products Product created: SKU-12345    │
│              ├─ Created by: admin                               │
│              └─ [View Product]                                  │
│                                                                 │
│ [Load More...]                                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ LOG STATS (Last 24 hours)                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ████████████████████████████░░░░ ERROR: 23 (2.3%)               │
│ ████████████░░░░░░░░░░░░░░░░░░░░ WARNING: 156 (15.6%)           │
│ ████████████████████████████████ INFO: 678 (67.8%)              │
│ █████░░░░░░░░░░░░░░░░░░░░░░░░░░░ DEBUG: 143 (14.3%)             │
│                                                                 │
│ Total: 1,000 log entries                                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 11. Configuration - Environment Variables (`/system/config/env`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Environment Variables                            [+ Add Variable]│
│                                                                 │
│ ⚠️ Changes require application restart to take effect           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 🔍 [Search variables...]     Group: [All ▼]                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ APPLICATION                                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ APP_NAME                                                        │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ YourSite                                                    │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ APP_ENV                                                         │
│ [production ▼]                                                  │
│ Options: local, staging, production                             │
│                                                                 │
│ APP_DEBUG                                                       │
│ [ ] Enable debug mode                                           │
│ ⚠️ Never enable in production                                   │
│                                                                 │
│ APP_URL                                                         │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ https://yoursite.com                                        │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ DATABASE                                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ DB_CONNECTION                                                   │
│ [mysql ▼]                                                       │
│                                                                 │
│ DB_HOST                                                         │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ••••••••••••                                    [👁️]       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ DB_DATABASE                                                     │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ yoursite_production                                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ DB_USERNAME                                                     │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ••••••••••••                                    [👁️]       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ DB_PASSWORD                                                     │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ••••••••••••••••••••••••••••••                  [👁️]       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ 🔒 Encrypted at rest                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ THIRD-PARTY SERVICES                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ STRIPE_PUBLIC_KEY                                               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ pk_live_••••••••••••••••••••                    [👁️]       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ STRIPE_SECRET_KEY                                               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ sk_live_••••••••••••••••••••••••••••••          [👁️]       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ 🔒 Encrypted at rest                                            │
│                                                                 │
│ MAIL_MAILER                                                     │
│ [smtp ▼]                                                        │
│                                                                 │
│ [View all mail settings...]                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

                                    [Discard Changes] [Save & Restart]
```

---

### 12. Configuration - Cache Management (`/system/config/cache`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Cache Management                                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Cache Driver: Redis                    Status: ● Connected      │
│ Memory Usage: 245 MB / 1 GB            Keys: 12,456             │
│ Hit Rate: 94.2%                        Uptime: 15 days          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ QUICK ACTIONS                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ [🗑️ Clear All Cache]  [🔄 Clear Views]  [🔄 Clear Config]       │
│ [🔄 Clear Routes]     [🔄 Clear Events] [🔄 Clear Compiled]     │
│                                                                 │
│ ⚠️ Clearing cache may temporarily slow down the application     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CACHE BY CATEGORY                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Category        │ Keys   │ Size    │ TTL     │ Action          │
│ ─────────────────────────────────────────────────────────────── │
│ Products        │ 3,456  │ 45 MB   │ 1 hour  │ [Clear] [Config]│
│ Categories      │ 124    │ 2 MB    │ 24 hour │ [Clear] [Config]│
│ Users           │ 892    │ 12 MB   │ 30 min  │ [Clear] [Config]│
│ Sessions        │ 5,234  │ 78 MB   │ 2 hour  │ [Clear] [Config]│
│ API Responses   │ 1,890  │ 56 MB   │ 5 min   │ [Clear] [Config]│
│ Views           │ 456    │ 23 MB   │ Forever │ [Clear] [Config]│
│ Config          │ 89     │ 1 MB    │ Forever │ [Clear]         │
│ Routes          │ 215    │ 3 MB    │ Forever │ [Clear]         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CACHE CONFIGURATION                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Default TTL                                                     │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [3600    ] seconds (1 hour)                                 │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Cache Prefix                                                    │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ yoursite_cache_                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Auto-warm Cache                                                 │
│ [✓] Products (on publish/update)                                │
│ [✓] Categories (on change)                                      │
│ [ ] Menu (on change)                                            │
│ [✓] Config (on change)                                          │
│                                                                 │
│                                              [Cancel] [Save]    │
└─────────────────────────────────────────────────────────────────┘
```

---

### 13. Deployments (`/system/deployments`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Deployments                                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ CURRENT VERSION                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ v2.4.1                                       ● Running      │ │
│ │ ─────────────────────────────────────────────────────────── │ │
│ │ Deployed: Jan 28, 2024 at 14:32 by admin                   │ │
│ │ Commit: a1b2c3d4 - "feat: add new checkout flow"           │ │
│ │ Branch: main                                               │ │
│ │                                                            │ │
│ │ Build time: 2m 34s    Deploy time: 45s                     │ │
│ │                                                            │ │
│ │           [View Logs] [View Changes] [Rollback to v2.4.0]  │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ RELEASE HISTORY                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Version  │ Status    │ Deployed         │ By    │ Actions      │
│ ─────────────────────────────────────────────────────────────── │
│ v2.4.1   │ ● Current │ Jan 28, 14:32    │ admin │ [Logs]       │
│ v2.4.0   │ ○ Previous│ Jan 25, 10:15    │ admin │ [Rollback]   │
│ v2.3.5   │ ○ Archived│ Jan 20, 16:45    │ admin │ [Rollback]   │
│ v2.3.4   │ ✗ Failed  │ Jan 18, 09:30    │ dev   │ [View Error] │
│ v2.3.3   │ ○ Archived│ Jan 15, 14:20    │ admin │ [Rollback]   │
│                                                                 │
│ [Load More...]                                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ HEALTH CHECKS                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Check           │ Status    │ Response  │ Last Check           │
│ ─────────────────────────────────────────────────────────────── │
│ Homepage        │ ● Healthy │ 234ms     │ 30 seconds ago       │
│ API             │ ● Healthy │ 45ms      │ 30 seconds ago       │
│ Database        │ ● Healthy │ 12ms      │ 30 seconds ago       │
│ Redis           │ ● Healthy │ 3ms       │ 30 seconds ago       │
│ Storage (S3)    │ ● Healthy │ 89ms      │ 30 seconds ago       │
│ Mail            │ ⚠️ Slow    │ 1,234ms   │ 30 seconds ago       │
│                                                                 │
│ [Run All Checks Now]                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## TypeScript Interfaces

```typescript
// types/system.ts

// Feature Flags
interface FeatureFlag {
  id: string;
  key: string; // UPPER_SNAKE_CASE
  name: string;
  description: string;
  type: 'boolean' | 'percentage' | 'segment';
  enabled: boolean;
  rolloutPercentage?: number;
  affectedAreas: string[];
  dependencies: string[];
  createdAt: string;
  updatedAt: string;
  lastToggledBy: string;
}

// API Key
interface ApiKey {
  id: string;
  name: string;
  key: string; // Masked in UI
  keyPrefix: string; // sk_live_ or sk_test_
  environment: 'production' | 'development';
  permissions: Permission[];
  rateLimit: { requests: number; window: 'minute' | 'hour' | 'day' };
  ipWhitelist: string[];
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
  status: 'active' | 'revoked';
}

interface Permission {
  resource: string;
  actions: ('read' | 'write' | 'delete')[];
}

// Monitoring
interface SystemMetric {
  id: string;
  label: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  threshold: { warning: number; critical: number };
  history: { timestamp: string; value: number }[];
}

interface BandwidthUsage {
  period: 'day' | 'week' | 'month' | 'year';
  total: number; // bytes
  breakdown: {
    category: string;
    requests: number;
    bandwidth: number;
    avgSize: number;
    trend: number; // percentage change
  }[];
  quota: number;
  estimatedCost: number;
}

// Logs
interface LogEntry {
  id: string;
  timestamp: string;
  level: 'debug' | 'info' | 'warning' | 'error';
  source: string;
  message: string;
  context: Record<string, any>;
  stackTrace?: string;
  requestId?: string;
  userId?: string;
}

// Sitemap
interface SitemapConfig {
  autoGenerate: boolean;
  schedule: 'daily' | 'weekly' | 'on_publish' | 'manual';
  scheduleTime?: string;
  scheduleDay?: string;
  contentTypes: {
    type: string;
    include: boolean;
    priority: number; // 0.0 - 1.0
    changeFreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    count: number;
  }[];
  exclusionRules: string[];
  splitByType: boolean;
}

// Environment Variable
interface EnvVariable {
  key: string;
  value: string;
  group: 'application' | 'database' | 'mail' | 'services' | 'cache' | 'custom';
  type: 'string' | 'number' | 'boolean' | 'select';
  options?: string[]; // For select type
  encrypted: boolean;
  description?: string;
  required: boolean;
}

// Deployment
interface Deployment {
  id: string;
  version: string;
  status: 'current' | 'previous' | 'archived' | 'failed';
  commit: { hash: string; message: string; author: string };
  branch: string;
  deployedAt: string;
  deployedBy: string;
  buildTime: number; // seconds
  deployTime: number; // seconds
  changelog?: string[];
}

interface HealthCheck {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number; // ms
  lastChecked: string;
  details?: string;
}

// Analytics Integration
interface AnalyticsProvider {
  id: string;
  name: string;
  type: 'google_analytics' | 'umami' | 'plausible' | 'mixpanel';
  connected: boolean;
  config: Record<string, any>;
  events: string[];
  lastSync?: string;
}

// Rate Limiting
interface RateLimitRule {
  id: string;
  pattern: string; // URL pattern
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | '*';
  limit: number;
  window: 'second' | 'minute' | 'hour' | 'day';
  action: 'block' | 'throttle';
}

interface BlockedIP {
  ip: string;
  reason: string;
  blockedAt: string;
  expiresAt: string | null;
  manual: boolean;
}
```

---

## Chi tiết CRUD Pages cho từng Resource

### Pattern chung cho List Page

```
┌─────────────────────────────────────────────────────────────────┐
│ [Resource Name]                                  [+ Create New] │
├─────────────────────────────────────────────────────────────────┤
│ 🔍 [Search...]        [Filter: Status ▼] [Filter: Type ▼]       │
├─────────────────────────────────────────────────────────────────┤
│ [✓] │ Column 1      │ Column 2    │ Status  │ Created   │ Actions│
│ ─────────────────────────────────────────────────────────────── │
│ [ ] │ Item 1        │ Value       │ ● Active│ Jan 28    │ [⋮]   │
│ [ ] │ Item 2        │ Value       │ ○ Draft │ Jan 27    │ [⋮]   │
│ [ ] │ Item 3        │ Value       │ ● Active│ Jan 26    │ [⋮]   │
├─────────────────────────────────────────────────────────────────┤
│ Showing 1-10 of 45                        [◀ Prev] [1] [2] [▶]  │
└─────────────────────────────────────────────────────────────────┘

Bulk Actions Bar (khi có items selected):
┌─────────────────────────────────────────────────────────────────┐
│ 3 items selected          [Enable All] [Disable All] [🗑 Delete]│
└─────────────────────────────────────────────────────────────────┘
```

### Pattern chung cho Create/Edit Page

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back to List    Create [Resource] / Edit [Resource Name]      │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────┐ ┌─────────────────────────┐ │
│ │ MAIN FORM (2/3 width)           │ │ SIDEBAR (1/3 width)     │ │
│ │                                 │ │                         │ │
│ │ Field Label *                   │ │ Status                  │ │
│ │ ┌─────────────────────────────┐ │ │ [● Active ▼]            │ │
│ │ │ Input value                 │ │ │                         │ │
│ │ └─────────────────────────────┘ │ │ Created                 │ │
│ │ Helper text                     │ │ Jan 28, 2024            │ │
│ │                                 │ │                         │ │
│ │ Field Label 2                   │ │ Last Modified           │ │
│ │ ┌─────────────────────────────┐ │ │ Jan 28, 2024 by admin   │ │
│ │ │ Textarea                    │ │ │                         │ │
│ │ │                             │ │ │ ─────────────────────── │ │
│ │ │                             │ │ │ Danger Zone             │ │
│ │ └─────────────────────────────┘ │ │ [🗑 Delete Resource]    │ │
│ │                                 │ │                         │ │
│ └─────────────────────────────────┘ └─────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ STICKY FOOTER                          [Cancel] [Save as Draft] [Save] │
└─────────────────────────────────────────────────────────────────┘
```

---

### 1. Feature Flags CRUD

#### List Page (`/system/features`)
```
┌─────────────────────────────────────────────────────────────────┐
│ Feature Flags                                    [+ Create Flag]│
├─────────────────────────────────────────────────────────────────┤
│ 🔍 [Search flags...]    [Type: All ▼] [Status: All ▼]           │
├─────────────────────────────────────────────────────────────────┤
│ [✓]│ Flag Key         │ Name           │ Type    │ Status │ Actions│
│ ───────────────────────────────────────────────────────────────  │
│ [ ]│ CART_MODULE      │ Cart Module    │ Boolean │ [ON ◉]│ [Edit]  │
│ [ ]│ WISHLIST_MODULE  │ Wishlist       │ Boolean │ [OFF◉]│ [Edit]  │
│ [ ]│ NEW_CHECKOUT     │ New Checkout   │ 50%     │ [ON ◉]│ [Edit]  │
│ [ ]│ REVIEWS_MODULE   │ Reviews        │ Boolean │ [OFF◉]│ [Edit]  │
│ [ ]│ LIVE_CHAT        │ Live Chat      │ Segment │ [ON ◉]│ [Edit]  │
├─────────────────────────────────────────────────────────────────┤
│ 5 flags total | 3 enabled | 2 disabled              [1] [2] [▶] │
└─────────────────────────────────────────────────────────────────┘
```

#### Create Page (`/system/features/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Feature Flags              Create Feature Flag                │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Flag Key *                         │ │ Initial State        │ │
│ │ ┌────────────────────────────────┐ │ │ ( ) Enabled          │ │
│ │ │ REVIEWS_MODULE                 │ │ │ (●) Disabled         │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │ UPPER_SNAKE_CASE. Cannot change.   │ │ Type                 │ │
│ │                                    │ │ [Boolean Toggle ▼]   │ │
│ │ Display Name *                     │ │ • Boolean Toggle     │ │
│ │ ┌────────────────────────────────┐ │ │ • Percentage Rollout │ │
│ │ │ Reviews Module                 │ │ │ • User Segment       │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │ ───────────────────  │ │
│ │ Description *                      │ │ Dependencies         │ │
│ │ ┌────────────────────────────────┐ │ │ [Select flags... ▼]  │ │
│ │ │ Enables product reviews and    │ │ │ • CART_MODULE        │ │
│ │ │ ratings functionality          │ │ │ • USER_AUTH          │ │
│ │ │                                │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │                      │ │
│ │ Affected Areas                     │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ • Product detail pages         │ │ │                      │ │
│ │ │ • User profile - My Reviews    │ │ │                      │ │
│ │ │ • Admin Dashboard - Reviews    │ │ │                      │ │
│ │ │ [+ Add area]                   │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                         [Cancel] [Create Flag]  │
└─────────────────────────────────────────────────────────────────┘
```

#### Edit Page (`/system/features/:id/edit`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Feature Flags              Edit: CART_MODULE                  │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Flag Key                           │ │ Status               │ │
│ │ ┌────────────────────────────────┐ │ │ [ON ═══════◉───]     │ │
│ │ │ CART_MODULE              🔒   │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │ Type: Boolean        │ │
│ │ Cannot be changed after creation   │ │                      │ │
│ │                                    │ │ Created              │ │
│ │ Display Name *                     │ │ Jan 10, 2024         │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ Cart Module                    │ │ │ Last Modified        │ │
│ │ └────────────────────────────────┘ │ │ Jan 28, 14:32        │ │
│ │                                    │ │ by admin             │ │
│ │ Description                        │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │ Last Toggled         │ │
│ │ │ Enables shopping cart          │ │ │ Jan 28, 14:32        │ │
│ │ │ functionality across the       │ │ │ by admin             │ │
│ │ │ platform                       │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │ ───────────────────  │ │
│ │                                    │ │                      │ │
│ │ Affected Areas                     │ │ Dependencies         │ │
│ │ ┌────────────────────────────────┐ │ │ ┌──────────────────┐ │ │
│ │ │ • Product pages (Add to Cart)  │ │ │ │ CHECKOUT_MODULE  │ │ │
│ │ │ • Navigation (Cart icon)       │ │ │ │ PAYMENT_GATEWAY  │ │ │
│ │ │ • Checkout flow                │ │ │ └──────────────────┘ │ │
│ │ │ • Admin > Orders section       │ │ │                      │ │
│ │ │ [+ Add area]                   │ │ │ ───────────────────  │ │
│ │ └────────────────────────────────┘ │ │ ⚠️ Danger Zone       │ │
│ │                                    │ │ [🗑 Delete Flag]     │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ ⚠️ Warning                     │ │ │                      │ │
│ │ │ Disabling this flag will:      │ │ │                      │ │
│ │ │ • Hide cart UI for all users   │ │ │                      │ │
│ │ │ • Affect 2 dependent features  │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                [Cancel] [Save Changes]          │
└─────────────────────────────────────────────────────────────────┘
```

---

### 2. API Keys CRUD

#### List Page (`/system/security/api-keys`)
```
┌─────────────────────────────────────────────────────────────────┐
│ API Keys                                         [+ Create Key] │
├─────────────────────────────────────────────────────────────────┤
│ 🔍 [Search...]     [Env: All ▼] [Status: All ▼]                 │
├─────────────────────────────────────────────────────────────────┤
│ Name              │ Key Prefix   │ Permissions│ Status │ Actions│
│ ─────────────────────────────────────────────────────────────── │
│ Mobile App        │ sk_live_**** │ 3 scopes   │ Active │ [⋮]   │
│ Partner API       │ sk_live_**** │ 2 scopes   │ Active │ [⋮]   │
│ Development       │ sk_test_**** │ Full       │ Revoked│ [⋮]   │
├─────────────────────────────────────────────────────────────────┤
│ 3 keys total | 2 active | 1 revoked                             │
└─────────────────────────────────────────────────────────────────┘

Actions Menu [⋮]:
┌──────────────────┐
│ 👁 View Key      │
│ ✏️ Edit          │
│ 🔄 Rotate Key    │
│ ───────────────  │
│ ⛔ Revoke        │
└──────────────────┘
```

#### Create Page (`/system/security/api-keys/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← API Keys                   Create API Key                     │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Key Name *                         │ │ Environment          │ │
│ │ ┌────────────────────────────────┐ │ │ (●) Production       │ │
│ │ │ Partner Integration - CompanyX │ │ │     sk_live_...      │ │
│ │ └────────────────────────────────┘ │ │ ( ) Development      │ │
│ │                                    │ │     sk_test_...      │ │
│ │ ─────────────────────────────────  │ │                      │ │
│ │ Permissions                        │ │ Expiration           │ │
│ │ ┌────────────────────────────────┐ │ │ ( ) Never expires    │ │
│ │ │ Resource    │ Read │Write│Del │ │ │ (●) Expires on       │ │
│ │ │ ────────────────────────────── │ │ │ [2024-06-30    📅]   │ │
│ │ │ Products    │ [✓]  │ [ ] │[ ] │ │ │                      │ │
│ │ │ Categories  │ [✓]  │ [ ] │[ ] │ │ │ ───────────────────  │ │
│ │ │ Orders      │ [✓]  │ [✓] │[ ] │ │ │                      │ │
│ │ │ Users       │ [ ]  │ [ ] │[ ] │ │ │ Rate Limiting        │ │
│ │ │ Settings    │ [ ]  │ [ ] │[ ] │ │ │ [500    ] requests   │ │
│ │ └────────────────────────────────┘ │ │ per [minute ▼]       │ │
│ │                                    │ │                      │ │
│ │ IP Restrictions (optional)         │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ 192.168.1.100                  │ │ │                      │ │
│ │ │ 10.0.0.0/24                    │ │ │                      │ │
│ │ │ (one per line, CIDR supported) │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                         [Cancel] [Create Key]   │
└─────────────────────────────────────────────────────────────────┘

After Create - Show Key Modal:
┌─────────────────────────────────────────────────────────────────┐
│ ✅ API Key Created Successfully                            [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ⚠️ Copy this key now. You won't be able to see it again!       │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ sk_live_EXAMPLE_KEY_REPLACE_WITH_REAL_KEY_HERE         [📋]│ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Store this key securely. It provides access to your API.        │
│                                                                 │
│                                              [Done, I copied it]│
└─────────────────────────────────────────────────────────────────┘
```

#### Edit Page (`/system/security/api-keys/:id/edit`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← API Keys                   Edit: Mobile App API Key           │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Key Name                           │ │ Status               │ │
│ │ ┌────────────────────────────────┐ │ │ ● Active             │ │
│ │ │ Mobile App API Key             │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │ Environment          │ │
│ │                                    │ │ Production           │ │
│ │ Key (masked)                       │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │ Created              │ │
│ │ │ sk_live_••••••••••••4f2a  [👁] │ │ │ Jan 10, 2024         │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │ Last Used            │ │
│ │ [🔄 Rotate Key]                    │ │ 2 minutes ago        │ │
│ │ Generate new key, old one invalid  │ │                      │ │
│ │                                    │ │ Expires              │ │
│ │ ─────────────────────────────────  │ │ Never                │ │
│ │ Permissions                        │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │ ───────────────────  │ │
│ │ │ Resource    │ Read │Write│Del │ │ │ Usage Stats          │ │
│ │ │ ────────────────────────────── │ │ │ Today: 1,234 req     │ │
│ │ │ Products    │ [✓]  │ [ ] │[ ] │ │ │ This week: 8,456 req │ │
│ │ │ Users       │ [✓]  │ [ ] │[ ] │ │ │                      │ │
│ │ │ Orders      │ [✓]  │ [✓] │[ ] │ │ │ ───────────────────  │ │
│ │ └────────────────────────────────┘ │ │ ⚠️ Danger Zone       │ │
│ │                                    │ │ [⛔ Revoke Key]      │ │
│ │ Rate Limit: [1000  ] req/[min ▼]   │ │                      │ │
│ │                                    │ │                      │ │
│ │ IP Restrictions                    │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ (empty = allow all)            │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                [Cancel] [Save Changes]          │
└─────────────────────────────────────────────────────────────────┘
```

---

### 3. Webhooks CRUD

#### List Page (`/system/webhooks`)
```
┌─────────────────────────────────────────────────────────────────┐
│ Webhooks                                      [+ Create Webhook]│
├─────────────────────────────────────────────────────────────────┤
│ 🔍 [Search...]         [Status: All ▼] [Event: All ▼]           │
├─────────────────────────────────────────────────────────────────┤
│ Name              │ URL                    │ Events │ Status    │
│ ─────────────────────────────────────────────────────────────── │
│ Order Notifier    │ https://api.partner... │ 3      │ ● Active  │
│ Inventory Sync    │ https://erp.company... │ 2      │ ● Active  │
│ Analytics         │ https://analytics...   │ 5      │ ○ Paused  │
├─────────────────────────────────────────────────────────────────┤
│ 3 webhooks | 2 active | 1 paused                                │
└─────────────────────────────────────────────────────────────────┘
```

#### Create Page (`/system/webhooks/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Webhooks                   Create Webhook                     │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Webhook Name *                     │ │ Status               │ │
│ │ ┌────────────────────────────────┐ │ │ (●) Active           │ │
│ │ │ Order Notifications            │ │ │ ( ) Paused           │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │ ───────────────────  │ │
│ │ Endpoint URL *                     │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │ Secret Key           │ │
│ │ │ https://api.partner.com/webhk │ │ │ (auto-generated)     │ │
│ │ └────────────────────────────────┘ │ │ ┌──────────────────┐ │ │
│ │ Must be HTTPS                      │ │ │ whsec_xxxxx [📋] │ │ │
│ │                                    │ │ └──────────────────┘ │ │
│ │ ─────────────────────────────────  │ │ Use to verify        │ │
│ │ Events to Subscribe *              │ │ webhook signatures   │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ Orders                         │ │ │                      │ │
│ │ │ [✓] order.created              │ │ │                      │ │
│ │ │ [✓] order.updated              │ │ │                      │ │
│ │ │ [✓] order.completed            │ │ │                      │ │
│ │ │ [ ] order.cancelled            │ │ │                      │ │
│ │ │                                │ │ │                      │ │
│ │ │ Products                       │ │ │                      │ │
│ │ │ [ ] product.created            │ │ │                      │ │
│ │ │ [ ] product.updated            │ │ │                      │ │
│ │ │ [ ] product.deleted            │ │ │                      │ │
│ │ │                                │ │ │                      │ │
│ │ │ Users                          │ │ │                      │ │
│ │ │ [ ] user.registered            │ │ │                      │ │
│ │ │ [ ] user.updated               │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │                      │ │
│ │ Custom Headers (optional)          │ │                      │ │
│ │ ┌────────────────────────────────┐ │ │                      │ │
│ │ │ X-Custom-Header: value         │ │ │                      │ │
│ │ │ Authorization: Bearer xxx      │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                              [Cancel] [Test Webhook] [Create]   │
└─────────────────────────────────────────────────────────────────┘
```

#### Edit Page (`/system/webhooks/:id/edit`)
- Giống Create nhưng thêm:
  - Recent Deliveries log (last 10 attempts)
  - Success/Failure rate stats
  - [Resend] button for failed deliveries
  - Danger Zone với [Delete Webhook]

---

### 4. Scheduled Tasks CRUD

#### List Page (`/system/config/tasks`)
```
┌─────────────────────────────────────────────────────────────────┐
│ Scheduled Tasks                                   [+ Create Task]│
├─────────────────────────────────────────────────────────────────┤
│ Name              │ Schedule      │ Last Run    │ Next Run│ Status│
│ ─────────────────────────────────────────────────────────────── │
│ Sitemap Generator │ Daily 02:00   │ 6 hours ago │ 18h     │ ●     │
│ Cache Cleanup     │ Hourly        │ 45 min ago  │ 15min   │ ●     │
│ Report Generator  │ Weekly Mon 08 │ 5 days ago  │ 2d      │ ●     │
│ Backup Database   │ Daily 03:00   │ 5 hours ago │ 19h     │ ○     │
├─────────────────────────────────────────────────────────────────┤
│ [▶ Run All Now]                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### Create Page (`/system/config/tasks/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Scheduled Tasks            Create Task                        │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Task Name *                        │ │ Status               │ │
│ │ ┌────────────────────────────────┐ │ │ (●) Enabled          │ │
│ │ │ Daily Report Generator         │ │ │ ( ) Disabled         │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │                                    │ │ ───────────────────  │ │
│ │ Task Type *                        │ │                      │ │
│ │ [Select task... ▼]                 │ │ Timeout              │ │
│ │ • Generate Sitemap                 │ │ [300    ] seconds    │ │
│ │ • Clear Expired Cache              │ │                      │ │
│ │ • Generate Reports                 │ │ Retry on Failure     │ │
│ │ • Backup Database                  │ │ [✓] Retry up to      │ │
│ │ • Send Scheduled Emails            │ │ [3] times            │ │
│ │ • Custom Command                   │ │                      │ │
│ │                                    │ │ Notifications        │ │
│ │ Schedule *                         │ │ [✓] On failure       │ │
│ │ (●) Preset                         │ │ [ ] On success       │ │
│ │     [Daily at... ▼]                │ │ [ ] On completion    │ │
│ │     Time: [02:00 ▼]                │ │                      │ │
│ │                                    │ │                      │ │
│ │ ( ) Custom Cron                    │ │                      │ │
│ │     ┌────────────────────────────┐ │ │                      │ │
│ │     │ 0 2 * * *                  │ │ │                      │ │
│ │     └────────────────────────────┘ │ │                      │ │
│ │     = At 02:00 every day           │ │                      │ │
│ │                                    │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                         [Cancel] [Create Task]  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 5. Environment Variables CRUD

#### List Page (`/system/config/env`)
```
┌─────────────────────────────────────────────────────────────────┐
│ Environment Variables                        [+ Add Variable]   │
│ ⚠️ Changes require restart                   [🔄 Restart App]   │
├─────────────────────────────────────────────────────────────────┤
│ 🔍 [Search...]              [Group: All ▼]                      │
├─────────────────────────────────────────────────────────────────┤
│ Key                │ Value              │ Group    │ Encrypted  │
│ ─────────────────────────────────────────────────────────────── │
│ APP_NAME           │ YourSite           │ App      │ No         │
│ APP_ENV            │ production         │ App      │ No         │
│ APP_DEBUG          │ false              │ App      │ No         │
│ DB_HOST            │ ••••••••••         │ Database │ Yes 🔒     │
│ DB_PASSWORD        │ ••••••••••         │ Database │ Yes 🔒     │
│ STRIPE_SECRET      │ ••••••••••         │ Services │ Yes 🔒     │
├─────────────────────────────────────────────────────────────────┤
│ 24 variables | 8 encrypted                                      │
└─────────────────────────────────────────────────────────────────┘
```

#### Create Page (`/system/config/env/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Environment Variables      Add Variable                       │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Variable Key *                     │ │ Group                │ │
│ │ ┌────────────────────────────────┐ │ │ [Application ▼]      │ │
│ │ │ CUSTOM_API_KEY                 │ │ │ • Application        │ │
│ │ └────────────────────────────────┘ │ │ • Database           │ │
│ │ UPPER_SNAKE_CASE                   │ │ • Mail               │ │
│ │                                    │ │ • Services           │ │
│ │ Value *                            │ │ • Cache              │ │
│ │ ┌────────────────────────────────┐ │ │ • Custom             │ │
│ │ │ your-api-key-value-here        │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │ ───────────────────  │ │
│ │                                    │ │                      │ │
│ │ [✓] Encrypt this value             │ │ Value Type           │ │
│ │     Store encrypted, show masked   │ │ (●) String           │ │
│ │                                    │ │ ( ) Number           │ │
│ │ Description (optional)             │ │ ( ) Boolean          │ │
│ │ ┌────────────────────────────────┐ │ │ ( ) Select           │ │
│ │ │ API key for external service   │ │ │                      │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                    [Cancel] [Add Variable]      │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6. Rate Limit Rules CRUD

#### List Page (`/system/security/rate-limits`)
```
┌─────────────────────────────────────────────────────────────────┐
│ Rate Limiting Rules                              [+ Create Rule]│
├─────────────────────────────────────────────────────────────────┤
│ [✓] Enable rate limiting globally                               │
│     Default: 100 requests per minute                            │
├─────────────────────────────────────────────────────────────────┤
│ Endpoint Pattern    │ Method │ Limit     │ Action   │ Status    │
│ ─────────────────────────────────────────────────────────────── │
│ POST /api/auth/*    │ POST   │ 5/min     │ Block    │ ● Active  │
│ POST /api/orders    │ POST   │ 10/min    │ Block    │ ● Active  │
│ GET /api/products   │ GET    │ 200/min   │ Throttle │ ● Active  │
│ * /api/admin/*      │ *      │ 50/min    │ Block    │ ○ Disabled│
├─────────────────────────────────────────────────────────────────┤
│ 4 custom rules                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Create Page (`/system/security/rate-limits/create`)
```
┌─────────────────────────────────────────────────────────────────┐
│ ← Rate Limiting              Create Rule                        │
├─────────────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────┐ ┌──────────────────────┐ │
│ │ Endpoint Pattern *                 │ │ Status               │ │
│ │ ┌────────────────────────────────┐ │ │ (●) Active           │ │
│ │ │ /api/auth/*                    │ │ │ ( ) Disabled         │ │
│ │ └────────────────────────────────┘ │ │                      │ │
│ │ Supports wildcards: * and **       │ │ ───────────────────  │ │
│ │ Examples:                          │ │                      │ │
│ │ • /api/auth/* (one level)          │ │ Priority             │ │
│ │ • /api/** (all nested)             │ │ [10    ]             │ │
│ │ • /api/users/:id                   │ │ Higher = checked     │ │
│ │                                    │ │ first                │ │
│ │ HTTP Method                        │ │                      │ │
│ │ [POST ▼]                           │ │                      │ │
│ │ • GET                              │ │                      │ │
│ │ • POST                             │ │                      │ │
│ │ • PUT                              │ │                      │ │
│ │ • DELETE                           │ │                      │ │
│ │ • * (All methods)                  │ │                      │ │
│ │                                    │ │                      │ │
│ │ ─────────────────────────────────  │ │                      │ │
│ │ Rate Limit                         │ │                      │ │
│ │ [5      ] requests per [minute ▼]  │ │                      │ │
│ │                                    │ │                      │ │
│ │ Action when limit exceeded         │ │                      │ │
│ │ (●) Block (429 Too Many Requests)  │ │                      │ │
│ │ ( ) Throttle (delay response)      │ │                      │ │
│ │                                    │ │                      │ │
│ │ Block Duration                     │ │                      │ │
│ │ [15     ] minutes                  │ │                      │ │
│ └────────────────────────────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                         [Cancel] [Create Rule]  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Mock Data Example

```typescript
// mockData/system.ts

export const mockFeatureFlags: FeatureFlag[] = [
  {
    id: 'ff_1',
    key: 'CART_MODULE',
    name: 'Cart Module',
    description: 'Enables shopping cart functionality across the platform',
    type: 'boolean',
    enabled: true,
    affectedAreas: [
      'Product pages (Add to Cart button)',
      'Navigation (Cart icon & counter)',
      'Checkout flow',
      'Admin Dashboard > Orders section'
    ],
    dependencies: ['CHECKOUT_MODULE', 'PAYMENT_GATEWAY'],
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-28T14:32:00Z',
    lastToggledBy: 'admin'
  },
  {
    id: 'ff_2',
    key: 'WISHLIST_MODULE',
    name: 'Wishlist Module',
    description: 'Allows users to save products to wishlist',
    type: 'boolean',
    enabled: false,
    affectedAreas: [
      'Product pages (Add to Wishlist button)',
      'User profile (Wishlist tab)',
      'Admin Dashboard > Wishlist analytics'
    ],
    dependencies: [],
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z',
    lastToggledBy: 'system'
  },
  {
    id: 'ff_3',
    key: 'NEW_CHECKOUT_FLOW',
    name: 'New Checkout Flow',
    description: 'A/B test for new streamlined checkout experience',
    type: 'percentage',
    enabled: true,
    rolloutPercentage: 50,
    affectedAreas: ['Checkout pages'],
    dependencies: ['CART_MODULE'],
    createdAt: '2024-01-20T09:00:00Z',
    updatedAt: '2024-01-28T10:00:00Z',
    lastToggledBy: 'admin'
  }
];

export const mockSystemMetrics: SystemMetric[] = [
  {
    id: 'cpu',
    label: 'CPU Usage',
    value: 45,
    unit: '%',
    status: 'normal',
    threshold: { warning: 70, critical: 90 },
    history: [/* ... 60 data points ... */]
  },
  // ... more metrics
];

export const mockApiKeys: ApiKey[] = [
  {
    id: 'key_1',
    name: 'Mobile App API Key',
    key: 'sk_live_EXAMPLE_KEY_HERE',
    keyPrefix: 'sk_live_',
    environment: 'production',
    permissions: [
      { resource: 'products', actions: ['read'] },
      { resource: 'users', actions: ['read'] },
      { resource: 'orders', actions: ['read', 'write'] }
    ],
    rateLimit: { requests: 1000, window: 'minute' },
    ipWhitelist: [],
    expiresAt: null,
    lastUsedAt: '2024-01-28T14:30:00Z',
    createdAt: '2024-01-10T10:00:00Z',
    status: 'active'
  }
];
```

---

## UI Components Cần Xây Dựng

1. **SystemLayout** - Layout riêng với dark theme
2. **SystemSidebar** - Sidebar với menu structure khác Admin
3. **SystemHeader** - Header với environment badge, system alerts
4. **StatusBar** - Footer bar hiển thị system health
5. **MetricCard** - Card hiển thị metrics với sparkline
6. **FeatureFlagCard** - Card với toggle, dependencies warning
7. **LogViewer** - Component hiển thị logs với filtering
8. **CodeEditor** - Editor cho robots.txt, env variables
9. **BandwidthChart** - Area chart với breakdown
10. **RequestStream** - Real-time request table
11. **ApiKeyManager** - CRUD với masked keys
12. **RateLimitConfig** - Rule builder
13. **SitemapBuilder** - Visual sitemap configuration
14. **HealthCheckStatus** - Status indicators với response times
15. **DeploymentTimeline** - Version history với rollback

---

## Security Considerations

1. **Access Control**: Chỉ users với role `developer` hoặc `super_admin` mới truy cập được
2. **Audit Trail**: Log mọi thay đổi configuration
3. **Sensitive Data**: Mask API keys, passwords; encrypt at rest
4. **Two-Factor**: Yêu cầu 2FA cho critical actions (deploy, env change)
5. **IP Restriction**: Optionally restrict System Dashboard to office IPs
6. **Session Timeout**: Shorter session for System vs Admin

---

## Performance Tips

1. **Lazy Load**: Load heavy components (charts, logs) on demand
2. **Pagination**: Paginate logs, API keys, deployments
3. **Caching**: Cache metrics với short TTL (5-30 seconds)
4. **WebSocket**: Real-time metrics via WebSocket, not polling
5. **Virtual Scroll**: For long log lists
6. **Debounce**: Search inputs, config changes

---

## 7. Usage & Storage Management (`/system/monitoring/usage`)

Trang tổng hợp thống kê về database, storage, và bandwidth usage.

### Overview Page
```
┌─────────────────────────────────────────────────────────────────┐
│ Usage & Storage                                  [Export Report]│
├─────────────────────────────────────────────────────────────────┤
│ Period: [Last 30 days ▼]    Compare to: [Previous period ▼]    │
└─────────────────────────────────────────────────────────────────┘

┌────────────────────────────────┐ ┌──────────────────────────────┐
│ DATABASE STORAGE               │ │ FILE STORAGE                 │
├────────────────────────────────┤ ├──────────────────────────────┤
│                                │ │                              │
│ Total Size                     │ │ Total Files                  │
│ 2.4 GB / 10 GB                 │ │ 15,234 files                 │
│ ████████░░░░░░░░ 24%           │ │                              │
│                                │ │ Total Size                   │
│ Connections                    │ │ 8.7 GB / 50 GB               │
│ 45 / 100 max                   │ │ ████░░░░░░░░░░░░ 17%         │
│ ████████░░░░░░░░ 45%           │ │                              │
│                                │ │ Breakdown by Type            │
│ Tables: 45                     │ │ • Images: 6.2 GB (71%)       │
│ Largest: products (856 MB)     │ │ • Videos: 1.8 GB (21%)       │
│                                │ │ • Documents: 0.7 GB (8%)     │
│ [View Details →]               │ │ [View Details →]             │
└────────────────────────────────┘ └──────────────────────────────┘

┌────────────────────────────────┐ ┌──────────────────────────────┐
│ DATABASE BANDWIDTH             │ │ FILE BANDWIDTH               │
├────────────────────────────────┤ ├──────────────────────────────┤
│                                │ │                              │
│ This Month                     │ │ This Month                   │
│ 45.2 GB / 500 GB               │ │ 125.4 GB / 1 TB              │
│ ████░░░░░░░░░░░░ 9%            │ │ ████████░░░░░░░░ 12%         │
│                                │ │                              │
│ Daily Average                  │ │ Daily Average                │
│ 1.5 GB/day                     │ │ 4.2 GB/day                   │
│                                │ │                              │
│ Peak Day                       │ │ Peak Day                     │
│ 3.2 GB (Jan 25)                │ │ 8.1 GB (Jan 28)              │
│                                │ │                              │
│ Queries Today: 1.2M            │ │ Requests Today: 45.6K        │
│ Slow Queries: 23               │ │ Cache Hit: 89%               │
│                                │ │                              │
│ [View Details →]               │ │ [View Details →]             │
└────────────────────────────────┘ └──────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ USAGE ALERTS                                                    │
├─────────────────────────────────────────────────────────────────┤
│ ⚠️ Database bandwidth at 80% - consider upgrading plan          │
│ ℹ️ File storage growing 15% faster than last month              │
│ ✓ All systems within normal limits                              │
└─────────────────────────────────────────────────────────────────┘
```

---

### Database Storage Detail (`/system/monitoring/usage/database-storage`)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back                    Database Storage                      │
├─────────────────────────────────────────────────────────────────┤
│ Period: [Last 30 days ▼]                          [Export CSV]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE TREND                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  3GB ┤                                              ╭────       │
│      │                                        ╭────╯            │
│  2GB ┤                                ╭──────╯                  │
│      │                        ╭───────╯                         │
│  1GB ┤              ╭─────────╯                                 │
│      │      ╭───────╯                                           │
│   0  └──────┴────┴────┴────┴────┴────┴────┴────┴────┴────      │
│      Jan 1   Jan 5  Jan 10 Jan 15 Jan 20 Jan 25 Jan 30         │
│                                                                 │
│  Current: 2.4 GB  |  Limit: 10 GB  |  Growth: +12% this month  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE BY TABLE                                                │
├─────────────────────────────────────────────────────────────────┤
│ [Search tables...]                      Sort: [Size (desc) ▼]  │
│                                                                 │
│ Table Name       │ Rows      │ Size     │ Indexes  │ Growth    │
│ ─────────────────────────────────────────────────────────────── │
│ products         │ 15,234    │ 856 MB   │ 4        │ ↑ +5%     │
│ orders           │ 45,678    │ 623 MB   │ 6        │ ↑ +12%    │
│ images_metadata  │ 12,456    │ 412 MB   │ 3        │ ↑ +3%     │
│ users            │ 8,923     │ 234 MB   │ 5        │ ↑ +2%     │
│ posts            │ 3,456     │ 189 MB   │ 3        │ ↑ +1%     │
│ sessions         │ 25,789    │ 156 MB   │ 2        │ ↑ +8%     │
│ comments         │ 12,890    │ 98 MB    │ 2        │ ↑ +4%     │
│ activity_logs    │ 89,234    │ 76 MB    │ 2        │ ↑ +15%    │
│ categories       │ 234       │ 12 MB    │ 1        │ = 0%      │
│ settings         │ 45        │ 2 MB     │ 1        │ = 0%      │
│                                                                 │
│ Showing 10 of 45 tables                    [1] [2] [3] [4] [5] │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ TABLE DETAIL MODAL (click on table row)                         │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │                     Table: products                         │ │
│ │─────────────────────────────────────────────────────────────│ │
│ │                                                             │ │
│ │ General Info                                                │ │
│ │ • Rows: 15,234                                              │ │
│ │ • Data Size: 720 MB                                         │ │
│ │ • Index Size: 136 MB                                        │ │
│ │ • Total: 856 MB                                             │ │
│ │ • Avg Row Size: 48.5 KB                                     │ │
│ │                                                             │ │
│ │ Indexes (4)                                                 │ │
│ │ • PRIMARY (id) - 45 MB                                      │ │
│ │ • idx_category_id - 32 MB                                   │ │
│ │ • idx_created_at - 31 MB                                    │ │
│ │ • idx_status - 28 MB                                        │ │
│ │                                                             │ │
│ │ Columns by Size                                             │ │
│ │ • description (TEXT) - 420 MB                               │ │
│ │ • images (JSON) - 180 MB                                    │ │
│ │ • attributes (JSON) - 95 MB                                 │ │
│ │ • other columns - 25 MB                                     │ │
│ │                                                             │ │
│ │ Actions                                                     │ │
│ │ [Optimize Table] [Analyze] [View Schema] [Export Structure] │ │
│ │                                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ OPTIMIZATION SUGGESTIONS                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ⚠️ High Impact                                                  │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Table "sessions" has 18,234 expired rows                    │ │
│ │ Potential savings: ~95 MB                                   │ │
│ │ [Run Cleanup] [Schedule Auto-cleanup]                       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Table "activity_logs" older than 90 days: 45,678 rows       │ │
│ │ Potential savings: ~38 MB                                   │ │
│ │ [Archive to Cold Storage] [Delete Old Logs]                 │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ℹ️ Medium Impact                                                │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Fragmentation detected in "orders" table (15%)              │ │
│ │ [Run OPTIMIZE TABLE]                                        │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### Database Bandwidth Detail (`/system/monitoring/usage/database-bandwidth`)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back                   Database Bandwidth                     │
├─────────────────────────────────────────────────────────────────┤
│ Period: [Last 30 days ▼]                          [Export CSV]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH OVERVIEW                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │ This Month  │ │ Daily Avg   │ │ Peak Day    │ │ Projected   │ │
│ │ 45.2 GB     │ │ 1.5 GB      │ │ 3.2 GB      │ │ ~46 GB      │ │
│ │ of 500 GB   │ │ /day        │ │ Jan 25      │ │ end of month│ │
│ │ ↑ 8% vs last│ │             │ │             │ │ ✓ safe      │ │
│ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ DAILY BANDWIDTH TREND                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  4GB ┤            ╭╮                      ╭╮                    │
│      │           ╱  ╲                    ╱  ╲                   │
│  3GB ┤          ╱    ╲                  ╱    ╲                  │
│      │         ╱      ╲      ╱╲        ╱      ╲                │
│  2GB ┤        ╱        ╲    ╱  ╲      ╱        ╲               │
│      │   ╭───╯          ╲──╯    ╲────╯          ╲───           │
│  1GB ┤───╯                                          ╲          │
│      └────┴────┴────┴────┴────┴────┴────┴────┴────┴────        │
│      Jan 1   Jan 5  Jan 10 Jan 15 Jan 20 Jan 25 Jan 30         │
│                                                                 │
│  Legend: ─── Total   ─ ─ ─ Reads   · · · Writes                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH BY OPERATION                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Operation    │ Bandwidth │ Percentage │ Queries  │ Avg Size    │
│ ─────────────────────────────────────────────────────────────── │
│ SELECT       │ 32.1 GB   │ ████████░░ 71%│ 980K   │ 34 KB      │
│ INSERT       │ 7.2 GB    │ ██░░░░░░░░ 16%│ 45K    │ 164 KB     │
│ UPDATE       │ 3.0 GB    │ █░░░░░░░░░ 7% │ 28K    │ 110 KB     │
│ DELETE       │ 2.9 GB    │ █░░░░░░░░░ 6% │ 12K    │ 248 KB     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ TOP BANDWIDTH CONSUMERS (by Table)                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Table            │ Bandwidth │ Queries │ Avg/Query │ Trend     │
│ ─────────────────────────────────────────────────────────────── │
│ products         │ 18.2 GB   │ 234,567 │ 81 KB     │ ↑ +12%    │
│ orders           │ 12.4 GB   │ 189,234 │ 68 KB     │ ↑ +8%     │
│ images_metadata  │ 6.8 GB    │ 145,678 │ 49 KB     │ ↑ +5%     │
│ users            │ 4.2 GB    │ 98,234  │ 44 KB     │ → 0%      │
│ posts            │ 2.1 GB    │ 45,678  │ 48 KB     │ ↓ -3%     │
│ Other (40 tables)│ 1.5 GB    │ 234,567 │ 6.6 KB    │ → +1%     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ QUERY ANALYSIS                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Total Queries: 1,234,567    │ Avg Response: 23ms                │
│ Slow Queries (>1s): 23      │ Failed: 12 (0.001%)               │
│                                                                 │
│ Top Slow Queries                                                │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Query Pattern              │ Avg Time │ Count │ Bandwidth   │ │
│ │────────────────────────────────────────────────────────────│ │
│ │ SELECT * FROM products     │          │       │             │ │
│ │   WHERE category_id IN...  │ 2.3s     │ 145   │ 2.4 GB      │ │
│ │                            │          │       │             │ │
│ │ SELECT o.*, u.name FROM    │          │       │             │ │
│ │   orders o JOIN users u... │ 1.8s     │ 89    │ 1.8 GB      │ │
│ │                            │          │       │             │ │
│ │ SELECT COUNT(*) FROM       │          │       │             │ │
│ │   activity_logs WHERE...   │ 1.5s     │ 234   │ 0.5 GB      │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ [View All Queries →]  [Download Query Report]                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ OPTIMIZATION RECOMMENDATIONS                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 🔴 Critical                                                     │
│ • Query "SELECT * FROM products WHERE category_id..." missing   │
│   index on category_id. Est. savings: 800 MB/month              │
│   [Create Index] [View Query]                                   │
│                                                                 │
│ ⚠️ Warning                                                      │
│ • N+1 pattern detected in orders listing API                    │
│   145 queries → can reduce to 2 queries                         │
│   [View Details]                                                │
│                                                                 │
│ ℹ️ Info                                                         │
│ • Consider caching products table (high read ratio: 95%)        │
│   [Configure Cache]                                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### File Storage Detail (`/system/monitoring/usage/file-storage`)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back                      File Storage                        │
├─────────────────────────────────────────────────────────────────┤
│ Period: [Last 30 days ▼]                          [Export CSV]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE OVERVIEW                                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │ Total Size  │ │ Total Files │ │ This Month  │ │ Avg File    │ │
│ │ 8.7 GB      │ │ 15,234      │ │ +1.2 GB     │ │ 586 KB      │ │
│ │ of 50 GB    │ │ files       │ │ +2,345 files│ │             │ │
│ │ 17% used    │ │             │ │ ↑ +16%      │ │             │ │
│ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE TREND                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 10GB ┤                                              ╭────       │
│      │                                        ╭────╯            │
│  8GB ┤                                ╭──────╯                  │
│      │                        ╭───────╯                         │
│  6GB ┤                ╭───────╯                                 │
│      │        ╭───────╯                                         │
│  4GB ┤  ──────╯                                                 │
│      └────┴────┴────┴────┴────┴────┴────┴────┴────┴────        │
│      Jan 1   Jan 5  Jan 10 Jan 15 Jan 20 Jan 25 Jan 30         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE BY FILE TYPE                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Type        │ Files  │ Size    │ % Storage │ Avg Size │ Growth │
│ ─────────────────────────────────────────────────────────────── │
│ Images      │ 12,456 │ 6.2 GB  │ ████████░░ 71%│ 510 KB │ ↑ +12%│
│ ├─ JPG      │ 8,234  │ 4.1 GB  │             │ 510 KB │        │
│ ├─ PNG      │ 3,456  │ 1.8 GB  │             │ 534 KB │        │
│ └─ WebP     │ 766    │ 0.3 GB  │             │ 401 KB │        │
│ Videos      │ 456    │ 1.8 GB  │ ██░░░░░░░░ 21%│ 4.0 MB │ ↑ +8% │
│ Documents   │ 1,234  │ 0.5 GB  │ █░░░░░░░░░ 6% │ 415 KB │ ↑ +3% │
│ ├─ PDF      │ 890    │ 0.4 GB  │             │ 460 KB │        │
│ └─ Other    │ 344    │ 0.1 GB  │             │ 298 KB │        │
│ Other       │ 1,088  │ 0.2 GB  │ ░░░░░░░░░░ 2% │ 188 KB │ → 0%  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STORAGE BY FOLDER                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Folder Path           │ Files  │ Size   │ Last Modified        │
│ ─────────────────────────────────────────────────────────────── │
│ 📁 products/          │ 8,234  │ 4.2 GB │ Today 14:30          │
│   📁 images/          │ 7,890  │ 3.9 GB │ Today 14:30          │
│   📁 thumbnails/      │ 344    │ 0.3 GB │ Today 14:25          │
│ 📁 users/             │ 3,456  │ 1.8 GB │ Today 12:15          │
│   📁 avatars/         │ 2,890  │ 1.2 GB │ Today 12:15          │
│   📁 documents/       │ 566    │ 0.6 GB │ Yesterday            │
│ 📁 posts/             │ 2,345  │ 1.5 GB │ Today 10:30          │
│ 📁 temp/              │ 890    │ 0.8 GB │ 3 days ago           │
│ 📁 backups/           │ 309    │ 0.4 GB │ Weekly               │
│                                                                 │
│ [View File Browser →]                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ LARGE FILES (>10MB)                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ File Name                    │ Size    │ Uploaded   │ Actions  │
│ ─────────────────────────────────────────────────────────────── │
│ product_catalog_2024.pdf     │ 45 MB   │ Jan 15     │ [Delete] │
│ promotional_video.mp4        │ 38 MB   │ Jan 20     │ [Delete] │
│ backup_dec_2023.zip          │ 32 MB   │ Dec 31     │ [Delete] │
│ high_res_banner.png          │ 28 MB   │ Jan 10     │ [Delete] │
│ training_video_1.mp4         │ 25 MB   │ Jan 5      │ [Delete] │
│                                                                 │
│ Total large files: 23 files (425 MB)                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CLEANUP RECOMMENDATIONS                                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ⚠️ Action Recommended                                           │
│ • Temp folder has 890 files (0.8 GB) older than 7 days          │
│   [Clean Temp Files]                                            │
│                                                                 │
│ • 234 orphaned files (no database reference) found              │
│   Total: 156 MB                                                 │
│   [Review Orphaned Files] [Delete All]                          │
│                                                                 │
│ • 45 duplicate images detected                                  │
│   Potential savings: 89 MB                                      │
│   [Review Duplicates]                                           │
│                                                                 │
│ ℹ️ Optimization Tips                                            │
│ • Consider converting PNG to WebP (est. 40% size reduction)     │
│   [Configure Auto-conversion]                                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### File Bandwidth Detail (`/system/monitoring/usage/file-bandwidth`)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back                      File Bandwidth                      │
├─────────────────────────────────────────────────────────────────┤
│ Period: [Last 30 days ▼]                          [Export CSV]  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH OVERVIEW                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │ This Month  │ │ Daily Avg   │ │ Peak Day    │ │ Cache Hit   │ │
│ │ 125.4 GB    │ │ 4.2 GB      │ │ 8.1 GB      │ │ 89%         │ │
│ │ of 1 TB     │ │ /day        │ │ Jan 28      │ │ saved 920GB │ │
│ │ ↑ 15% vs    │ │             │ │             │ │ this month  │ │
│ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ DAILY BANDWIDTH TREND                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 10GB ┤                              ╭╮                          │
│      │                             ╱  ╲        ╭╮               │
│  8GB ┤                            ╱    ╲      ╱  ╲              │
│      │          ╱╲               ╱      ╲    ╱    ╲             │
│  6GB ┤         ╱  ╲             ╱        ╲──╯      ╲            │
│      │    ╭───╯    ╲───────────╯                    ╲           │
│  4GB ┤────╯                                          ╲───       │
│      └────┴────┴────┴────┴────┴────┴────┴────┴────┴────        │
│      Jan 1   Jan 5  Jan 10 Jan 15 Jan 20 Jan 25 Jan 30         │
│                                                                 │
│  Legend: ─── Origin   ─ ─ ─ CDN Cache Hits                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH BY FILE TYPE                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Type     │ Bandwidth │ Requests │ Avg Size │ Cache Hit │ Trend │
│ ─────────────────────────────────────────────────────────────── │
│ Images   │ 89.2 GB   │ 345,678  │ 264 KB   │ 92%       │ ↑ +18%│
│ Videos   │ 28.4 GB   │ 12,345   │ 2.4 MB   │ 78%       │ ↑ +12%│
│ Documents│ 5.6 GB    │ 23,456   │ 244 KB   │ 85%       │ ↑ +5% │
│ Other    │ 2.2 GB    │ 8,901    │ 253 KB   │ 80%       │ → 0%  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ TOP BANDWIDTH CONSUMERS (Files)                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ File Path                       │ Bandwidth │ Requests │ Size  │
│ ─────────────────────────────────────────────────────────────── │
│ /products/hero-banner.jpg       │ 8.2 GB    │ 45,678   │ 185KB │
│ /videos/intro.mp4               │ 6.4 GB    │ 2,345    │ 28MB  │
│ /products/featured-1.jpg        │ 4.8 GB    │ 34,567   │ 142KB │
│ /users/default-avatar.png       │ 3.2 GB    │ 89,234   │ 37KB  │
│ /posts/popular-thumb.jpg        │ 2.9 GB    │ 28,901   │ 103KB │
│                                                                 │
│ [View All Files →]                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ BANDWIDTH BY GEOGRAPHIC REGION                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Region           │ Bandwidth │ Requests │ Latency │ Cache Hit  │
│ ─────────────────────────────────────────────────────────────── │
│ Vietnam          │ 78.4 GB   │ 245,678  │ 45ms    │ 91%        │
│ United States    │ 23.2 GB   │ 67,890   │ 180ms   │ 88%        │
│ Singapore        │ 12.4 GB   │ 45,678   │ 35ms    │ 92%        │
│ Japan            │ 6.8 GB    │ 23,456   │ 85ms    │ 87%        │
│ Other            │ 4.6 GB    │ 12,345   │ 200ms   │ 82%        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ OPTIMIZATION RECOMMENDATIONS                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ⚠️ High Impact                                                  │
│ • hero-banner.jpg served 45K times without CDN                  │
│   Moving to CDN could save ~6 GB/month                          │
│   [Enable CDN for this file]                                    │
│                                                                 │
│ • intro.mp4 too large (28MB), consider transcoding              │
│   Recommended: 1080p (12MB) or adaptive streaming               │
│   [Configure Video Optimization]                                │
│                                                                 │
│ ℹ️ Tips                                                         │
│ • Enable lazy loading for below-fold images                     │
│ • Consider WebP format for new uploads (30% smaller)            │
│ • Set longer cache TTL for static assets                        │
│   [Configure Cache Policy]                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

# Admin Dashboard UI - Professional Enterprise Design

## Task
Xây lại giao diện admin dashboard này đẹp hơn, sang hơn, chuẩn UI/UX hơn.

## Tech Stack (BẮT BUỘC)
- React + TypeScript
- Shadcn/ui components
- Tailwind CSS (dùng CSS variables)
- Lucide React icons

## Design Rules (TUÂN THỦ NGHIÊM NGẶT)

### Mobile-First Approach
- Thiết kế mobile trước → scale lên desktop
- Dùng `max-md:` cho mobile-specific styles
- Touch targets tối thiểu 44px
- Fluid typography: `text-[clamp(1rem,2vw,1.25rem)]`

### Chống "AI Styling" (QUAN TRỌNG)
- KHÔNG dùng rainbow gradients, màu lòe loẹt
- Flat design + độ sâu tinh tế (`shadow-sm`, light border)
- Ưu tiên whitespace thay vì decoration rườm rà

### Colors (CSS Variables)
- Dùng CSS variables: `--primary`, `--secondary`, `--accent`
- Monochromatic: 1 màu chính + tints/shades
- Semantic: success=green, warning=amber, error=red, info=blue
- Contrast: Text ≥4.5:1, UI elements ≥3:1

### Typography & Spacing
- 1 font family duy nhất, tối đa 3-4 weights
- Spacing scale CỐ ĐỊNH: 4/8/12/16/24/32px (không dùng số khác)

### UX Patterns
- Dùng Sonner cho toasts (KHÔNG dùng Alert component)
- Skeleton loading (KHÔNG dùng spinner)
- Lazy load nội dung ngoài viewport
- Transitions: 150-300ms (không quá nhanh, không quá chậm)

### Custom Scrollbar
- Width: 6px
- Track: transparent
- Thumb: muted color 30% opacity, border-radius 3px

### Accessibility (BẮT BUỘC)
- `aria-label` trên icon-only buttons
- `focus-visible:ring-2` states
- Full keyboard navigation
- Heading hierarchy đúng chuẩn (h1→h2→h3)

## Dashboard Layout Structure

### 1. Sidebar Navigation
- Logo/Brand ở top
- Navigation items với Lucide icons
- Hover states tinh tế
- Active state rõ ràng
- Collapsible trên mobile (hamburger menu)
- Width: 240px desktop, full overlay mobile

### 2. Top Header
- Search input với icon
- Notifications dropdown (bell icon)
- User profile dropdown (avatar + name)
- Height: 64px
- Sticky position

### 3. Main Content Area
- Page title với breadcrumb
- Stat cards row (4 columns desktop, 2 mobile, 1 small mobile)
- Data tables với sorting/filtering
- Charts/graphs section
- Padding: 24px desktop, 16px mobile

### 4. Stat Cards Design
- Subtle shadow-sm
- Icon + số lớn + label nhỏ
- Trend indicator (up/down arrow với màu semantic)
- Hover: nhẹ nhàng scale hoặc shadow tăng

### 5. Data Tables
- Header sticky
- Alternating row colors (rất nhẹ)
- Hover state
- Pagination
- Actions column (edit, delete icons)
- Responsive: horizontal scroll hoặc card view trên mobile

### 6. Charts (nếu có)
- Dùng Recharts
- Màu consistent với theme
- Legend rõ ràng
- Tooltips

## Output Requirements
- Code sạch, comments TỐI THIỂU
- Components tái sử dụng được
- Responsive hoàn chỉnh
- Dark mode support (optional)
