# 🧩 Base Components Library

A comprehensive collection of reusable React components designed specifically for Laravel + Inertia.js applications. These components provide consistent UI patterns, reduce boilerplate code, and maintain design system coherence across your application.

## 🎯 **Component Overview**

### **📋 Page Templates**
Complete page layouts for common application patterns:

- **`BaseCrudPage`** - Full CRUD interface with data table, forms, modals, and actions
- **`BaseDashboard`** - Dashboard layout with stats, charts, and quick actions  
- **`BaseSettingsPage`** - Settings page with sidebar navigation
- **`PageHeader`** - Consistent page headers with breadcrumbs and actions

### **📝 Form Components** 
Inertia.js integrated form system:

- **`BaseForm`** - Form container with validation and submission handling
- **`FormField`** - Input fields with error states and validation
- **`FormSelect`** - Select dropdowns with options
- **`FormTextarea`** - Text areas with auto-resize
- **`FormCheckbox`** - Styled checkboxes with proper states
- **`MultiSelect`** - Multi-select with search and filtering

### **📊 Data Components**
Advanced data display and interaction:

- **`ServerSideDataTable`** - Data table with server-side sorting, filtering, pagination
- **`ExportButton`** - Data export functionality (Excel, PDF, CSV)

### **🔔 Notification System**
Comprehensive feedback system:

- **`NotificationProvider`** - Context provider for toast notifications
- **`AlertBanner`** - Page-level alert messages
- **`LoadingState`** - Loading indicators and skeletons
- **`EmptyState`** - Empty state placeholders
- **`ErrorState`** - Error handling with retry functionality

## 🚀 **Quick Start Examples**

### **1. Complete CRUD Page**
```tsx
import { BaseCrudPage } from '@/base-components'
import { UserForm } from './user-form'

export default function UsersPage({ users }) {
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', render: (user) => user.role.name },
    { key: 'created_at', label: 'Created', type: 'date', sortable: true }
  ]

  return (
    <BaseCrudPage
      title="Users"
      description="Manage system users and their permissions"
      data={users}
      columns={columns}
      createForm={<UserForm />}
      editForm={(user) => <UserForm user={user} />}
      resourceName="users"
      searchPlaceholder="Search users by name or email..."
      bulkActions={[
        {
          label: "Deactivate Users",
          onClick: (ids) => router.post('/users/bulk-deactivate', { ids }),
          variant: "destructive"
        }
      ]}
    />
  )
}
```

### **2. Dashboard with Analytics**
```tsx
import { BaseDashboard } from '@/base-components'
import { Users, Package, DollarSign, TrendingUp } from 'lucide-react'

export default function Dashboard({ stats, chartData, recentActivity }) {
  return (
    <BaseDashboard
      title="Analytics Dashboard"
      description="Real-time insights into your business performance"
      stats={[
        {
          label: "Total Revenue",
          value: "$124,563",
          trend: { value: 12.5, direction: "up", period: "last month" },
          icon: <DollarSign className="h-4 w-4" />,
          color: "success"
        },
        {
          label: "Active Users",
          value: "2,543",
          trend: { value: 8.2, direction: "up" },
          icon: <Users className="h-4 w-4" />
        },
        {
          label: "Products Sold",
          value: "892",
          trend: { value: 3.1, direction: "down" },
          icon: <Package className="h-4 w-4" />,
          color: "warning"
        }
      ]}
      charts={[
        {
          title: "Revenue Trend",
          description: "Monthly revenue over the past year",
          component: <RevenueChart data={chartData.revenue} />,
          span: 2
        },
        {
          title: "User Growth",
          component: <UserGrowthChart data={chartData.users} />
        }
      ]}
      quickActions={[
        {
          label: "Create Product",
          description: "Add a new product to inventory",
          icon: <Package className="h-4 w-4" />,
          href: "/products/create"
        },
        {
          label: "Invite User",
          description: "Send invitation to new team member",
          icon: <Users className="h-4 w-4" />,
          href: "/users/invite"
        }
      ]}
      recentActivity={recentActivity}
    />
  )
}
```

