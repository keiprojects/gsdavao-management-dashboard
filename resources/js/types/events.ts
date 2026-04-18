import type { MinistryOption } from './ministries';

export type EventListItem = {
    id: number;
    name: string;
    eventType: string;
    eventTypeLabel: string;
    ministryId: number | null;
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
    eventType: string;
    eventTypeLabel: string;
    ministryId: number | null;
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
    volunteerAssignmentCount: number;
    createdAt: string | null;
    updatedAt: string | null;
};

export type EventVolunteerAssignment = {
    id: number;
    memberId: number;
    memberName: string;
    ministryId: number;
    ministryName: string;
    servingRole: string;
    status: string;
    statusLabel: string;
    notes: string | null;
};

export type EventVolunteerOption = {
    id: number;
    fullName: string;
    ministryId: number;
    ministryName: string;
};

export type EventVolunteerAssignmentGroup = {
    id: number;
    name: string;
    assignmentCount: number;
    assignments: EventVolunteerAssignment[];
};

export type AssignmentStatusOption = {
    value: string;
    label: string;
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

export type EventTypeOption = {
    value: string;
    label: string;
    description: string;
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
    eventTypes: EventTypeOption[];
    ministries: MinistryOption[];
};

export type EventShowPageProps = {
    event: EventDetail;
    attendanceSessions: EventAttendanceSession[];
    volunteerAssignments: EventVolunteerAssignment[];
    volunteerAssignmentGroups: EventVolunteerAssignmentGroup[];
    volunteerOptions: EventVolunteerOption[];
    assignmentStatuses: AssignmentStatusOption[];
    status?: string;
};
