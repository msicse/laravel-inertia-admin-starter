# Base Components Library

A comprehensive collection of reusable React components designed specifically for Laravel + Inertia.js applications. These components provide consistent UI patterns, reduce boilerplate code, and maintain design system coherence across your application.

## 🏗️ **Architecture Overview**

### **Component Hierarchy**
```
base-components/
├── Forms & Inputs
│   ├── base-form.tsx           # Form components with Inertia integration
│   ├── base-multi-select.tsx   # Multi-select component
│   └── advanced-form.tsx       # React Hook Form integration
│
├── Data Display
│   ├── base-data-table.tsx     # Server-side data table
│   ├── base-export-button.tsx  # Data export functionality
│   └── page-header.tsx         # Consistent page headers
│
├── Page Templates
│   ├── base-crud-page.tsx      # Complete CRUD interface
│   ├── base-dashboard.tsx      # Dashboard layouts
│   └── base-settings-page.tsx  # Settings page template
│
└── Utilities & Hooks
    ├── hooks/                  # Custom React hooks
    └── utils/                  # Helper functions
```

### **Design Principles**

1. **Inertia-First**: All components are designed to work seamlessly with Inertia.js
2. **Type Safety**: Full TypeScript support with proper type definitions
3. **Accessibility**: WCAG 2.1 compliant components
4. **Responsive**: Mobile-first responsive design
5. **Customizable**: Extensive props for customization without breaking core functionality
6. **Consistent**: Unified design language across all components

## 🚀 **Quick Start**

### **1. Basic CRUD Page**
```tsx
import { BaseCrudPage } from '@/base-components/base-crud-page'
import { UserForm } from './user-form'

export default function UsersPage({ users, ...props }) {
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'created_at', label: 'Created', sortable: true, type: 'date' }
  ]

  return (
    <BaseCrudPage
      title="Users"
      description="Manage system users"
      data={users}
      columns={columns}
      createForm={<UserForm />}
      editForm={(user) => <UserForm user={user} />}
      resourceName="users"
      searchPlaceholder="Search users..."
    />
  )
}
```

### **2. Dashboard Layout**
```tsx
import { BaseDashboard } from '@/base-components/base-dashboard'

export default function DashboardPage({ stats, chartData }) {
  return (
    <BaseDashboard
      title="Dashboard"
      description="Overview of your system"
      stats={[
        { 
          label: "Total Users", 
          value: stats.users, 
          trend: { value: 12, direction: "up" },
          icon: <Users className="h-4 w-4" />
        },
        { 
          label: "Revenue", 
          value: "$45,231", 
          trend: { value: 5.1, direction: "up" },
          color: "success"
        }
      ]}
      charts={[
        { 
          title: "User Growth", 
          component: <UserGrowthChart data={chartData.users} />,
          span: 2 
        }
      ]}
      quickActions={[
        {
          label: "Add User",
          icon: <Plus className="h-4 w-4" />,
          href: "/users/create"
        }
      ]}
    />
  )
}
```

### **3. Settings Page**
```tsx
import { BaseSettingsPage } from '@/base-components/base-settings-page'

export default function SettingsPage() {
  const sections = [
    {
      id: "profile",
      label: "Profile",
      icon: <User className="h-4 w-4" />,
      component: <ProfileSettings />
    },
    {
      id: "security",
      label: "Security", 
      icon: <Shield className="h-4 w-4" />,
      component: <SecuritySettings />
    }
  ]

  return (
    <BaseSettingsPage
      title="Settings"
      description="Manage your account settings"
      sections={sections}
    />
  )
}
```

## 📚 **Component Documentation**

### **BaseCrudPage**
Complete CRUD interface with data table, forms, and actions.

**Props:**
- `title` - Page title
- `description` - Page description
- `data` - Paginated data from Laravel
- `columns` - Table column definitions
- `createForm` - Create form component
- `editForm` - Edit form component (receives item)
- `resourceName` - Laravel resource name for routes
- `canCreate/canEdit/canDelete` - Permission flags
- `bulkActions` - Bulk action definitions

### **BaseDashboard**
Flexible dashboard layout with stats, charts, and quick actions.

**Props:**
- `stats` - Array of stat cards with trends
- `charts` - Chart components with grid layout
- `quickActions` - Action buttons with links
- `recentActivity` - Activity feed items

