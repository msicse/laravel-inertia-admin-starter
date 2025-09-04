import { ServerSideDataTable } from '@/base-components/base-data-table';
import { PageHeader } from '@/base-components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem, DataTableColumn, Role } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Edit, Eye, Plus, Shield, Trash2, Users, Key, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface PaginatedRoles {
    data: Role[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface RolesPageProps {
    roles: PaginatedRoles;
    stats: {
        total: number;
        with_users: number;
        with_permissions: number;
        empty: number;
    };
    queryParams: {
        search?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
        per_page?: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Roles', href: '/roles' },
];

export default function RolesIndex({ roles, stats, queryParams }: RolesPageProps) {
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        role: Role | null;
    }>({
        open: false,
        role: null,
    });

    const handleDelete = (role: Role, force = false) => {
        const route_name = force ? 'roles.force-destroy' : 'roles.destroy';
        router.delete(route(route_name, role.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteDialog({ open: false, role: null });
            },
        });
    };

    const openDeleteDialog = (role: Role) => {
        setDeleteDialog({ open: true, role });
    };

    // Define table columns
    const columns: DataTableColumn<Role>[] = [
        {
            key: 'id',
            label: 'ID',
            sortable: true,
            className: 'w-16',
        },
        {
            key: 'name',
            label: 'Role Name',
            sortable: true,
            render: (value) => (
                <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span className="font-medium capitalize">{value}</span>
                </div>
            ),
        },
        {
            key: 'guard_name',
            label: 'Guard',
            sortable: true,
            render: (value) => (
                <Badge variant="outline" className="font-mono">
                    {value}
                </Badge>
            ),
        },
        {
            key: 'permissions_count',
            label: 'Permissions',
            sortable: false,
            render: (_, row) => (
                <div className="flex items-center space-x-1">
                    <Key className="h-3 w-3 text-gray-400" />
                    <span className="text-sm">
                        {row.permissions?.length || 0} permissions
                    </span>
                </div>
            ),
        },
        {
            key: 'users_count',
            label: 'Users',
            sortable: false,
            render: (_, row) => (
                <div className="flex items-center space-x-1">
                    <Users className="h-3 w-3 text-gray-400" />
                    <span className="text-sm">
                        {row.users?.length || 0} users
                    </span>
                </div>
            ),
        },
        {
            key: 'created_at',
            label: 'Created',
            sortable: true,
            render: (value) =>
                new Date(value).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                }),
            className: 'text-muted-foreground',
        },
        {
            key: 'actions' as keyof Role,
            label: 'Actions',
            render: (_, row) => (
                <div className="flex items-center space-x-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            router.visit(route('roles.show', row.id));
                        }}
                        title="View role"
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            router.visit(route('roles.edit', row.id));
                        }}
                        title="Edit role"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            openDeleteDialog(row);
                        }}
                        title="Delete role"
                        className="text-destructive hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    const handleRowClick = (role: Role) => {
        router.visit(route('roles.show', role.id));
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Roles" />

            <div className="space-y-6">
                <PageHeader
                    title="Roles"
                    description="Manage user roles and their permissions."
                    actions={[
                        {
                            label: 'Create Role',
                            icon: <Plus className="mr-2 h-4 w-4" />,
                            href: route('roles.create'),
                        },
                    ]}
                    stats={[
                        {
                            label: 'Total Roles',
                            value: stats.total,
                        },
                        {
                            label: 'With Users',
                            value: stats.with_users,
                        },
                        {
                            label: 'With Permissions',
                            value: stats.with_permissions,
                        },
                        {
                            label: 'Empty Roles',
                            value: stats.empty,
                        },
                    ]}
                />

                {/* Data Table */}
                <ServerSideDataTable
                    data={roles}
                    columns={columns}
                    queryParams={queryParams}
                    filterOptions={{}}
                    filters={[]}
                    searchPlaceholder="Search roles..."
                    exportable={false}
                    onRowClick={handleRowClick}
                    emptyMessage="No roles found. Create your first role to get started."
                />

                {/* Delete Confirmation Dialog */}
                <Dialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, role: null })}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="flex items-center space-x-2">
                                <AlertTriangle className="h-5 w-5 text-destructive" />
                                <span>Delete Role</span>
                            </DialogTitle>
                            <DialogDescription>
                                {deleteDialog.role && (
                                    <div className="space-y-3">
                                        <p>
                                            Are you sure you want to delete the role <strong>"{deleteDialog.role.name}"</strong>?
                                        </p>

                                        {(deleteDialog.role.users_count || 0) > 0 && (
                                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <Users className="h-4 w-4 text-yellow-600" />
                                                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                                        Warning: This role has {deleteDialog.role.users_count} user(s) assigned
                                                    </span>
                                                </div>
                                                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                                    You have two options:
                                                </p>
                                                <ul className="text-sm text-yellow-700 dark:text-yellow-300 mt-1 ml-4 list-disc">
                                                    <li>Cancel and manually reassign users to other roles first</li>
                                                    <li>Force delete to automatically remove this role from all users</li>
                                                </ul>
                                            </div>
                                        )}

                                        {(deleteDialog.role.permissions_count || 0) > 0 && (
                                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                                                <div className="flex items-center space-x-2">
                                                    <Key className="h-4 w-4 text-blue-600" />
                                                    <span className="text-sm text-blue-800 dark:text-blue-200">
                                                        This role has {deleteDialog.role.permissions_count} permission(s) assigned
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setDeleteDialog({ open: false, role: null })}
                            >
                                Cancel
                            </Button>
                            {deleteDialog.role && (deleteDialog.role.users_count || 0) > 0 && (
                                <Button
                                    variant="destructive"
                                    onClick={() => deleteDialog.role && handleDelete(deleteDialog.role, true)}
                                >
                                    Force Delete & Revoke Users
                                </Button>
                            )}
                            <Button
                                variant="destructive"
                                onClick={() => deleteDialog.role && handleDelete(deleteDialog.role, false)}
                            >
                                {(deleteDialog.role?.users_count || 0) > 0 ? 'Try Delete' : 'Delete Role'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppSidebarLayout>
    );
}
