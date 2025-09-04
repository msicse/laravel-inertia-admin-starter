# 🚀 Laravel + React Starter Template

A modern, production-ready starter template for building full-stack web applications with Laravel, React, TypeScript, and Inertia.js.

## ✨ **Features**

### **Backend (Laravel 12)**
- 🔐 **Authentication & Authorization** - Complete auth system with role-based permissions
- 📊 **Data Export** - Excel/PDF export functionality
- 🔧 **API Integration** - RESTful API with proper validation
- 🗄️ **Database Management** - Migrations, seeders, and factories
- 📧 **Email System** - Queue-based email notifications
- 🧪 **Testing Suite** - Pest testing framework

### **Frontend (React + TypeScript)**
- ⚡ **Modern Stack** - React 18 + TypeScript + Vite
- 🎨 **UI Components** - Radix UI + shadcn/ui + Tailwind CSS v4
- 🔄 **State Management** - Inertia.js for seamless SPA experience
- 📱 **Responsive Design** - Mobile-first responsive layouts
- ♿ **Accessibility** - WCAG 2.1 compliant components
- 🌙 **Dark Mode** - Built-in theme switching

### **Base Components Library**
- 📋 **CRUD Pages** - Complete data management interfaces
- 📊 **Dashboard Templates** - Analytics and metrics layouts
- ⚙️ **Settings Pages** - Configuration and preferences
- 📝 **Form System** - Comprehensive form components with validation
- 📈 **Data Tables** - Server-side tables with sorting, filtering, pagination
- 🔔 **Notifications** - Toast messages, alerts, and confirmations

## 🏗️ **Project Structure**

```
├── app/                          # Laravel Application
│   ├── Http/Controllers/         # API Controllers
│   ├── Models/                   # Eloquent Models
│   └── ...
├── resources/js/                 # React Frontend
│   ├── base-components/          # 🎯 Reusable Base Components
│   │   ├── base-crud-page.tsx    # Complete CRUD interface
│   │   ├── base-dashboard.tsx    # Dashboard layouts
│   │   ├── base-form.tsx         # Form components
│   │   ├── base-data-table.tsx   # Data tables
│   │   ├── base-settings-page.tsx# Settings templates
│   │   ├── base-notifications.tsx# Notification system
│   │   └── index.ts              # Exports
│   ├── components/               # App-specific components
│   │   ├── ui/                   # shadcn/ui components
│   │   └── ...
│   ├── layouts/                  # Page layouts
│   ├── pages/                    # Inertia pages
│   ├── hooks/                    # Custom React hooks
│   └── types/                    # TypeScript definitions
├── database/                     # Database files
├── routes/                       # Laravel routes
└── ...
```

## 🚀 **Quick Start**

### **1. Installation**
```bash
# Clone the repository
git clone https://github.com/your-org/laravel-react-starter.git
cd laravel-react-starter

# Install PHP dependencies
composer install

# Install Node dependencies
npm install

# Setup environment
cp .env.example .env
php artisan key:generate

# Setup database
php artisan migrate
php artisan db:seed
```

### **2. Development**
```bash
# Start Laravel server
php artisan serve

# Start Vite dev server (in another terminal)
npm run dev

# Visit: http://localhost:8000
```

### **3. Create Your First CRUD Page**
```tsx
// resources/js/pages/products/index.tsx
import { BaseCrudPage } from '@/base-components'
import { ProductForm } from './product-form'

interface Product {
  id: number
  name: string
  price: number
  created_at: string
}

export default function ProductsIndex({ products }: { products: any }) {
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'price', label: 'Price', sortable: true, type: 'currency' },
    { key: 'created_at', label: 'Created', sortable: true, type: 'date' }
  ]

  return (
    <BaseCrudPage<Product>
      title="Products"
      description="Manage your product inventory"
      data={products}
      columns={columns}
      createForm={<ProductForm />}
      editForm={(product) => <ProductForm product={product} />}
      resourceName="products"
      searchPlaceholder="Search products..."
    />
  )
}
```

### **4. Create Your Dashboard**
```tsx
// resources/js/pages/dashboard.tsx
import { BaseDashboard } from '@/base-components'
import { Users, Package, DollarSign } from 'lucide-react'

export default function Dashboard({ stats, chartData }: any) {
  return (
    <BaseDashboard
      title="Dashboard"
      description="Overview of your business"
      stats={[
        {
          label: "Total Users",
          value: stats.users,
          trend: { value: 12, direction: "up" },
          icon: <Users className="h-4 w-4" />
        },
        {
          label: "Products",
          value: stats.products,
          icon: <Package className="h-4 w-4" />
        },
        {
          label: "Revenue",
          value: stats.revenue,
          trend: { value: 8.2, direction: "up" },
          icon: <DollarSign className="h-4 w-4" />,
          color: "success"
        }
      ]}
      charts={[
        {
          title: "Sales Over Time",
          component: <SalesChart data={chartData.sales} />,
          span: 2
        }
      ]}
      quickActions={[
        {
          label: "Add Product",
          icon: <Package className="h-4 w-4" />,
          href: "/products/create"
        }
      ]}
    />
  )
}
```

## 🎨 **Customization**

### **Theming**
The template uses Tailwind CSS with CSS variables for theming:

```css
/* resources/css/app.css */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  /* ... */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... */
}
```

### **Adding New Base Components**
```tsx
// base-components/base-analytics-page.tsx
export function BaseAnalyticsPage({
  title,
  dateRange,
  metrics,
  charts
}: BaseAnalyticsPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} />
      {/* Your analytics layout */}
    </div>
  )
}
```

### **Custom Layouts**
```tsx
// layouts/custom-layout.tsx
import { AppShell } from '@/components/app-shell'

export default function CustomLayout({ children }: PropsWithChildren) {
  return (
    <AppShell variant="custom">
      {/* Your custom layout */}
      {children}
    </AppShell>
  )
}
```

## 📦 **Available Base Components**

### **Page Templates**
- `BaseCrudPage` - Complete CRUD interface with data table, forms, and actions
- `BaseDashboard` - Dashboard with stats, charts, and quick actions
- `BaseSettingsPage` - Settings page with tabbed navigation
- `PageHeader` - Consistent page headers with actions and breadcrumbs

### **Form Components**
- `BaseForm` - Inertia.js integrated form container
- `FormField` - Input field with validation and error handling
- `FormSelect` - Select dropdown with options
- `FormTextarea` - Textarea with auto-resize
- `FormCheckbox` - Checkbox with proper styling
- `MultiSelect` - Multi-select component with search

### **Data Components**
- `ServerSideDataTable` - Advanced data table with server-side operations
- `ExportButton` - Data export functionality (Excel, PDF)

### **Notification System**
- `NotificationProvider` - Context provider for notifications
- `useNotifications` - Hook for showing toast messages
- `AlertBanner` - Page-level alert banners
- `LoadingState` - Loading indicators
- `EmptyState` - Empty state placeholders
- `ErrorState` - Error state handling

## 🔧 **Configuration**

### **Environment Variables**
```env
# .env
APP_NAME="Your App Name"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Add your custom variables
CUSTOM_API_URL=https://api.example.com
CUSTOM_SECRET_KEY=your-secret-key
```

### **Inertia Configuration**
```php
// config/inertia.php
return [
    'ssr' => [
        'enabled' => env('INERTIA_SSR_ENABLED', false),
        'url' => env('INERTIA_SSR_URL', 'http://127.0.0.1:13714'),
    ],
];
```

### **TypeScript Configuration**
```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./resources/js/*"],
      "@/base-components": ["./resources/js/base-components"],
      "@/components/*": ["./resources/js/components/*"]
    }
  }
}
```

## 🧪 **Testing**

### **Backend Tests (Pest)**
```php
// tests/Feature/ProductTest.php
it('can create a product', function () {
    $data = [
        'name' => 'Test Product',
        'price' => 99.99,
    ];

    $response = $this->post('/products', $data);
    
    $response->assertStatus(201);
    $this->assertDatabaseHas('products', $data);
});
```

### **Frontend Tests (Vitest)**
```typescript
// resources/js/tests/components/base-form.test.tsx
import { render, screen } from '@testing-library/react'
import { BaseForm } from '@/base-components'

test('renders form with validation', () => {
  render(
    <BaseForm onSubmit={jest.fn()}>
      <FormField name="email" type="email" required />
    </BaseForm>
  )
  
  expect(screen.getByRole('textbox')).toBeInTheDocument()
})
```

## 🚀 **Deployment**

### **Production Build**
```bash
# Build assets
npm run build

# Optimize Laravel
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run migrations
php artisan migrate --force
```

### **Docker Deployment**
```dockerfile
# Dockerfile
FROM php:8.2-fpm

# Install dependencies
RUN apt-get update && apt-get install -y \
    git \
    npm \
    nodejs

# Copy application
COPY . /var/www/html
WORKDIR /var/www/html

# Install dependencies
RUN composer install --no-dev --optimize-autoloader
RUN npm ci && npm run build

# Set permissions
RUN chown -R www-data:www-data storage bootstrap/cache
```

## 📚 **Documentation**

- [Base Components Architecture](./resources/js/base-components/ARCHITECTURE.md)
- [Form Component Guide](./resources/js/base-components/README.md)
- [API Documentation](./docs/api.md)
- [Deployment Guide](./docs/deployment.md)

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### **Code Standards**
- Use TypeScript for all new React components
- Follow PSR-12 standards for PHP code
- Include tests for new features
- Update documentation for API changes

## 🛠️ **Built With**

### **Backend**
- [Laravel 12](https://laravel.com/) - PHP Framework
- [Inertia.js](https://inertiajs.com/) - Modern monolith approach
- [Spatie Laravel Permission](https://spatie.be/docs/laravel-permission) - Role and permission management
- [Laravel Excel](https://laravel-excel.com/) - Excel export functionality
- [Pest](https://pestphp.com/) - Testing framework

### **Frontend**
- [React 18](https://reactjs.org/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Radix UI](https://www.radix-ui.com/) - Headless UI components
- [Lucide React](https://lucide.dev/) - Icon library

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- Laravel team for the amazing framework
- Radix UI team for accessible components
- shadcn for the beautiful UI components
- Tailwind CSS team for the utility-first approach
- Inertia.js team for the modern monolith concept

---

**Happy Coding! 🎉**

Built with ❤️ for the Laravel community.
