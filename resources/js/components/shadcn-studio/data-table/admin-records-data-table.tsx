'use client';

import type {
    ColumnDef,
    FilterFn,
    RowData,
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
import { Rows2Icon, Rows3Icon, Rows4Icon, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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

type AdminRecordsDataTableProps<TData extends RowData> = {
    data: TData[];
    columns: ColumnDef<TData>[];
    searchPlaceholder: string;
    emptyMessage: string;
    globalFilterFn: FilterFn<TData>;
};

export function AdminRecordsDataTable<TData extends RowData>({
    data,
    columns,
    searchPlaceholder,
    emptyMessage,
    globalFilterFn,
}: AdminRecordsDataTableProps<TData>) {
    const [density, setDensity] = useState('standard');
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState('');

    // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns render helpers that are intentionally used here.
    const table = useReactTable({
        data,
        columns,
        globalFilterFn,
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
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
                        placeholder={searchPlaceholder}
                        aria-label={searchPlaceholder}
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
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length > 0 ? (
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
                                    {emptyMessage}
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
        </div>
    );
}