### **BaseForm**
Form components that integrate with Inertia's `useForm`.

**Features:**
- Client-side validation
- Error handling
- Loading states
- Accessibility
- TypeScript support

### **BaseDataTable**
Server-side data table with sorting, filtering, and pagination.

**Features:**
- Server-side operations
- Responsive design
- Export functionality
- Bulk selections
- Custom column renderers

## 🎨 **Styling & Theming**

All components use:
- **Tailwind CSS** for styling
- **CSS Variables** for theming
- **Dark Mode** support
- **Responsive** design patterns

### **Customization**
```tsx
// Custom styling
<BaseCrudPage
  className="custom-crud-page"
  headerClassName="bg-custom-header"
  tableClassName="custom-table"
/>

// Custom colors
<BaseDashboard
  stats={[
    {
      label: "Revenue",
      value: "$45K",
      color: "success" // success | warning | error
    }
  ]}
/>
```

## 🔧 **Advanced Usage**

### **Custom Hooks**
```tsx
import { useCrudPage } from '@/base-components/base-crud-page'

export function CustomUsersPage() {
  const {
    isCreating,
    isEditing,
    editingItem,
    openCreateModal,
    openEditModal,
    closeEditModal,
    deleteItem
  } = useCrudPage('users')

  // Custom implementation
}
```

### **Form Validation**
```tsx
import { BaseForm, validationRules } from '@/base-components/base-form'

const rules = {
  email: [
    validationRules.required(),
    validationRules.email()
  ],
  password: [
    validationRules.required(),
    validationRules.minLength(8)
  ]
}
```

## 🧩 **Extension Points**

### **Custom Components**
Create your own base components following the same patterns:

```tsx
// base-components/base-analytics-page.tsx
export function BaseAnalyticsPage({
  title,
  dateRange,
  metrics,
  charts
}: BaseAnalyticsPageProps) {
  // Implementation
}
```

### **Domain-Specific Variations**
```tsx
// components/users/users-crud-page.tsx
import { BaseCrudPage } from '@/base-components/base-crud-page'

export function UsersCrudPage(props) {
  return (
    <BaseCrudPage
      {...props}
      bulkActions={[
        {
          label: "Activate Users",
          onClick: (ids) => router.post('/users/bulk-activate', { ids })
        }
      ]}
    />
  )
}
```

## 📱 **Responsive Design**

All components are mobile-first and responsive:
- **Mobile**: Stack layout, simplified navigation
- **Tablet**: Adaptive grid layouts
- **Desktop**: Full feature set with sidebars

## ♿ **Accessibility**

Components follow WCAG 2.1 guidelines:
- Keyboard navigation
- Screen reader support
- Focus management
- ARIA attributes
- High contrast support

## 🚀 **Performance**

Optimized for performance:
- Code splitting ready
- Lazy loading support
- Minimal re-renders
- Efficient data updates
- Server-side operations

## 🔄 **Migration Guide**

### **From Existing Components**
1. Identify repetitive patterns in your current components
2. Replace with base components
3. Move custom logic to composition
4. Update imports and props

### **Example Migration**
```tsx
// Before
function UsersIndex({ users }) {
  // Lots of boilerplate...
}

// After
import { BaseCrudPage } from '@/base-components/base-crud-page'

function UsersIndex({ users }) {
  return (
    <BaseCrudPage
      title="Users"
      data={users}
      columns={columns}
      resourceName="users"
    />
  )
}
```

## 🤝 **Contributing**

When adding new base components:
1. Follow existing patterns and naming conventions
2. Include comprehensive TypeScript types
3. Add JSDoc documentation
4. Include usage examples
5. Test with different screen sizes
6. Ensure accessibility compliance

## 📋 **Best Practices**

1. **Composition over Configuration**: Use multiple small components
2. **Props Interface**: Always define clear TypeScript interfaces
3. **Default Values**: Provide sensible defaults for optional props
4. **Error Boundaries**: Handle edge cases gracefully
5. **Performance**: Use React.memo for expensive components
6. **Testing**: Write unit tests for complex logic

---

This base components library provides the foundation for building consistent, maintainable Laravel + Inertia.js applications. Start with the provided components and extend them based on your specific needs.