### **3. Settings Page with Multiple Sections**
```tsx
import { BaseSettingsPage, SettingsSectionCard } from '@/base-components'
import { User, Shield, Bell, Palette } from 'lucide-react'

export default function SettingsPage() {
  const sections = [
    {
      id: "profile",
      label: "Profile",
      description: "Manage your personal information",
      icon: <User className="h-4 w-4" />,
      component: (
        <SettingsSectionCard
          title="Personal Information"
          description="Update your profile details and contact information"
        >
          <ProfileForm />
        </SettingsSectionCard>
      )
    },
    {
      id: "security",
      label: "Security",
      description: "Password and security settings",
      icon: <Shield className="h-4 w-4" />,
      component: (
        <div className="space-y-6">
          <SettingsSectionCard title="Password">
            <PasswordForm />
          </SettingsSectionCard>
          <SettingsSectionCard title="Two-Factor Authentication">
            <TwoFactorForm />
          </SettingsSectionCard>
        </div>
      )
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: <Bell className="h-4 w-4" />,
      component: <NotificationSettings />
    }
  ]

  return (
    <BaseSettingsPage
      title="Account Settings"
      description="Manage your account preferences and security settings"
      sections={sections}
      defaultSection="profile"
    />
  )
}
```

### **4. Advanced Form with Validation**
```tsx
import { BaseForm, FormField, FormSelect, validationRules } from '@/base-components'
import { useForm } from '@inertiajs/react'

export default function ProductForm({ product }) {
  const { data, setData, post, put, processing, errors } = useForm({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category_id: product?.category_id || '',
    status: product?.status || 'draft'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (product) {
      put(route('products.update', product.id))
    } else {
      post(route('products.store'))
    }
  }

  const validationRulesConfig = {
    name: [
      validationRules.required('Product name is required'),
      validationRules.minLength(3, 'Name must be at least 3 characters')
    ],
    price: [
      validationRules.required('Price is required'),
      validationRules.pattern(/^\d+(\.\d{1,2})?$/, 'Please enter a valid price')
    ]
  }

  return (
    <BaseForm 
      onSubmit={handleSubmit} 
      processing={processing}
      validationRules={validationRulesConfig}
    >
      <FormField
        label="Product Name"
        name="name"
        value={data.name}
        onChange={(value) => setData('name', value)}
        error={errors.name}
        placeholder="Enter product name"
        required
      />

      <FormField
        label="Description"
        name="description"
        type="textarea"
        value={data.description}
        onChange={(value) => setData('description', value)}
        error={errors.description}
        placeholder="Product description..."
        rows={4}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Price"
          name="price"
          type="number"
          value={data.price}
          onChange={(value) => setData('price', value)}
          error={errors.price}
          placeholder="0.00"
          required
        />

        <FormSelect
          label="Category"
          name="category_id"
          value={data.category_id}
          onChange={(value) => setData('category_id', value)}
          error={errors.category_id}
          options={[
            { label: 'Electronics', value: '1' },
            { label: 'Clothing', value: '2' },
            { label: 'Home & Garden', value: '3' }
          ]}
          placeholder="Select category"
          required
        />
      </div>

      <FormSelect
        label="Status"
        name="status"
        value={data.status}
        onChange={(value) => setData('status', value)}
        error={errors.status}
        options={[
          { label: 'Draft', value: 'draft' },
          { label: 'Published', value: 'published' },
          { label: 'Archived', value: 'archived' }
        ]}
      />

      <FormActions>
        <Button type="submit" disabled={processing}>
          {product ? 'Update Product' : 'Create Product'}
        </Button>
        <Button type="button" variant="outline" onClick={() => history.back()}>
          Cancel
        </Button>
      </FormActions>
    </BaseForm>
  )
}
```

