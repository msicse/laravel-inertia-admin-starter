/**
 * Base Components Library
 *
 * A comprehensive collection of reusable React components designed
 * for Laravel + Inertia.js applications.
 *
 * @author Laravel Starter Template
 * @version 1.0.0
 */

// Page Templates
export { BaseCrudPage, useCrudPage } from './base-crud-page'
export { BaseDashboard, DashboardStatCard } from './base-dashboard'
export { BaseSettingsPage, SettingsSectionCard, SettingsFieldGroup, useSettingsPage } from './base-settings-page'
export { PageHeader } from './page-header'

// Form Components
export {
  BaseForm,
  FormField,
  FormSelect,
  FormTextarea,
  FormCheckbox,
  FormActions,
  validationRules,
  type ValidationRule
} from './base-form'

export { MultiSelect } from './base-multi-select'

// Data Components
export { ServerSideDataTable } from './base-data-table'
export { ExportButton } from './base-export-button'

// Notification System
export {
  NotificationProvider,
  useNotifications,
  AlertBanner,
  LoadingState,
  EmptyState,
  ErrorState
} from './base-notifications'

// Types
export type { DataTableColumn, ColumnFilter } from '@/types'

/**
 * Base Component Design Principles:
 *
 * 1. **Inertia-First**: All components work seamlessly with Inertia.js
 * 2. **Type Safety**: Full TypeScript support with proper type definitions
 * 3. **Accessibility**: WCAG 2.1 compliant components
 * 4. **Responsive**: Mobile-first responsive design
 * 5. **Customizable**: Extensive props for customization
 * 6. **Consistent**: Unified design language
 *
 * @example
 * // Quick CRUD page setup
 * import { BaseCrudPage } from '@/base-components'
 *
 * export default function UsersPage({ users }) {
 *   return (
 *     <BaseCrudPage
 *       title="Users"
 *       data={users}
 *       columns={columns}
 *       resourceName="users"
 *     />
 *   )
 * }
 *
 * @example
 * // Dashboard with stats and charts
 * import { BaseDashboard } from '@/base-components'
 *
 * export default function DashboardPage({ stats }) {
 *   return (
 *     <BaseDashboard
 *       title="Dashboard"
 *       stats={stats}
 *       charts={charts}
 *       quickActions={actions}
 *     />
 *   )
 * }
 *
 * @see ./ARCHITECTURE.md for detailed documentation
 */
