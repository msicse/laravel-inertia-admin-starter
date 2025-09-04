# 🏗️ Module Building Guide

A comprehensive guide for building new modules in this Laravel + React + Inertia.js system.

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Prerequisites](#prerequisites)
- [Step-by-Step Module Creation](#step-by-step-module-creation)
- [Backend Implementation](#backend-implementation)
- [Frontend Implementation](#frontend-implementation)
- [Advanced Patterns](#advanced-patterns)
- [Testing](#testing)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## 📖 Overview

This system follows a modern full-stack architecture with:
- **Backend**: Laravel 12 with API resources and validation
- **Frontend**: React 18 + TypeScript + Inertia.js
- **UI**: Radix UI + shadcn/ui + Tailwind CSS
- **State**: Inertia.js for server-client state synchronization
- **Components**: Reusable base components for rapid development

## 🏛️ System Architecture

```
📁 Module Structure
├── 🔧 Backend (Laravel)
│   ├── Controllers/         # HTTP request handling
│   ├── Models/             # Database models & relationships
│   ├── Requests/           # Form validation rules
│   ├── Migrations/         # Database schema
│   ├── Seeders/           # Sample data
│   └── Routes/            # URL routing
│
└── 🎨 Frontend (React + TypeScript)
    ├── pages/             # Full page components
    ├── components/        # Reusable UI components
    ├── types/            # TypeScript interfaces
    └── hooks/            # Custom React hooks
```

## ✅ Prerequisites

### Required Tools
- **PHP** 8.2+
- **Node.js** 18+
- **Composer** 2.x
- **NPM** or **Yarn**

### Required Knowledge
- Laravel (Models, Controllers, Validation, Eloquent)
- React (Components, Hooks, TypeScript)
- Inertia.js (Server-side rendering, forms)
- Tailwind CSS

## 🚀 Step-by-Step Module Creation

Let's build a **Products** module as an example.

### 1️⃣ Planning Phase

#### Define Your Module Requirements
```markdown
📋 Products Module Requirements:
- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ Search and filtering
- ✅ Image upload
- ✅ Category association
- ✅ Stock management
- ✅ Price tracking
- ✅ Export functionality
```

#### Database Schema Design
```sql
-- Products table structure
CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sku VARCHAR(100) UNIQUE,
    price DECIMAL(10,2),
    stock_quantity INTEGER DEFAULT 0,
    category_id BIGINT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    INDEX idx_category (category_id),
    INDEX idx_sku (sku),
    INDEX idx_active (is_active)
);
```

### 2️⃣ Backend Implementation

#### Step 1: Create Migration
```bash
php artisan make:migration create_products_table
```

```php
<?php
// database/migrations/2025_01_01_000000_create_products_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('sku', 100)->unique();
            $table->decimal('price', 10, 2);
            $table->integer('stock_quantity')->default(0);
            $table->foreignId('category_id')->nullable()->constrained()->onDelete('set null');
            $table->string('image_url', 500)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category_id', 'is_active']);
            $table->index('sku');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
```

#### Step 2: Create Model
```bash
php artisan make:model Product
```

```php
<?php
// app/Models/Product.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'sku',
        'price',
        'stock_quantity',
        'category_id',
        'image_url',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'stock_quantity' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeInStock($query)
    {
        return $query->where('stock_quantity', '>', 0);
    }

    // Accessors
    public function getFormattedPriceAttribute(): string
    {
        return '$' . number_format($this->price, 2);
    }

    public function getStockStatusAttribute(): string
    {
        if ($this->stock_quantity <= 0) return 'out_of_stock';
        if ($this->stock_quantity < 10) return 'low_stock';
        return 'in_stock';
    }
}
```

#### Step 3: Create Request Validation Classes
```bash
php artisan make:request ProductIndexRequest
php artisan make:request ProductStoreRequest
php artisan make:request ProductUpdateRequest
```

```php
<?php
// app/Http/Requests/ProductIndexRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => 'nullable|string|max:255',
            'sort' => 'nullable|string|in:id,name,sku,price,stock_quantity,created_at',
            'direction' => 'nullable|string|in:asc,desc',
            'per_page' => 'nullable|integer|min:5|max:100',
            'filters' => 'nullable|array',
            'filters.category' => 'nullable|array',
            'filters.category.*' => 'integer|exists:categories,id',
            'filters.stock_status' => 'nullable|array',
            'filters.stock_status.*' => 'string|in:in_stock,low_stock,out_of_stock',
            'filters.is_active' => 'nullable|array',
            'filters.is_active.*' => 'boolean',
        ];
    }

    public function validated($key = null, $default = null)
    {
        $validated = parent::validated();

        // Set defaults
        return array_merge([
            'search' => '',
            'sort' => 'id',
            'direction' => 'desc',
            'per_page' => 15,
            'filters' => [],
        ], $validated);
    }
}
```

```php
<?php
// app/Http/Requests/ProductStoreRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Add authorization logic if needed
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'sku' => 'required|string|max:100|unique:products,sku',
            'price' => 'required|numeric|min:0|max:999999.99',
            'stock_quantity' => 'required|integer|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'image_url' => 'nullable|url|max:500',
            'is_active' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Product name is required.',
            'sku.unique' => 'This SKU is already taken.',
            'price.required' => 'Product price is required.',
            'stock_quantity.required' => 'Stock quantity is required.',
        ];
    }
}
```

```php
<?php
// app/Http/Requests/ProductUpdateRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $productId = $this->route('product')->id;

        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'sku' => [
                'required',
                'string',
                'max:100',
                Rule::unique('products')->ignore($productId)
            ],
            'price' => 'required|numeric|min:0|max:999999.99',
            'stock_quantity' => 'required|integer|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'image_url' => 'nullable|url|max:500',
            'is_active' => 'boolean',
        ];
    }
}
```

#### Step 4: Create Controller
```bash
php artisan make:controller ProductController --resource
```

```php
<?php
// app/Http/Controllers/ProductController.php

namespace App\Http\Controllers;

use App\Http\Requests\ProductIndexRequest;
use App\Http\Requests\ProductStoreRequest;
use App\Http\Requests\ProductUpdateRequest;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of products with search, filters, and pagination.
     */
    public function index(ProductIndexRequest $request)
    {
        $validated = $request->validated();

        $query = Product::with(['category'])
            ->select(['id', 'name', 'sku', 'price', 'stock_quantity', 'category_id', 'is_active', 'created_at']);

        // Apply search
        if (!empty($validated['search'])) {
            $search = $validated['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Apply filters
        if (!empty($validated['filters'])) {
            $filters = $validated['filters'];

            if (!empty($filters['category'])) {
                $query->whereIn('category_id', $filters['category']);
            }

            if (!empty($filters['stock_status'])) {
                $query->where(function ($q) use ($filters) {
                    foreach ($filters['stock_status'] as $status) {
                        switch ($status) {
                            case 'out_of_stock':
                                $q->orWhere('stock_quantity', '<=', 0);
                                break;
                            case 'low_stock':
                                $q->orWhereBetween('stock_quantity', [1, 9]);
                                break;
                            case 'in_stock':
                                $q->orWhere('stock_quantity', '>=', 10);
                                break;
                        }
                    }
                });
            }

            if (isset($filters['is_active'])) {
                $query->whereIn('is_active', $filters['is_active']);
            }
        }

        // Apply sorting
        $query->orderBy($validated['sort'], $validated['direction']);

        // Paginate results
        $products = $query->paginate($validated['per_page'])
            ->withQueryString();

        // Get filter options
        $categories = Category::select(['id', 'name'])->orderBy('name')->get();

        return Inertia::render('products/index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $validated['search'],
                'sort' => $validated['sort'],
                'direction' => $validated['direction'],
                'per_page' => $validated['per_page'],
                'applied_filters' => $validated['filters'],
            ],
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create()
    {
        $categories = Category::select(['id', 'name'])
            ->orderBy('name')
            ->get();

        return Inertia::render('products/create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created product.
     */
    public function store(ProductStoreRequest $request)
    {
        $validated = $request->validated();

        $product = Product::create($validated);

        return redirect()
            ->route('products.index')
            ->with('success', 'Product created successfully!');
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product)
    {
        $product->load(['category']);

        return Inertia::render('products/show', [
            'product' => $product,
        ]);
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(Product $product)
    {
        $categories = Category::select(['id', 'name'])
            ->orderBy('name')
            ->get();

        return Inertia::render('products/edit', [
            'product' => $product,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified product.
     */
    public function update(ProductUpdateRequest $request, Product $product)
    {
        $validated = $request->validated();

        $product->update($validated);

        return redirect()
            ->route('products.index')
            ->with('success', 'Product updated successfully!');
    }

    /**
     * Remove the specified product.
     */
    public function destroy(Product $product)
    {
        $product->delete();

        return redirect()
            ->route('products.index')
            ->with('success', 'Product deleted successfully!');
    }
}
```

#### Step 5: Add Routes
```php
<?php
// routes/web.php

use App\Http\Controllers\ProductController;

Route::middleware(['auth', 'verified'])->group(function () {
    // ... existing routes ...
    
    // Product management routes
    Route::resource('products', ProductController::class);
});
```

#### Step 6: Create Factory and Seeder
```bash
php artisan make:factory ProductFactory
php artisan make:seeder ProductSeeder
```

```php
<?php
// database/factories/ProductFactory.php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => $this->faker->words(3, true),
            'description' => $this->faker->paragraph(),
            'sku' => strtoupper($this->faker->unique()->bothify('??####')),
            'price' => $this->faker->randomFloat(2, 10, 1000),
            'stock_quantity' => $this->faker->numberBetween(0, 100),
            'category_id' => Category::factory(),
            'image_url' => $this->faker->imageUrl(400, 400, 'products'),
            'is_active' => $this->faker->boolean(80), // 80% active
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock_quantity' => 0,
        ]);
    }
}
```

### 3️⃣ Frontend Implementation

#### Step 1: Create TypeScript Interfaces
```typescript
// resources/js/types/product.ts

export interface Product {
    id: number;
    name: string;
    description?: string;
    sku: string;
    price: number;
    stock_quantity: number;
    category_id?: number;
    category?: Category;
    image_url?: string;
    is_active: boolean;
    formatted_price: string;
    stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
}

export interface ProductForm {
    name: string;
    description: string;
    sku: string;
    price: string;
    stock_quantity: string;
    category_id: string;
    image_url: string;
    is_active: boolean;
}

export interface ProductFilters {
    search: string;
    sort: string;
    direction: 'asc' | 'desc';
    per_page: number;
    applied_filters: {
        category?: number[];
        stock_status?: string[];
        is_active?: boolean[];
    };
}
```

#### Step 2: Create Index Page
```typescript
// resources/js/pages/products/index.tsx

import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { PageHeader } from '@/base-components/page-header';
import { ServerSideDataTable } from '@/base-components/server-side-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Product, Category, ProductFilters } from '@/types/product';
import { PaginatedData, BreadcrumbItem } from '@/types';
import { Plus, Package, DollarSign, AlertTriangle } from 'lucide-react';

interface ProductsIndexProps {
    products: PaginatedData<Product>;
    categories: Category[];
    filters: ProductFilters;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '#' },
];

export default function ProductsIndex({ products, categories, filters }: ProductsIndexProps) {
    const [selectedProducts, setSelectedProducts] = useState<number[]>([]);

    const columns = [
        {
            key: 'name',
            label: 'Product Name',
            sortable: true,
            render: (product: Product) => (
                <div className="flex items-center space-x-3">
                    {product.image_url && (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover"
                        />
                    )}
                    <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-muted-foreground">{product.sku}</div>
                    </div>
                </div>
            ),
        },
        {
            key: 'category',
            label: 'Category',
            render: (product: Product) => (
                product.category ? (
                    <Badge variant="secondary">{product.category.name}</Badge>
                ) : (
                    <span className="text-muted-foreground">No category</span>
                )
            ),
        },
        {
            key: 'price',
            label: 'Price',
            sortable: true,
            render: (product: Product) => (
                <span className="font-mono">{product.formatted_price}</span>
            ),
        },
        {
            key: 'stock_quantity',
            label: 'Stock',
            sortable: true,
            render: (product: Product) => (
                <div className="flex items-center space-x-2">
                    <span className="font-mono">{product.stock_quantity}</span>
                    <Badge
                        variant={
                            product.stock_status === 'out_of_stock'
                                ? 'destructive'
                                : product.stock_status === 'low_stock'
                                ? 'secondary'
                                : 'success'
                        }
                    >
                        {product.stock_status.replace('_', ' ')}
                    </Badge>
                </div>
            ),
        },
        {
            key: 'is_active',
            label: 'Status',
            render: (product: Product) => (
                <Badge variant={product.is_active ? 'success' : 'secondary'}>
                    {product.is_active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            key: 'created_at',
            label: 'Created',
            sortable: true,
            type: 'date' as const,
        },
    ];

    const filterOptions = [
        {
            key: 'category',
            label: 'Category',
            type: 'multiselect' as const,
            options: categories.map(cat => ({ label: cat.name, value: cat.id.toString() })),
        },
        {
            key: 'stock_status',
            label: 'Stock Status',
            type: 'multiselect' as const,
            options: [
                { label: 'In Stock', value: 'in_stock' },
                { label: 'Low Stock', value: 'low_stock' },
                { label: 'Out of Stock', value: 'out_of_stock' },
            ],
        },
        {
            key: 'is_active',
            label: 'Status',
            type: 'multiselect' as const,
            options: [
                { label: 'Active', value: 'true' },
                { label: 'Inactive', value: 'false' },
            ],
        },
    ];

    const handleBulkDelete = () => {
        if (selectedProducts.length === 0) return;

        if (confirm(`Are you sure you want to delete ${selectedProducts.length} products?`)) {
            router.post('/products/bulk-delete', {
                ids: selectedProducts,
            }, {
                onSuccess: () => setSelectedProducts([]),
            });
        }
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="space-y-6">
                <PageHeader
                    title="Products"
                    description="Manage your product inventory, pricing, and stock levels."
                    actions={[
                        {
                            label: 'Add Product',
                            icon: <Plus className="mr-2 h-4 w-4" />,
                            href: route('products.create'),
                        },
                    ]}
                />

                <ServerSideDataTable
                    data={products}
                    columns={columns}
                    filters={filters}
                    filterOptions={filterOptions}
                    resourceName="products"
                    searchPlaceholder="Search products by name, SKU, or description..."
                    selectedItems={selectedProducts}
                    onSelectionChange={setSelectedProducts}
                    bulkActions={[
                        {
                            label: `Delete Selected (${selectedProducts.length})`,
                            onClick: handleBulkDelete,
                            variant: 'destructive',
                            disabled: selectedProducts.length === 0,
                        },
                    ]}
                />
            </div>
        </AppSidebarLayout>
    );
}
```

#### Step 3: Create Form Component
```typescript
// resources/js/pages/products/product-form.tsx

import { FormEventHandler } from 'react';
import { useForm } from '@inertiajs/react';
import { BaseForm, FormField, FormSelect, FormTextarea } from '@/base-components/base-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Product, Category, ProductForm } from '@/types/product';
import { Package, DollarSign, Hash, Image, FileText } from 'lucide-react';

interface ProductFormComponentProps {
    product?: Product;
    categories: Category[];
    onSubmit: (data: ProductForm) => void;
    processing: boolean;
}

export default function ProductFormComponent({ 
    product, 
    categories, 
    onSubmit, 
    processing 
}: ProductFormComponentProps) {
    const { data, setData, errors, clearErrors } = useForm<ProductForm>({
        name: product?.name || '',
        description: product?.description || '',
        sku: product?.sku || '',
        price: product?.price?.toString() || '',
        stock_quantity: product?.stock_quantity?.toString() || '',
        category_id: product?.category_id?.toString() || '',
        image_url: product?.image_url || '',
        is_active: product?.is_active ?? true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        onSubmit(data);
    };

    const handleFieldChange = (field: keyof ProductForm, value: any) => {
        setData(field, value);
        clearErrors(field);
    };

    return (
        <BaseForm onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Basic Information */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Package className="h-5 w-5" />
                            <span>Product Information</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            label="Product Name"
                            name="name"
                            value={data.name}
                            onChange={(value) => handleFieldChange('name', value)}
                            error={errors.name}
                            placeholder="Enter product name"
                            required
                            icon={<Package className="h-4 w-4" />}
                        />

                        <FormTextarea
                            label="Description"
                            name="description"
                            value={data.description}
                            onChange={(value) => handleFieldChange('description', value)}
                            error={errors.description}
                            placeholder="Enter product description"
                            rows={4}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                label="SKU"
                                name="sku"
                                value={data.sku}
                                onChange={(value) => handleFieldChange('sku', value)}
                                error={errors.sku}
                                placeholder="e.g., PROD-001"
                                required
                                icon={<Hash className="h-4 w-4" />}
                            />

                            <FormField
                                label="Price"
                                name="price"
                                type="number"
                                step="0.01"
                                value={data.price}
                                onChange={(value) => handleFieldChange('price', value)}
                                error={errors.price}
                                placeholder="0.00"
                                required
                                icon={<DollarSign className="h-4 w-4" />}
                            />
                        </div>

                        <FormField
                            label="Image URL"
                            name="image_url"
                            type="url"
                            value={data.image_url}
                            onChange={(value) => handleFieldChange('image_url', value)}
                            error={errors.image_url}
                            placeholder="https://example.com/image.jpg"
                            icon={<Image className="h-4 w-4" />}
                        />
                    </CardContent>
                </Card>

                {/* Inventory & Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <FileText className="h-5 w-5" />
                            <span>Inventory & Settings</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            label="Stock Quantity"
                            name="stock_quantity"
                            type="number"
                            value={data.stock_quantity}
                            onChange={(value) => handleFieldChange('stock_quantity', value)}
                            error={errors.stock_quantity}
                            placeholder="0"
                            required
                        />

                        <FormSelect
                            label="Category"
                            name="category_id"
                            value={data.category_id}
                            onChange={(value) => handleFieldChange('category_id', value)}
                            options={[
                                { label: 'Select category', value: '' },
                                ...categories.map(cat => ({ 
                                    label: cat.name, 
                                    value: cat.id.toString() 
                                })),
                            ]}
                            error={errors.category_id}
                        />

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(checked) => 
                                    handleFieldChange('is_active', checked as boolean)
                                }
                            />
                            <label
                                htmlFor="is_active"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Product is active
                            </label>
                        </div>

                        {/* Preview */}
                        {data.image_url && (
                            <div className="pt-4 border-t">
                                <p className="text-sm font-medium mb-2">Image Preview</p>
                                <img
                                    src={data.image_url}
                                    alt="Product preview"
                                    className="w-full h-32 object-cover rounded-lg"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.history.back()}
                    disabled={processing}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                >
                    {processing ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
                </Button>
            </div>
        </BaseForm>
    );
}
```

#### Step 4: Create CRUD Pages

**Create Page:**
```typescript
// resources/js/pages/products/create.tsx

import { Head } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { PageHeader } from '@/base-components/page-header';
import ProductFormComponent from './product-form';
import { Category, ProductForm } from '@/types/product';
import { BreadcrumbItem } from '@/types';
import { ArrowLeft } from 'lucide-react';

interface ProductCreateProps {
    categories: Category[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/products' },
    { title: 'Create Product', href: '#' },
];

export default function ProductCreate({ categories }: ProductCreateProps) {
    const handleSubmit = (data: ProductForm) => {
        router.post(route('products.store'), data);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Product" />

            <div className="space-y-6">
                <PageHeader
                    title="Create Product"
                    description="Add a new product to your inventory."
                    actions={[
                        {
                            label: 'Back to Products',
                            icon: <ArrowLeft className="mr-2 h-4 w-4" />,
                            href: route('products.index'),
                            variant: 'outline',
                        },
                    ]}
                />

                <ProductFormComponent
                    categories={categories}
                    onSubmit={handleSubmit}
                    processing={false}
                />
            </div>
        </AppSidebarLayout>
    );
}
```

**Edit Page:**
```typescript
// resources/js/pages/products/edit.tsx

import { Head } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { PageHeader } from '@/base-components/page-header';
import ProductFormComponent from './product-form';
import { Product, Category, ProductForm } from '@/types/product';
import { BreadcrumbItem } from '@/types';
import { ArrowLeft } from 'lucide-react';

interface ProductEditProps {
    product: Product;
    categories: Category[];
}

const breadcrumbs = (product: Product): BreadcrumbItem[] => [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/products' },
    { title: `Edit ${product.name}`, href: '#' },
];

export default function ProductEdit({ product, categories }: ProductEditProps) {
    const handleSubmit = (data: ProductForm) => {
        router.put(route('products.update', product.id), data);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs(product)}>
            <Head title={`Edit ${product.name}`} />

            <div className="space-y-6">
                <PageHeader
                    title={`Edit ${product.name}`}
                    description="Update product information and settings."
                    actions={[
                        {
                            label: 'Back to Products',
                            icon: <ArrowLeft className="mr-2 h-4 w-4" />,
                            href: route('products.index'),
                            variant: 'outline',
                        },
                    ]}
                />

                <ProductFormComponent
                    product={product}
                    categories={categories}
                    onSubmit={handleSubmit}
                    processing={false}
                />
            </div>
        </AppSidebarLayout>
    );
}
```

**Show Page:**
```typescript
// resources/js/pages/products/show.tsx

import { Head } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { PageHeader } from '@/base-components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/product';
import { BreadcrumbItem } from '@/types';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface ProductShowProps {
    product: Product;
}

const breadcrumbs = (product: Product): BreadcrumbItem[] => [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/products' },
    { title: product.name, href: '#' },
];

export default function ProductShow({ product }: ProductShowProps) {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs(product)}>
            <Head title={product.name} />

            <div className="space-y-6">
                <PageHeader
                    title={product.name}
                    description={`SKU: ${product.sku}`}
                    actions={[
                        {
                            label: 'Back to Products',
                            icon: <ArrowLeft className="mr-2 h-4 w-4" />,
                            href: route('products.index'),
                            variant: 'outline',
                        },
                        {
                            label: 'Edit Product',
                            icon: <Edit className="mr-2 h-4 w-4" />,
                            href: route('products.edit', product.id),
                        },
                        {
                            label: 'Delete Product',
                            icon: <Trash2 className="mr-2 h-4 w-4" />,
                            onClick: () => {
                                if (confirm('Are you sure you want to delete this product?')) {
                                    router.delete(route('products.destroy', product.id));
                                }
                            },
                            variant: 'destructive',
                        },
                    ]}
                />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Product Image */}
                    {product.image_url && (
                        <Card>
                            <CardContent className="p-6">
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-64 object-cover rounded-lg"
                                />
                            </CardContent>
                        </Card>
                    )}

                    {/* Product Details */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Product Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Name</label>
                                    <p className="text-lg font-semibold">{product.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">SKU</label>
                                    <p className="font-mono">{product.sku}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Price</label>
                                    <p className="text-lg font-bold text-green-600">{product.formatted_price}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Stock</label>
                                    <div className="flex items-center space-x-2">
                                        <span className="font-mono">{product.stock_quantity}</span>
                                        <Badge
                                            variant={
                                                product.stock_status === 'out_of_stock'
                                                    ? 'destructive'
                                                    : product.stock_status === 'low_stock'
                                                    ? 'secondary'
                                                    : 'success'
                                            }
                                        >
                                            {product.stock_status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Category</label>
                                    {product.category ? (
                                        <Badge variant="secondary">{product.category.name}</Badge>
                                    ) : (
                                        <span className="text-muted-foreground">No category</span>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                                    <div>
                                        <Badge variant={product.is_active ? 'success' : 'secondary'}>
                                            {product.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            {product.description && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                                    <p className="mt-1 text-gray-700">{product.description}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
```

### 4️⃣ Run Migrations and Seed Data

```bash
# Run migrations
php artisan migrate

# Seed sample data
php artisan db:seed --class=ProductSeeder

# Build frontend assets
npm run build
```

## 🧪 Testing

### Backend Tests
```php
<?php
// tests/Feature/ProductControllerTest.php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->create());
    }

    public function test_can_view_products_index()
    {
        Product::factory()->count(3)->create();

        $response = $this->get(route('products.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => 
            $page->component('products/index')
                 ->has('products.data', 3)
        );
    }

    public function test_can_create_product()
    {
        $category = Category::factory()->create();

        $productData = [
            'name' => 'Test Product',
            'sku' => 'TEST-001',
            'price' => 99.99,
            'stock_quantity' => 10,
            'category_id' => $category->id,
            'is_active' => true,
        ];

        $response = $this->post(route('products.store'), $productData);

        $response->assertRedirect(route('products.index'));
        $this->assertDatabaseHas('products', $productData);
    }
}
```

### Frontend Tests
```typescript
// resources/js/tests/products/ProductForm.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import ProductForm from '@/pages/products/product-form';

describe('ProductForm', () => {
    const mockCategories = [
        { id: 1, name: 'Electronics' },
        { id: 2, name: 'Books' },
    ];

    it('renders form fields correctly', () => {
        render(
            <ProductForm 
                categories={mockCategories}
                onSubmit={jest.fn()}
                processing={false}
            />
        );

        expect(screen.getByLabelText('Product Name')).toBeInTheDocument();
        expect(screen.getByLabelText('SKU')).toBeInTheDocument();
        expect(screen.getByLabelText('Price')).toBeInTheDocument();
    });

    it('validates required fields', async () => {
        const mockSubmit = jest.fn();
        
        render(
            <ProductForm 
                categories={mockCategories}
                onSubmit={mockSubmit}
                processing={false}
            />
        );

        fireEvent.click(screen.getByText('Create Product'));

        // Form should not submit with empty required fields
        expect(mockSubmit).not.toHaveBeenCalled();
    });
});
```

## 🎯 Best Practices

### 1. **Database Design**
- ✅ Use proper indexes for frequently queried columns
- ✅ Add foreign key constraints for data integrity
- ✅ Use appropriate data types (decimal for money, etc.)
- ✅ Include `created_at` and `updated_at` timestamps

### 2. **Backend Architecture**
- ✅ Separate validation into Request classes
- ✅ Use Eloquent relationships for data loading
- ✅ Implement proper error handling
- ✅ Add API resources for consistent JSON responses

### 3. **Frontend Structure**
- ✅ Create TypeScript interfaces for type safety
- ✅ Use base components for consistent UI
- ✅ Implement proper error states and loading indicators
- ✅ Add client-side validation for better UX

### 4. **Security**
- ✅ Validate all input data
- ✅ Use CSRF protection (built into Laravel)
- ✅ Implement authorization checks
- ✅ Sanitize user input

### 5. **Performance**
- ✅ Use pagination for large datasets
- ✅ Implement proper database indexing
- ✅ Lazy load relationships when needed
- ✅ Use query optimization techniques

## 🔧 Advanced Patterns

### 1. **API Resources for JSON Responses**
```php
<?php
// app/Http/Resources/ProductResource.php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'sku' => $this->sku,
            'price' => $this->price,
            'formatted_price' => $this->formatted_price,
            'stock_quantity' => $this->stock_quantity,
            'stock_status' => $this->stock_status,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
```

### 2. **Event-Driven Architecture**
```php
<?php
// app/Events/ProductCreated.php

namespace App\Events;

use App\Models\Product;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ProductCreated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Product $product)
    {
        //
    }
}

// app/Listeners/UpdateInventoryCount.php
namespace App\Listeners;

use App\Events\ProductCreated;
use Illuminate\Contracts\Queue\ShouldQueue;

class UpdateInventoryCount implements ShouldQueue
{
    public function handle(ProductCreated $event): void
    {
        // Update inventory statistics
        // Send notifications
        // Log activity
    }
}
```

### 3. **Custom Hooks**
```typescript
// resources/js/hooks/useProducts.ts

import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Product } from '@/types/product';

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);

    const refreshProducts = () => {
        setLoading(true);
        router.reload({ only: ['products'] });
        setLoading(false);
    };

    const deleteProduct = (id: number) => {
        if (confirm('Are you sure?')) {
            router.delete(route('products.destroy', id), {
                onSuccess: refreshProducts,
            });
        }
    };

    return {
        products,
        loading,
        refreshProducts,
        deleteProduct,
    };
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Inertia Props Not Updating**
   ```typescript
   // Ensure you're using the correct prop names
   // Check network tab for actual API response
   console.log(props); // Debug props in component
   ```

2. **Validation Errors Not Showing**
   ```php
   // In your controller, ensure you're using proper validation
   $request->validate([...]);
   
   // In React, check errors prop
   const { errors } = useForm();
   console.log(errors);
   ```

3. **TypeScript Errors**
   ```bash
   # Regenerate types
   npm run build
   
   # Check tsconfig.json paths
   # Ensure interfaces are properly exported
   ```

4. **Database Migration Issues**
   ```bash
   # Reset and migrate fresh
   php artisan migrate:fresh --seed
   
   # Check migration order and dependencies
   ```

## 📚 Additional Resources

- [Laravel Documentation](https://laravel.com/docs)
- [Inertia.js Documentation](https://inertiajs.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

🎉 **Congratulations!** You now have a complete, functional module with modern architecture, type safety, and excellent user experience. This pattern can be repeated for any module in your application.
