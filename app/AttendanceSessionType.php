<?php

namespace App;

enum AttendanceSessionType: string
{
    case WorshipService = 'worship_service';
    case PrayerMeeting = 'prayer_meeting';
    case BibleStudy = 'bible_study';
    case MinistryEvent = 'ministry_event';
    case SpecialEvent = 'special_event';

    public function value(): string
    {
        return $this->value;
    }

    public function label(): string
    {
        return match ($this) {
            self::WorshipService => 'Worship Service',
            self::PrayerMeeting => 'Prayer Meeting',
            self::BibleStudy => 'Bible Study',
            self::MinistryEvent => 'Ministry Event',
            self::SpecialEvent => 'Special Event',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::WorshipService => 'Primary congregational worship services.',
            self::PrayerMeeting => 'Prayer gatherings and intercession meetings.',
            self::BibleStudy => 'Bible studies, discipleship classes, and teaching sessions.',
            self::MinistryEvent => 'Ministry-led activities that should report attendance.',
            self::SpecialEvent => 'One-off services, conferences, or major church activities.',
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

    public static function fromValue(string $value): self
    {
        return self::from($value);
    }
}
