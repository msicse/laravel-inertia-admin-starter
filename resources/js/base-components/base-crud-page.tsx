import * as React from "react"
import { Head, router } from "@inertiajs/react"
import { PageHeader } from "./page-header"
import { ServerSideDataTable } from "./base-data-table"
import { BaseForm } from "./base-form"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { Plus, Edit, Trash2 } from "lucide-react"
import { DataTableColumn } from "@/types"
import { cn } from "@/lib/utils"

/**
 * Base CRUD Page Component
 *
 * A comprehensive component that provides a complete CRUD interface with:
 * - Data table with server-side pagination, sorting, and filtering
 * - Create/Edit modal/sheet forms
 * - Delete confirmation
 * - Export functionality
 * - Responsive design
 *
 * @example
 * <BaseCrudPage
 *   title="Users"
 *   description="Manage system users"
 *   data={users}
 *   columns={userColumns}
 *   createForm={<UserForm />}
 *   editForm={(item) => <UserForm user={item} />}
 *   resourceName="users"
 *   searchPlaceholder="Search users..."
 * />
 */

interface BaseCrudPageProps<T = any> {
  // Page Meta
  title: string
  description?: string

  // Data Table
  data: {
    data: T[]
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
  columns: DataTableColumn<T>[]
  queryParams?: Record<string, any>

  // Forms
  createForm?: React.ReactNode
  editForm?: (item: T) => React.ReactNode

  // Configuration
  resourceName: string
  searchPlaceholder?: string
  canCreate?: boolean
  canEdit?: boolean
  canDelete?: boolean
  canExport?: boolean

  // Custom Actions
  actions?: Array<{
    label: string
    icon?: React.ReactNode
    onClick?: () => void
    href?: string
    variant?: "default" | "secondary" | "outline" | "ghost"
  }>

  // Bulk Actions
  bulkActions?: Array<{
    label: string
    icon?: React.ReactNode
    onClick: (selectedIds: string[]) => void
    variant?: "default" | "secondary" | "destructive"
  }>

  // Customization
  className?: string
  headerClassName?: string
  tableClassName?: string
}

export function BaseCrudPage<T extends { id: string | number }>({
  title,
  description,
  data,
  columns,
  queryParams,
  createForm,
  editForm,
  resourceName,
  searchPlaceholder = `Search ${title.toLowerCase()}...`,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canExport = true,
  actions = [],
  bulkActions = [],
  className,
  headerClassName,
  tableClassName,
}: BaseCrudPageProps<T>) {
  const isMobile = useIsMobile()
  const [selectedItems, setSelectedItems] = React.useState<string[]>([])
  const [createModalOpen, setCreateModalOpen] = React.useState(false)
  const [editModalOpen, setEditModalOpen] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<T | null>(null)

  // Add action columns to the table
  const enhancedColumns: DataTableColumn<T>[] = React.useMemo(() => {
    const actionColumn: DataTableColumn<T> = {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (item) => (
        <div className="flex items-center gap-2">
          {canEdit && editForm && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditingItem(item)
                setEditModalOpen(true)
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          {canDelete && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDelete(item.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      )
    }

    return [...columns, actionColumn]
  }, [columns, canEdit, canDelete, editForm])

  const handleDelete = (id: string | number) => {
    if (confirm("Are you sure you want to delete this item?")) {
      router.delete(route(`${resourceName}.destroy`, id))
    }
  }

  const handleBulkAction = (action: typeof bulkActions[0]) => {
    if (selectedItems.length === 0) {
      alert("Please select items first")
      return
    }
    action.onClick(selectedItems)
  }

  // Page actions for header
  const pageActions = [
    ...(canCreate && createForm ? [{
      label: `Add ${title.slice(0, -1)}`,
      icon: <Plus className="mr-2 h-4 w-4" />,
      onClick: () => setCreateModalOpen(true)
    }] : []),
    ...actions
  ]

  // Stats for header (optional)
  const stats = [
    { label: `Total ${title}`, value: data.total },
    { label: "This Page", value: data.data.length }
  ]

  const FormWrapper = ({ children, open, onOpenChange }: {
    children: React.ReactNode
    open: boolean
    onOpenChange: (open: boolean) => void
  }) => {
    if (isMobile) {
      return (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>
                {editingItem ? `Edit ${title.slice(0, -1)}` : `Create ${title.slice(0, -1)}`}
              </SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              {children}
            </div>
          </SheetContent>
        </Sheet>
      )
    }

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? `Edit ${title.slice(0, -1)}` : `Create ${title.slice(0, -1)}`}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6">
            {children}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      <Head title={title} />

      <PageHeader
        title={title}
        description={description}
        actions={pageActions}
        stats={stats}
        className={headerClassName}
      />

      {bulkActions.length > 0 && selectedItems.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
          <span className="text-sm text-muted-foreground">
            {selectedItems.length} item(s) selected
          </span>
          {bulkActions.map((action, index) => (
            <Button
              key={index}
              size="sm"
              variant={action.variant || "secondary"}
              onClick={() => handleBulkAction(action)}
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      )}

      <ServerSideDataTable
        data={data}
        columns={enhancedColumns}
        queryParams={queryParams}
        searchPlaceholder={searchPlaceholder}
        selectable={bulkActions.length > 0}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        exportable={canExport}
        exportUrl={route(`${resourceName}.export`)}
        className={tableClassName}
      />

      {/* Create Modal/Sheet */}
      {createForm && (
        <FormWrapper
          open={createModalOpen}
          onOpenChange={setCreateModalOpen}
        >
          {createForm}
        </FormWrapper>
      )}

      {/* Edit Modal/Sheet */}
      {editForm && editingItem && (
        <FormWrapper
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open)
            if (!open) setEditingItem(null)
          }}
        >
          {editForm(editingItem)}
        </FormWrapper>
      )}
    </div>
  )
}

/**
 * Hook for managing CRUD page state
 */
export function useCrudPage(resourceName: string) {
  const [isCreating, setIsCreating] = React.useState(false)
  const [isEditing, setIsEditing] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<any>(null)

  const openCreateModal = () => setIsCreating(true)
  const closeCreateModal = () => setIsCreating(false)

  const openEditModal = (item: any) => {
    setEditingItem(item)
    setIsEditing(true)
  }

  const closeEditModal = () => {
    setIsEditing(false)
    setEditingItem(null)
  }

  const deleteItem = (id: string | number) => {
    if (confirm("Are you sure you want to delete this item?")) {
      router.delete(route(`${resourceName}.destroy`, id))
    }
  }

  return {
    isCreating,
    isEditing,
    editingItem,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    deleteItem
  }
}
