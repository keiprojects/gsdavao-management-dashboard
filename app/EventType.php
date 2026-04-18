<?php

namespace App;

enum EventType: string
{
    case ChurchWide = 'church_wide';
    case Ministry = 'ministry';
    case Outreach = 'outreach';

    public function label(): string
    {
        return match ($this) {
            self::ChurchWide => 'Church-wide',
            self::Ministry => 'Ministry',
            self::Outreach => 'Outreach',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::ChurchWide => 'General events for the whole church.',
            self::Ministry => 'Events owned by a specific ministry.',
            self::Outreach => 'Community-facing outreach activities.',
        };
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
}