### **5. Notification System Usage**
```tsx
import { useNotifications } from '@/base-components'

export default function MyComponent() {
  const { showSuccess, showError, showWarning } = useNotifications()

  const handleSave = async () => {
    try {
      await api.save(data)
      showSuccess("Data saved successfully!", {
        action: {
          label: "View Details",
          onClick: () => router.visit('/details')
        }
      })
    } catch (error) {
      showError("Failed to save data. Please try again.", {
        duration: 0, // Don't auto-dismiss
        action: {
          label: "Contact Support",
          onClick: () => router.visit('/support')
        }
      })
    }
  }

  return (
    <div>
      {/* Your component content */}
      <AlertBanner
        type="warning"
        title="Maintenance Window"
        message="System will be under maintenance from 2-4 AM EST"
        dismissible
        action={{
          label: "Learn More",
          onClick: () => router.visit('/maintenance-info')
        }}
      />
    </div>
  )
}
```

## 🎨 **Styling & Customization**

### **Theme Customization**
All components respect your Tailwind CSS theme configuration:

```tsx
// Custom styling with className props
<BaseCrudPage
  className="max-w-7xl mx-auto"
  headerClassName="bg-gradient-to-r from-blue-500 to-purple-600 text-white"
  tableClassName="border-0 shadow-lg"
/>

// Custom stat card colors
<BaseDashboard
  stats={[
    {
      label: "Revenue",
      value: "$45,231",
      color: "success", // Built-in color variants
      // or custom className for full control
      className: "bg-gradient-to-br from-green-50 to-emerald-50"
    }
  ]}
/>
```

### **Responsive Behavior**
All components are mobile-first responsive:

- **Mobile**: Simplified layouts, stacked components, drawer navigation
- **Tablet**: Adaptive grids, collapsible sidebars
- **Desktop**: Full features, multi-column layouts, hover states

### **Dark Mode Support**
Components automatically adapt to your theme:

```css
/* Your CSS variables */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
}
```

## 🔧 **Advanced Usage**

### **Custom Hooks**
```tsx
import { useCrudPage, useNotifications } from '@/base-components'

function CustomUserManagement() {
  const crud = useCrudPage('users')
  const notifications = useNotifications()

  const handleBulkDelete = async (userIds) => {
    try {
      await api.delete('/users/bulk', { ids: userIds })
      notifications.showSuccess(`${userIds.length} users deleted`)
      // Refresh data...
    } catch (error) {
      notifications.showError('Failed to delete users')
    }
  }

  return (
    // Custom implementation using hooks
    <div>
      {/* Your custom UI */}
    </div>
  )
}
```

### **Custom Column Renderers**
```tsx
const columns = [
  {
    key: 'avatar',
    label: 'Avatar',
    render: (user) => (
      <Avatar>
        <AvatarImage src={user.avatar} />
        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
      </Avatar>
    )
  },
  {
    key: 'status',
    label: 'Status',
    render: (user) => (
      <Badge variant={user.active ? 'success' : 'secondary'}>
        {user.active ? 'Active' : 'Inactive'}
      </Badge>
    )
  },
  {
    key: 'actions',
    label: 'Actions',
    render: (user) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">⋮</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => editUser(user)}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => deleteUser(user)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
]
```

## 🧩 **Creating Custom Base Components**

Follow these patterns when creating your own base components:

```tsx
// base-components/base-analytics-page.tsx
import * as React from "react"
import { Head } from "@inertiajs/react"
import { PageHeader } from "./page-header"
import { cn } from "@/lib/utils"

interface BaseAnalyticsPageProps {
  title: string
  description?: string
  dateRange: { start: Date; end: Date }
  metrics: MetricCard[]
  charts: ChartSection[]
  className?: string
}

export function BaseAnalyticsPage({
  title,
  description,
  dateRange,
  metrics,
  charts,
  className
}: BaseAnalyticsPageProps) {
  return (
    <div className={cn("space-y-6", className)}>
      <Head title={title} />
      
      <PageHeader 
        title={title} 
        description={description}
        actions={[
          {
            label: "Export Report",
            onClick: () => exportAnalytics(dateRange)
          }
        ]}
      />

      {/* Date Range Selector */}
      <DateRangePicker value={dateRange} onChange={setDateRange} />

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {charts.map((chart, index) => (
          <ChartCard key={index} {...chart} />
        ))}
      </div>
    </div>
  )
}
```

