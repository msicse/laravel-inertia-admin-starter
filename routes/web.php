<?php

use Inertia\Inertia;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::resource('users', UserController::class);

    // Role and Permission management routes
    Route::resource('roles', RoleController::class);
    Route::delete('roles/{role}/force', [RoleController::class, 'forceDestroy'])->name('roles.force-destroy');
    Route::resource('permissions', PermissionController::class);

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
