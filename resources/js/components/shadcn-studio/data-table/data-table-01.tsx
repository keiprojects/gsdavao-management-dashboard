'use client';

import { Link } from '@inertiajs/react';
import type {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
} from '@tanstack/react-table';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { ArrowRight, ChevronsUpDown, Home } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { show as householdsShow } from '@/routes/households';
import { edit as membersEdit, show as membersShow } from '@/routes/members';
import type { MemberListItem } from '@/types';

type DataTableDemoProps = {
    members: MemberListItem[];
    canManageMembers: boolean;
};

const memberPhotoUrl = (path: string | null) => {
    if (!path) {
        return undefined;
    }

    if (path.startsWith('http') || path.startsWith('/')) {
        return path;
    }

    return `/storage/${path}`;
};

const memberInitials = (fullName: string) => {
    const [firstName, ...nameParts] = fullName.trim().split(/\s+/);
    const lastName = nameParts.at(-1);

    return (
        `${firstName?.charAt(0) ?? ''}${lastName?.charAt(0) ?? ''}`.toUpperCase() ||
        'M'
    );
};

const sortableHeader = (
    label: string,
    column: { toggleSorting: () => void },
) => (
    <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 px-2"
        onClick={() => column.toggleSorting()}
    >
        {label}
        <ChevronsUpDown />
    </Button>
);

const getColumns = (canManageMembers: boolean): ColumnDef<MemberListItem>[] => [
    {
        id: 'select',
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && 'indeterminate')
                }
                onCheckedChange={(value) =>
                    table.toggleAllPageRowsSelected(!!value)
                }
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label={`Select ${row.original.fullName}`}
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'fullName',
        header: ({ column }) =>
            sortableHeader('Name', {
                toggleSorting: () =>
                    column.toggleSorting(column.getIsSorted() === 'asc'),
            }),
        cell: ({ row }) => {
            const member = row.original;

            return (
                <div className="flex min-w-56 items-center gap-3">
                    <Avatar className="size-10 rounded-lg shadow-sm">
                        <AvatarImage
                            src={memberPhotoUrl(member.profilePhoto)}
                            alt={member.fullName}
                            className="object-cover"
                        />
                        <AvatarFallback className="rounded-lg text-sm font-semibold">
                            {memberInitials(member.fullName)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <div className="font-medium">{member.fullName}</div>
                        {member.preferredName ? (
                            <div className="text-sm text-muted-foreground">
                                Preferred: {member.preferredName}
                            </div>
                        ) : null}
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'membershipStatusLabel',
        header: ({ column }) =>
            sortableHeader('Status', {
                toggleSorting: () =>
                    column.toggleSorting(column.getIsSorted() === 'asc'),
            }),
        cell: ({ row }) => (
            <div className="capitalize">
                {row.getValue('membershipStatusLabel')}
            </div>
        ),
    },
    {
        accessorKey: 'household.name',
        header: 'Household',
        cell: ({ row }) => {
            const household = row.original.household;

            return household ? (
                <Link
                    href={householdsShow({ household: household.id })}
                    prefetch
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                    {household.name}
                </Link>
            ) : (
                <span className="text-muted-foreground">Unassigned</span>
            );
        },
    },
    {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => (
            <div className="text-muted-foreground lowercase">
                {row.original.email ?? 'No email'}
            </div>
        ),
    },
    {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => (
            <div className="text-muted-foreground">
                {row.original.phone ?? 'No phone'}
            </div>
        ),
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        enableHiding: false,
        cell: ({ row }) => {
            const member = row.original;

            return (
                <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link
                            href={membersShow({ member: member.id })}
                            prefetch
                        >
                            View
                            <ArrowRight />
                        </Link>
                    </Button>
                    {canManageMembers ? (
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={membersEdit({ member: member.id })}
                                prefetch
                            >
                                Edit
                            </Link>
                        </Button>
                    ) : null}
                    {member.household ? (
                        <Button asChild variant="ghost" size="sm">
                            <Link
                                href={householdsShow({
                                    household: member.household.id,
                                })}
                                prefetch
                            >
                                <Home />
                                Household
                            </Link>
                        </Button>
                    ) : null}
                </div>
            );
        },
    },
];

const DataTableDemo = ({ members, canManageMembers }: DataTableDemoProps) => {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );
    const [rowSelection, setRowSelection] = useState({});
    const columns = useMemo(
        () => getColumns(canManageMembers),
        [canManageMembers],
    );

    // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns render helpers that are intentionally used here.
    const table = useReactTable({
        data: members,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    });

    return (
        <div className="w-full">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef
                                                          .header,
                                                      header.getContext(),
                                                  )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && 'selected'
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="flex flex-col gap-3 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <div>
                    {table.getFilteredSelectedRowModel().rows.length} of{' '}
                    {table.getFilteredRowModel().rows.length} row(s) selected.
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        Previous
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        Next
                    </Button>
                </div>
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">
                Member directory data table
            </p>
        </div>
    );
};

export default DataTableDemo;
