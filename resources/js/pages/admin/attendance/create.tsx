import { Head } from '@inertiajs/react';
import AttendanceController from '@/actions/App/Http/Controllers/Admin/AttendanceController';
import { AttendanceSessionForm } from '@/components/admin/attendance/attendance-session-form';
import { dashboard } from '@/routes';
import {
    create as attendanceCreate,
    index as attendanceIndex,
} from '@/routes/attendance';
import type { AttendanceSessionFormPageProps } from '@/types';

export default function CreateAttendanceSession({
    session,
    sessionTypes,
    events,
}: AttendanceSessionFormPageProps) {
    return (
        <>
            <Head title="Create attendance session" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-cyan-50 via-background to-lime-50 px-6 py-8 shadow-sm dark:from-cyan-950/20 dark:via-background dark:to-lime-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add attendance session
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create the service, class, or ministry occurrence that
                        member and guest attendance entries will be recorded
                        against.
                    </p>
                </section>

                <AttendanceSessionForm
                    title="Attendance session"
                    description="A session needs a name, date, and type before entries can be recorded."
                    submitLabel="Create session"
                    formAction={AttendanceController.store.form()}
                    session={session}
                    sessionTypes={sessionTypes}
                    events={events}
                    cancelHref={attendanceIndex().url}
                />
            </div>
        </>
    );
}

CreateAttendanceSession.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Attendance', href: attendanceIndex() },
        { title: 'Create session', href: attendanceCreate() },
    ],
};
