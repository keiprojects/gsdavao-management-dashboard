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
import {
    ArrowRight,
    ChevronsUpDown,
    Home,
    Pencil,
    Rows2Icon,
    Rows3Icon,
    Rows4Icon,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
    edit as householdsEdit,
    show as householdsShow,
} from '@/routes/households';
import type { HouseholdListItem } from '@/types';

type HouseholdDataTableProps = {
    households: HouseholdListItem[];
    canManageHouseholds: boolean;
};

const householdLocation = (household: HouseholdListItem) =>
    [household.city, household.province].filter(Boolean).join(', ');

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

const getColumns = (
    canManageHouseholds: boolean,
): ColumnDef<HouseholdListItem>[] => [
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
                aria-label={`Select ${row.original.name}`}
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'name',
        header: ({ column }) =>
            sortableHeader('Household', {
                toggleSorting: () =>
                    column.toggleSorting(column.getIsSorted() === 'asc'),
            }),
        cell: ({ row }) => (
            <div className="flex min-w-56 items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Home className="size-5" />
                </div>
                <div className="min-w-0">
                    <Link
                        href={householdsShow({ household: row.original.id })}
                        prefetch
                        className="font-medium text-foreground underline-offset-4 hover:underline"
                    >
                        {row.original.name}
                    </Link>
                    <div className="text-sm text-muted-foreground">
                        {householdLocation(row.original) || 'No location'}
                    </div>
                </div>
            </div>
        ),
    },
    {
        accessorFn: householdLocation,
        id: 'location',
        header: ({ column }) =>
            sortableHeader('Location', {
                toggleSorting: () =>
                    column.toggleSorting(column.getIsSorted() === 'asc'),
            }),
        cell: ({ row }) => (
            <div className="text-muted-foreground">
                {householdLocation(row.original) || 'No location'}
            </div>
        ),
    },
    {
        accessorKey: 'memberCount',
        header: ({ column }) =>
            sortableHeader('Members', {
                toggleSorting: () =>
                    column.toggleSorting(column.getIsSorted() === 'asc'),
            }),
        cell: ({ row }) => {
            const memberCount = row.original.memberCount;

            return (
                <div className="font-medium">
                    {memberCount} {memberCount === 1 ? 'member' : 'members'}
                </div>
            );
        },
    },
    {
        accessorKey: 'contactEmail',
        header: 'Email',
        cell: ({ row }) => (
            <div className="text-muted-foreground lowercase">
                {row.original.contactEmail ?? 'No email'}
            </div>
        ),
    },
    {
        accessorKey: 'contactPhone',
        header: 'Phone',
        cell: ({ row }) => (
            <div className="text-muted-foreground">
                {row.original.contactPhone ?? 'No phone'}
            </div>
        ),
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        enableHiding: false,
        cell: ({ row }) => {
            const household = row.original;

            return (
                <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link
                            href={householdsShow({ household: household.id })}
                            prefetch
                        >
                            View
                            <ArrowRight />
                        </Link>
                    </Button>
                    {canManageHouseholds ? (
                        <Button asChild variant="ghost" size="sm">
                            <Link
                                href={householdsEdit({
                                    household: household.id,
                                })}
                                prefetch
                            >
                                <Pencil />
                                Edit
                            </Link>
                        </Button>
                    ) : null}
                </div>
            );
        },
    },
];

const DataTableDensityDemo = ({
    households,
    canManageHouseholds,
}: HouseholdDataTableProps) => {
    const [density, setDensity] = useState('standard');
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState('');
    const columns = useMemo(
        () => getColumns(canManageHouseholds),
        [canManageHouseholds],
    );

    // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns render helpers that are intentionally used here.
    const table = useReactTable({
        data: households,
        columns,
        globalFilterFn: (row, _columnId, filterValue: string) => {
            const household = row.original;
            const searchableValues = [
                household.name,
                household.contactEmail,
                household.contactPhone,
                household.city,
                household.province,
                String(household.memberCount),
            ];

            return searchableValues
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(filterValue.toLowerCase());
        },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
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
            globalFilter,
        },
    });

    return (
        <div className="w-full">
            <div className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={globalFilter}
                        onChange={(event) =>
                            setGlobalFilter(event.target.value)
                        }
                        className="pl-9"
                        placeholder="Search households..."
                        aria-label="Search households"
                    />
                </div>
                <Select value={density} onValueChange={setDensity}>
                    <SelectTrigger
                        className="w-full md:w-44"
                        aria-label="Density select"
                    >
                        <SelectValue placeholder="Density" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Density</SelectLabel>
                            <SelectItem value="compact">
                                <div className="flex items-center gap-2">
                                    <Rows4Icon className="size-4" />
                                    Compact
                                </div>
                            </SelectItem>
                            <SelectItem value="standard">
                                <div className="flex items-center gap-2">
                                    <Rows3Icon className="size-4" />
                                    Standard
                                </div>
                            </SelectItem>
                            <SelectItem value="flexible">
                                <div className="flex items-center gap-2">
                                    <Rows2Icon className="size-4" />
                                    Flexible
                                </div>
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            <div className="rounded-md border">
                <Table
                    className={cn({
                        '[&_td]:py-px [&_th]:py-px': density === 'compact',
                        '[&_td]:py-1 [&_th]:py-1': density === 'standard',
                        '[&_td]:py-2 [&_th]:py-1': density === 'flexible',
                    })}
                >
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
                                    No households found.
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
                Household data table
                {table.getFilteredRowModel().rows.length > 0 ? (
                    <span>
                        {' '}
                        with {table.getFilteredRowModel().rows.length} visible
                        household(s).
                    </span>
                ) : null}
            </p>
        </div>
    );
};

export default DataTableDensityDemo;
