<?php

use App\Http\Controllers\Admin\Access\AuditLogController;
use App\Http\Controllers\Admin\Access\RoleController;
use App\Http\Controllers\Admin\Access\StaffUserController;
use App\Http\Controllers\Admin\AttendanceController;
use App\Http\Controllers\Admin\DonationController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\EventVolunteerAssignmentController;
use App\Http\Controllers\Admin\ExpenseCategoryController;
use App\Http\Controllers\Admin\FinanceController;
use App\Http\Controllers\Admin\FinanceExpenseController;
use App\Http\Controllers\Admin\HouseholdController;
use App\Http\Controllers\Admin\MemberController;
use App\Http\Controllers\Admin\MinistryController;
use App\Http\Controllers\Admin\MinistryMemberController;
use App\Http\Controllers\Admin\OfferingBatchController;
use App\PermissionName;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('admin')->group(function () {
    Route::prefix('members')->name('members.')->group(function () {
        Route::get('/', [MemberController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewMembers->value);
        Route::get('create', [MemberController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageMembers->value);
        Route::post('/', [MemberController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageMembers->value);
        Route::get('{member}', [MemberController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewMembers->value);
        Route::get('{member}/edit', [MemberController::class, 'edit'])
            ->name('edit')
            ->can(PermissionName::ManageMembers->value);
        Route::patch('{member}', [MemberController::class, 'update'])
            ->name('update')
            ->can(PermissionName::ManageMembers->value);
    });

    Route::prefix('households')->name('households.')->group(function () {
        Route::get('/', [HouseholdController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewHouseholds->value);
        Route::get('create', [HouseholdController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageHouseholds->value);
        Route::post('/', [HouseholdController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageHouseholds->value);
        Route::get('{household}', [HouseholdController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewHouseholds->value);
        Route::get('{household}/edit', [HouseholdController::class, 'edit'])
            ->name('edit')
            ->can(PermissionName::ManageHouseholds->value);
        Route::patch('{household}', [HouseholdController::class, 'update'])
            ->name('update')
            ->can(PermissionName::ManageHouseholds->value);
    });

    Route::prefix('attendance')->name('attendance.')->group(function () {
        Route::get('/', [AttendanceController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewAttendance->value);
        Route::get('create', [AttendanceController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageAttendance->value);
        Route::post('/', [AttendanceController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageAttendance->value);
        Route::get('{attendanceSession}', [AttendanceController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewAttendance->value);
        Route::put('{attendanceSession}/entries', [AttendanceController::class, 'updateEntries'])
            ->name('entries.update')
            ->can(PermissionName::ManageAttendance->value);
    });
    Route::prefix('events')->name('events.')->group(function () {
        Route::get('/', [EventController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewEvents->value);
        Route::get('create', [EventController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageEvents->value);
        Route::post('/', [EventController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageEvents->value);
        Route::get('{event}', [EventController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewEvents->value);
        Route::get('{event}/edit', [EventController::class, 'edit'])
            ->name('edit')
            ->can(PermissionName::ManageEvents->value);
        Route::patch('{event}', [EventController::class, 'update'])
            ->name('update')
            ->can(PermissionName::ManageEvents->value);
        Route::post('{event}/volunteer-assignments', [EventVolunteerAssignmentController::class, 'store'])
            ->name('volunteer-assignments.store')
            ->can(PermissionName::ManageMinistries->value);
        Route::patch('{event}/volunteer-assignments/{volunteerAssignment}', [EventVolunteerAssignmentController::class, 'update'])
            ->name('volunteer-assignments.update')
            ->can(PermissionName::ManageMinistries->value);
    });
    Route::prefix('ministries')->name('ministries.')->group(function () {
        Route::get('/', [MinistryController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewMinistries->value);
        Route::get('create', [MinistryController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageMinistries->value);
        Route::post('/', [MinistryController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageMinistries->value);
        Route::get('{ministry}', [MinistryController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewMinistries->value);
        Route::get('{ministry}/edit', [MinistryController::class, 'edit'])
            ->name('edit')
            ->can(PermissionName::ManageMinistries->value);
        Route::patch('{ministry}', [MinistryController::class, 'update'])
            ->name('update')
            ->can(PermissionName::ManageMinistries->value);
        Route::put('{ministry}/members', [MinistryMemberController::class, 'update'])
            ->name('members.update')
            ->can(PermissionName::ManageMinistries->value);
    });
    Route::prefix('donations')->name('donations.')->group(function () {
        Route::get('/', [DonationController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewDonations->value);
        Route::get('create', [DonationController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageDonations->value);
        Route::post('/', [DonationController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageDonations->value);
        Route::get('{donation}', [DonationController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewDonations->value);
    });
    Route::prefix('finance')->name('finance.')->group(function () {
        Route::get('/', [FinanceController::class, 'index'])
            ->name('index')
            ->can(PermissionName::ViewFinance->value);
        Route::get('create', [FinanceController::class, 'create'])
            ->name('create')
            ->can(PermissionName::ManageFinance->value);
        Route::post('/', [FinanceController::class, 'store'])
            ->name('store')
            ->can(PermissionName::ManageFinance->value);
        Route::get('offering-batches/create', [OfferingBatchController::class, 'create'])
            ->name('offering-batches.create')
            ->can(PermissionName::ManageFinance->value);
        Route::post('offering-batches', [OfferingBatchController::class, 'store'])
            ->name('offering-batches.store')
            ->can(PermissionName::ManageFinance->value);
        Route::get('expenses/create', [FinanceExpenseController::class, 'create'])
            ->name('expenses.create')
            ->can(PermissionName::ManageFinance->value);
        Route::post('expenses', [FinanceExpenseController::class, 'store'])
            ->name('expenses.store')
            ->can(PermissionName::ManageFinance->value);
        Route::get('expense-categories/create', [ExpenseCategoryController::class, 'create'])
            ->name('expense-categories.create')
            ->can(PermissionName::ManageFinance->value);
        Route::post('expense-categories', [ExpenseCategoryController::class, 'store'])
            ->name('expense-categories.store')
            ->can(PermissionName::ManageFinance->value);
        Route::get('{financeTransaction}', [FinanceController::class, 'show'])
            ->name('show')
            ->can(PermissionName::ViewFinance->value);
    });

    Route::prefix('access')->group(function () {
        Route::get('users', [StaffUserController::class, 'index'])
            ->name('staff-users.index')
            ->can(PermissionName::ViewAccess->value);
        Route::get('users/{staffUser}/edit', [StaffUserController::class, 'edit'])
            ->name('staff-users.edit')
            ->can(PermissionName::ManageStaffUsers->value);
        Route::patch('users/{staffUser}', [StaffUserController::class, 'update'])
            ->name('staff-users.update')
            ->can(PermissionName::ManageStaffUsers->value);
        Route::get('roles', RoleController::class)
            ->name('roles.index')
            ->can(PermissionName::ViewAccess->value);
        Route::get('audit-logs', AuditLogController::class)
            ->name('audit-logs.index')
            ->can(PermissionName::ViewAuditLogs->value);
    });
});
