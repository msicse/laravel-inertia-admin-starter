import { BaseForm, FormField, FormSelect } from '@/base-components/base-form';
import { PageHeader } from '@/base-components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { BreadcrumbItem, Permission, Role } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft, Edit, Shield, Key, Search, X, CheckCircle2, Circle } from 'lucide-react';
import { useState, useMemo } from 'react';

interface EditRoleProps {
    role: Role;
    permissions: Permission[];
}

type RoleForm = {
    name: string;
    guard_name: string;
    permissions: number[];
};

const breadcrumbs = (role: Role): BreadcrumbItem[] => [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Roles', href: '/roles' },
    { title: `Edit ${role.name}`, href: '#' },
];

export default function EditRole({ role, permissions }: EditRoleProps) {
    const [searchTerm, setSearchTerm] = useState('');

    const { data, setData, put, processing, errors } = useForm<RoleForm>({
        name: role.name,
        guard_name: role.guard_name,
        permissions: role.permissions?.map(p => p.id) || [],
    });

    // Filter permissions based on search term
    const filteredPermissions = useMemo(() => {
        if (!searchTerm.trim()) return permissions;
        return permissions.filter(permission =>
            permission.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [permissions, searchTerm]);

    // Group filtered permissions by category
    const groupedPermissions = useMemo(() => {
        return filteredPermissions.reduce((groups, permission) => {
            const category = permission.name.split(' ').slice(1).join(' ') || 'general';
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(permission);
            return groups;
        }, {} as Record<string, Permission[]>);
    }, [filteredPermissions]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('roles.update', role.id));
    };

    const handlePermissionChange = (permissionId: number, checked: boolean) => {
        if (checked) {
            setData('permissions', [...data.permissions, permissionId]);
        } else {
            setData('permissions', data.permissions.filter(id => id !== permissionId));
        }
    };

    const selectAll = () => {
        const allFilteredIds = filteredPermissions.map(p => p.id);
        setData('permissions', allFilteredIds);
    };

    const deselectAll = () => {
        setData('permissions', []);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs(role)}>
            <Head title={`Edit ${role.name}`} />

            <div className="space-y-6">
                <PageHeader
                    title={`Edit Role: ${role.name}`}
                    description="Update role information and permissions."
                    actions={[
                        {
                            label: 'Back to Roles',
                            icon: <ArrowLeft className="mr-2 h-4 w-4" />,
                            href: route('roles.index'),
                            variant: 'outline',
                        },
                    ]}
                />

                <div className="max-w-6xl">
                    <BaseForm onSubmit={submit}>
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                            {/* Compact Role Information */}
                            <Card className="lg:col-span-1">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg flex items-center space-x-2">
                                        <Shield className="h-4 w-4 text-blue-600" />
                                        <span>Role Info</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FormField
                                        label="Role Name"
                                        name="name"
                                        value={data.name}
                                        onChange={(value) => setData('name', value)}
                                        error={errors.name}
                                        placeholder="e.g., Manager"
                                        required
                                    />

                                    <FormSelect
                                        label="Guard"
                                        name="guard_name"
                                        value={data.guard_name}
                                        onChange={(value) => setData('guard_name', value)}
                                        error={errors.guard_name}
                                        options={[
                                            { label: 'Web', value: 'web' },
                                            { label: 'API', value: 'api' },
                                        ]}
                                        required
                                    />

                                    {/* Compact Statistics */}
                                    <div className="pt-3 border-t space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Users</span>
                                            <Badge variant="secondary">
                                                {role.users_count || 0}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Selected</span>
                                            <Badge variant="secondary">
                                                {data.permissions.length}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Available</span>
                                            <Badge variant="outline">
                                                {filteredPermissions.length}
                                            </Badge>
                                        </div>

                                        {data.permissions.length > 0 && (
                                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                <div
                                                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                                    style={{ width: `${(data.permissions.length / permissions.length) * 100}%` }}
                                                ></div>
                                            </div>
                                        )}

                                        <div className="text-xs text-muted-foreground pt-2">
                                            Created: {new Date(role.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Permissions Assignment */}
                            <Card className="lg:col-span-3">
                                <CardHeader className="pb-3">
                                    <div className="flex flex-col space-y-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-lg flex items-center space-x-2">
                                                <Key className="h-4 w-4 text-green-600" />
                                                <span>Permissions</span>
                                            </CardTitle>

                                            <div className="flex items-center space-x-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={selectAll}
                                                    className="text-xs"
                                                >
                                                    <CheckCircle2 className="h-4 w-4 mr-1" />
                                                    Select All
                                                </Button>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={deselectAll}
                                                    className="text-xs"
                                                >
                                                    <Circle className="h-4 w-4 mr-1" />
                                                    Clear All
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Search Input */}
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <input
                                                type="text"
                                                placeholder="Search permissions..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full pl-10 pr-10 py-2 border border-input rounded-md bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                                            />
                                            {searchTerm && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSearchTerm('')}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                        {Object.entries(groupedPermissions).map(([category, categoryPermissions]) => {
                                            // Filter permissions in this category based on search
                                            const filteredCategoryPermissions = categoryPermissions.filter(permission =>
                                                permission.name.toLowerCase().includes(searchTerm.toLowerCase())
                                            );

                                            // Skip category if no permissions match search
                                            if (filteredCategoryPermissions.length === 0) return null;

                                            const selectedInCategory = filteredCategoryPermissions.filter(p => data.permissions.includes(p.id)).length;
                                            const totalInCategory = filteredCategoryPermissions.length;
                                            const isAllSelected = selectedInCategory === totalInCategory;
                                            const isPartialSelected = selectedInCategory > 0 && selectedInCategory < totalInCategory;

                                            return (
                                                <div key={category} className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-2">
                                                            <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 capitalize">
                                                                {category}
                                                            </h4>
                                                            <Badge
                                                                variant={isAllSelected ? "default" : isPartialSelected ? "secondary" : "outline"}
                                                                className="text-xs"
                                                            >
                                                                {selectedInCategory}/{totalInCategory}
                                                            </Badge>
                                                        </div>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                if (isAllSelected) {
                                                                    // Deselect all in this category
                                                                    const categoryIds = filteredCategoryPermissions.map(p => p.id);
                                                                    setData('permissions', data.permissions.filter(id => !categoryIds.includes(id)));
                                                                } else {
                                                                    // Select all in this category
                                                                    const categoryIds = filteredCategoryPermissions.map(p => p.id);
                                                                    const newPermissions = [...new Set([...data.permissions, ...categoryIds])];
                                                                    setData('permissions', newPermissions);
                                                                }
                                                            }}
                                                            className="text-xs h-6 px-2"
                                                        >
                                                            {isAllSelected ? 'Clear' : 'All'}
                                                        </Button>
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                        {filteredCategoryPermissions.map((permission) => {
                                                            const isSelected = data.permissions.includes(permission.id);
                                                            return (
                                                                <div
                                                                    key={permission.id}
                                                                    className={`flex items-center space-x-2 p-2 rounded border transition-all duration-200 hover:shadow-sm ${
                                                                        isSelected
                                                                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                                                                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        id={`permission-${permission.id}`}
                                                                        checked={isSelected}
                                                                        onCheckedChange={(checked) =>
                                                                            handlePermissionChange(permission.id, checked as boolean)
                                                                        }
                                                                    />
                                                                    <label
                                                                        htmlFor={`permission-${permission.id}`}
                                                                        className={`text-sm leading-none cursor-pointer flex-1 ${
                                                                            isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'
                                                                        }`}
                                                                    >
                                                                        {permission.name}
                                                                    </label>
                                                                    {isSelected && (
                                                                        <CheckCircle2 className="h-3 w-3 text-blue-600" />
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {/* No results message */}
                                        {searchTerm && Object.entries(groupedPermissions).every(([, categoryPermissions]) =>
                                            categoryPermissions.filter(permission =>
                                                permission.name.toLowerCase().includes(searchTerm.toLowerCase())
                                            ).length === 0
                                        ) && (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p>No permissions found matching "{searchTerm}"</p>
                                            </div>
                                        )}

                                    {errors.permissions && (
                                        <div className="mt-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <p className="text-sm text-red-600 dark:text-red-400">{errors.permissions}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Enhanced Submit Section */}
                        <div className="border-t pt-6 mt-8">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-muted-foreground">
                                    {data.permissions.length > 0 ? (
                                        <span className="flex items-center space-x-2">
                                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                                            <span>Ready to update role with {data.permissions.length} permission{data.permissions.length !== 1 ? 's' : ''}</span>
                                        </span>
                                    ) : (
                                        <span className="text-yellow-600">⚠️ No permissions selected</span>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => window.history.back()}
                                        disabled={processing}
                                        className="min-w-20"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={processing || !data.name.trim()}
                                        className="min-w-32 bg-blue-600 hover:bg-blue-700"
                                    >
                                        {processing ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                Updating...
                                            </>
                                        ) : (
                                            <>
                                                <Edit className="h-4 w-4 mr-2" />
                                                Update Role
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </BaseForm>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
