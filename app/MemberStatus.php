<?php

namespace App;

enum MemberStatus: string
{
    case Active = 'active';
    case Inactive = 'inactive';
    case Visitor = 'visitor';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Inactive => 'Inactive',
            self::Visitor => 'Visitor',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Active => 'Core member currently active in church operations.',
            self::Inactive => 'Person record is retained, but the member is not currently active.',
            self::Visitor => 'Guest or visitor record that should remain visible in the people directory.',
        };
    }
}
