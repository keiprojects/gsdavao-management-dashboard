<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\StoreExpenseCategoryRequest;
use App\Models\ExpenseCategory;
use App\PermissionName;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseCategoryController extends Controller
{
    public function create(): Response
    {
        $this->authorize(PermissionName::ManageFinance->value);

        return Inertia::render('admin/finance/expense-categories/create', [
            'category' => null,
        ]);
    }

    public function store(StoreExpenseCategoryRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $category = ExpenseCategory::query()->create([
            ...$request->validated(),
            'is_active' => true,
            'sort_order' => $this->nextSortOrder(),
        ]);

        $recordAuditLog->handle(
            $request->user(),
            'expense-category.created',
            $category,
            "Created expense category {$category->name}.",
            [],
            [
                'name' => $category->name,
                'description' => $category->description,
                'is_active' => $category->is_active,
                'sort_order' => $category->sort_order,
            ],
            [],
            $request,
        );

        return to_route('finance.expenses.create')
            ->with('status', 'Expense category added.');
    }

    private function nextSortOrder(): int
    {
        return ((int) ExpenseCategory::query()->max('sort_order')) + 10;
    }
}
