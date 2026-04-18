<?php

namespace App;

enum MinistryMembershipRole: string
{
    case Member = 'member';
    case Leader = 'leader';

    public function label(): string
    {
        return match ($this) {
            self::Member => 'Member',
            self::Leader => 'Leader',
        };
    }
}