## 📚 **TypeScript Support**

All components include comprehensive TypeScript definitions:

```tsx
// Fully typed component props
interface BaseCrudPageProps<T = any> {
  title: string
  description?: string
  data: PaginatedData<T>
  columns: DataTableColumn<T>[]
  createForm?: React.ReactNode
  editForm?: (item: T) => React.ReactNode
  resourceName: string
  // ... more props
}

// Generic type support
<BaseCrudPage<User>
  data={users}
  columns={userColumns}
  // TypeScript will infer correct types for editForm callback
  editForm={(user: User) => <UserForm user={user} />}
/>
```

## ♿ **Accessibility Features**

All components follow WCAG 2.1 guidelines:

- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: Proper ARIA labels and descriptions
- **Focus Management**: Logical focus flow
- **Color Contrast**: High contrast ratios
- **Motion Respect**: Reduced motion support

## 🚀 **Performance Optimizations**

- **Code Splitting**: Components are tree-shakeable
- **Lazy Loading**: Heavy components load on demand
- **Memoization**: Optimized re-renders with React.memo
- **Virtual Scrolling**: Large data sets handled efficiently
- **Server-Side Operations**: Pagination, sorting, filtering on backend

## 🧪 **Testing**

Components are designed to be easily testable:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { BaseCrudPage } from '@/base-components'

test('renders CRUD page with data', () => {
  const mockData = {
    data: [{ id: 1, name: 'Test Item' }],
    current_page: 1,
    last_page: 1,
    total: 1
  }

  render(
    <BaseCrudPage
      title="Test Items"
      data={mockData}
      columns={[{ key: 'name', label: 'Name' }]}
      resourceName="items"
    />
  )

  expect(screen.getByText('Test Items')).toBeInTheDocument()
  expect(screen.getByText('Test Item')).toBeInTheDocument()
})
```

---

## 📖 **Additional Resources**

- [Component Architecture Guide](./ARCHITECTURE.md)
- [Advanced Form Patterns](./advanced-form.tsx)
- [Data Table Documentation](./base-data-table.tsx)
- [Notification System Guide](./base-notifications.tsx)

Built with ❤️ for Laravel + Inertia.js applications

  return (
    <BaseForm onSubmit={submit} processing={processing}>
      <FormField
        label="Name"
        name="name"
        value={data.name}
        onChange={(value) => setData('name', value)}
        error={errors.name}
        required
      />
      
      <FormField
        label="Email"
        name="email"
        type="email"
        value={data.email}
        onChange={(value) => setData('email', value)}
        error={errors.email}
        required
      />
      
      <FormSelect
        label="Role"
        name="role"
        value={data.role}
        onChange={(value) => setData('role', value)}
        error={errors.role}
        options={[
          { label: 'Admin', value: 'admin' },
          { label: 'User', value: 'user' }
        ]}
      />
      
      <FormActions>
        <Button type="submit">Save</Button>
      </FormActions>
    </BaseForm>
  );
}
```

## Available Components

### BaseForm
Main form container that handles submission and loading states.

```tsx
<BaseForm onSubmit={handleSubmit} processing={processing}>
  {/* Form fields */}
</BaseForm>
```

### FormField
Standard input field with label, validation, and error display.

```tsx
<FormField
  label="Email"
  name="email"
  type="email"
  value={data.email}
  onChange={(value) => setData('email', value)}
  error={errors.email}
  required
  placeholder="user@example.com"
  description="We'll never share your email"
  validation={[
    validationRules.required(),
    validationRules.email()
  ]}
/>
```

### FormSelect
Dropdown select field.

```tsx
<FormSelect
  label="Country"
  name="country"
  value={data.country}
  onChange={(value) => setData('country', value)}
  error={errors.country}
  options={[
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' }
  ]}
  placeholder="Select a country..."
/>
```

