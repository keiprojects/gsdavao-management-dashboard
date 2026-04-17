export type EventListItem = {
    id: number;
    name: string;
    ministry: string;
    startsAt: string | null;
    startsAtDisplay: string | null;
    endsAt: string | null;
    endsAtDisplay: string | null;
    location: string | null;
    attendanceSessionCount: number;
};

export type EventFormData = {
    id: number;
    name: string;
    ministry: string;
    startsAt: string;
    startsAtInput: string;
    endsAt: string | null;
    endsAtInput: string | null;
    location: string | null;
    notes: string | null;
};

export type EventDetail = EventFormData & {
    startsAtDisplay: string;
    endsAtDisplay: string | null;
    attendanceSessionCount: number;
    createdAt: string | null;
    updatedAt: string | null;
};

export type EventAttendanceSession = {
    id: number;
    name: string;
    sessionTypeLabel: string;
    sessionDate: string | null;
    memberCount: number;
    guestCount: number;
    totalAttendance: number;
};

export type EventOption = {
    id: number;
    name: string;
    ministry: string;
    startsAtDisplay: string;
};

export type EventsIndexPageProps = {
    events: EventListItem[];
    counts: {
        events: number;
        upcomingEvents: number;
        linkedAttendanceSessions: number;
    };
};

export type EventFormPageProps = {
    event: EventFormData | null;
};

export type EventShowPageProps = {
    event: EventDetail;
    attendanceSessions: EventAttendanceSession[];
    status?: string;
};
