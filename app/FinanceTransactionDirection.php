<?php

namespace App;

enum FinanceTransactionDirection: string
{
    case Income = 'income';
    case Expense = 'expense';

    public function label(): string
    {
        return match ($this) {
            self::Income => 'Income',
            self::Expense => 'Expense',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return collect(self::cases())
            ->map(fn (self $direction): string => $direction->value)
            ->values()
            ->all();
    }
}
