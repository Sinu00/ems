// Reusable table for server-side lists: search box, sortable headers, pagination,
// loading skeletons and an empty state. The API does the paging and sorting;
// TanStack Table just renders the current page ("manual" mode).
import { useEffect, useState, type ReactNode } from 'react';
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/EmptyState';
import { cn } from '@/lib/utils';
import type { ListParams, PageMeta } from '@/lib/types';

interface DataTableProps<T> {
  columns: ColumnDef<T, any>[];
  data: T[] | undefined;
  meta: PageMeta | undefined;
  isLoading: boolean;
  params: ListParams;
  onParamsChange: (changes: Partial<ListParams>) => void;
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
}

const PAGE_SIZES = [10, 20, 50];

export function DataTable<T>({
  columns,
  data,
  meta,
  isLoading,
  params,
  onParamsChange,
  searchPlaceholder = 'Search…',
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  onRowClick,
  toolbar,
}: DataTableProps<T>) {
  // The search box updates instantly; the API call waits until typing pauses for 300 ms.
  const [searchText, setSearchText] = useState(params.search ?? '');
  useEffect(() => {
    if (searchText === (params.search ?? '')) return;
    const timer = setTimeout(() => onParamsChange({ search: searchText }), 300);
    return () => clearTimeout(timer);
  }, [searchText, params.search, onParamsChange]);

  const table = useReactTable({
    data: data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: meta?.totalPages ?? -1,
  });

  // Sorting is done by the API. A column is sortable unless it sets enableSorting: false,
  // and its id is the field name the API sorts by (e.g. 'name', 'rollNumber').
  function toggleSort(columnId: string) {
    const nextOrder = params.sortBy === columnId && params.order === 'asc' ? 'desc' : 'asc';
    onParamsChange({ sortBy: columnId, order: nextOrder });
  }

  const from = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const to = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search"
            className="pl-8"
          />
        </div>
        {toolbar}
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.columnDef.enableSorting !== false;
                  const sorted = params.sortBy === header.column.id ? params.order : false;
                  const label = flexRender(header.column.columnDef.header, header.getContext());
                  return (
                    <TableHead key={header.id} aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}>
                      {canSort ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(header.column.id)}
                          className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 hover:text-foreground"
                        >
                          {label}
                          {sorted === 'asc' ? (
                            <ArrowUp className="size-3.5" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="size-3.5" />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-40" />
                          )}
                        </button>
                      ) : (
                        label
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {columns.map((_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading &&
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(onRowClick && 'cursor-pointer')}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>

        {!isLoading && data?.length === 0 && (
          <div className="p-4">
            <EmptyState
              title={params.search ? `No results for “${params.search}”` : emptyTitle}
              description={params.search ? 'Try a different search.' : emptyDescription}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{meta ? `Showing ${from}–${to} of ${meta.total}` : ' '}</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Rows per page</span>
            <Select value={String(params.limit)} onValueChange={(value) => onParamsChange({ limit: Number(value) })}>
              <SelectTrigger className="h-8 w-[70px]" aria-label="Rows per page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZES.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="tabular-nums">
            Page {meta?.page ?? 1} of {Math.max(meta?.totalPages ?? 1, 1)}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              aria-label="Previous page"
              disabled={!meta || meta.page <= 1}
              onClick={() => onParamsChange({ page: params.page - 1 })}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              aria-label="Next page"
              disabled={!meta || meta.page >= meta.totalPages}
              onClick={() => onParamsChange({ page: params.page + 1 })}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