### FormTextarea
Multi-line text input.

```tsx
<FormTextarea
  label="Description"
  name="description"
  value={data.description}
  onChange={(value) => setData('description', value)}
  error={errors.description}
  rows={4}
  maxLength={500}
  placeholder="Enter description..."
/>
```

### FormCheckbox
Checkbox input with label.

```tsx
<FormCheckbox
  label="Subscribe to newsletter"
  name="newsletter"
  checked={data.newsletter}
  onChange={(checked) => setData('newsletter', checked)}
  error={errors.newsletter}
  description="Receive weekly updates"
/>
```

### FormSection
Groups related form fields with optional title and description.

```tsx
<FormSection 
  title="Personal Information"
  description="Enter your basic details"
>
  <FormField ... />
  <FormField ... />
</FormSection>
```

### FormActions
Container for form buttons with automatic loading states.

```tsx
<FormActions align="right">
  <Button type="button" variant="outline">Cancel</Button>
  <Button type="submit">Save</Button>
</FormActions>
```

## Client-Side Validation

The base form components include built-in validation rules:

```tsx
import { validationRules } from '@/base-components/base-form';

<FormField
  // ... other props
  validation={[
    validationRules.required('Name is required'),
    validationRules.minLength(2, 'Must be at least 2 characters'),
    validationRules.maxLength(50, 'Must be less than 50 characters'),
    validationRules.email('Please enter a valid email'),
    validationRules.pattern(/^[A-Z]/, 'Must start with uppercase letter')
  ]}
/>
```

## Advanced Usage with React Hook Form

For complex forms, you can use the advanced components with React Hook Form:

```bash
npm install react-hook-form @hookform/resolvers zod
```

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AdvancedForm, AdvancedFormField } from '@/base-components/advanced-form';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
});

export default function AdvancedUserForm() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '' }
  });

  const onSubmit = (data) => {
    // Handle form submission
  };

  return (
    <AdvancedForm form={form} onSubmit={onSubmit}>
      <AdvancedFormField
        form={form}
        name="name"
        label="Name"
        render={({ field }) => <Input {...field} />}
      />
    </AdvancedForm>
  );
}
```

## Form Builder for Dynamic Forms

For completely dynamic forms, use the FormBuilder component:

```tsx
import { FormBuilder } from '@/base-components/advanced-form';

const formFields = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text',
    required: true,
    placeholder: 'Enter your name'
  },
  {
    name: 'role',
    label: 'Role',
    type: 'select',
    required: true,
    options: [
      { label: 'Admin', value: 'admin' },
      { label: 'User', value: 'user' }
    ]
  }
];

<FormBuilder
  fields={formFields}
  onSubmit={handleSubmit}
  processing={processing}
/>
```

## Best Practices

1. **Use BaseForm for most cases** - It integrates perfectly with Inertia.js
2. **Group related fields** - Use FormSection to organize complex forms
3. **Add client-side validation** - Improve UX with immediate feedback
4. **Use TypeScript** - Define form data types for better development experience
5. **Handle loading states** - The components automatically handle this
6. **Provide helpful descriptions** - Guide users with field descriptions

## Migration from Existing Forms

To migrate existing forms:

1. Replace manual field groups with FormField components
2. Remove manual onChange handlers
3. Replace InputError with built-in error handling
4. Wrap form in BaseForm component
5. Use FormActions for buttons

Before:
```tsx
<div className="grid gap-2">
  <Label htmlFor="name">Name</Label>
  <Input
    id="name"
    value={data.name}
    onChange={(e) => setData('name', e.target.value)}
    disabled={processing}
  />
  <InputError message={errors.name} />
</div>
```

After:
```tsx
<FormField
  label="Name"
  name="name"
  value={data.name}
  onChange={(value) => setData('name', value)}
  error={errors.name}
/>
```

## Examples

See `resources/js/examples/form-example.tsx` for a complete working example.
