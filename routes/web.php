<?php

use App\Http\Controllers\Admin\AccessRequestController as AdminAccessRequestController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\VideoController as AdminVideoController;
use App\Http\Controllers\Customer\AccessRequestController as CustomerAccessRequestController;
use App\Http\Controllers\Customer\VideoController as CustomerVideoController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\VideoStreamController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

// Admin routes
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('customers', CustomerController::class);
    Route::resource('videos', AdminVideoController::class);

    Route::get('access-requests', [AdminAccessRequestController::class, 'index'])->name('access-requests.index');
    Route::post('access-requests/{accessRequest}/approve', [AdminAccessRequestController::class, 'approve'])->name('access-requests.approve');
    Route::post('access-requests/{accessRequest}/reject', [AdminAccessRequestController::class, 'reject'])->name('access-requests.reject');
});

// Customer routes
Route::middleware(['auth', 'role:customer'])->prefix('customer')->name('customer.')->group(function () {
    Route::get('videos', [CustomerVideoController::class, 'index'])->name('videos.index');
    Route::get('videos/{video}/watch', [CustomerVideoController::class, 'watch'])->name('videos.watch');
    Route::get('my-requests', [CustomerAccessRequestController::class, 'index'])->name('requests.index');
    Route::post('videos/{video}/request-access', [CustomerAccessRequestController::class, 'store'])->name('requests.store');
});

// Video streaming
Route::get('stream/{video}', [VideoStreamController::class, 'stream'])
    ->middleware('auth')
    ->name('video.stream');

require __DIR__.'/settings.php';
