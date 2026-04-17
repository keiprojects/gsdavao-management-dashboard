<?php

namespace App;

enum AttendanceEntryType: string
{
    case Member = 'member';
    case Guest = 'guest';

    public function value(): string
    {
        return $this->value;
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return collect(self::cases())
            ->map(fn (self $type): string => $type->value)
            ->values()
            ->all();
    }

    public static function fromValue(string $value): self
    {
        return self::from($value);
    }
}
