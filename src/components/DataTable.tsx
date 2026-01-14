import React from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  OnChangeFn,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import type { GameRow } from '../types'

const platformFilterFn: FilterFn<GameRow> = (row, columnId, filterValue) => {
  const selected = (filterValue as string[]) ?? []
  if (!selected.length) return true
  const platforms = (row.getValue(columnId) as string[]) ?? []
  return selected.some((p) => platforms.includes(p))
}

const inSetFilterFn: FilterFn<GameRow> = (row, columnId, filterValue) => {
  const selected = (filterValue as string[]) ?? []
  if (!selected.length) return true
  const v = row.getValue(columnId) as string
  return selected.includes(v)
}

const boolEqualsFilterFn: FilterFn<GameRow> = (row, columnId, filterValue) => {
  const wanted = Boolean(filterValue)
  const v = Boolean(row.getValue(columnId))
  return wanted ? v === true : true
}

export default function DataTable({
  rows,
  globalFilter,
  onGlobalFilterChange,
  columnFilters,
  onColumnFiltersChange,
  sorting,
  onSortingChange
}: {
  rows: GameRow[]
  globalFilter: string
  onGlobalFilterChange: OnChangeFn<string>
  columnFilters: ColumnFiltersState
  onColumnFiltersChange: OnChangeFn<ColumnFiltersState>
  sorting: SortingState
  onSortingChange: OnChangeFn<SortingState>
}) {
  const columns = React.useMemo<ColumnDef<GameRow>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Title',
        cell: (info) => {
          const row = info.row.original
          return row.titleCitation ? (
            <a className="textLink wrap" href={row.titleCitation} target="_blank" rel="noreferrer">
              {row.title}
            </a>
          ) : (
            <span className="wrap">{row.title}</span>
          )
        }
      },
      {
        accessorKey: 'platforms',
        header: 'Platforms',
        enableSorting: true,
        sortingFn: (a, b) =>
          (a.original.platforms.join(', ') || '').localeCompare(b.original.platforms.join(', ') || ''),
        filterFn: platformFilterFn,
        cell: (info) => {
          const platforms = info.getValue() as string[]
          return (
            <div className="pillRow">
              {platforms.map((p) => (
                <span key={p} className="pill">
                  {p}
                </span>
              ))}
            </div>
          )
        }
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        filterFn: inSetFilterFn,
        cell: (info) => {
          const row = info.row.original
          return (
            <span className="pill accent" title={row.reasonCitation ?? ''}>
              {info.getValue() as string}
            </span>
          )
        }
      },
      {
        accessorKey: 'serverShutdownDate',
        header: 'Shutdown date',
        cell: (info) => {
          const row = info.row.original
          const v = info.getValue() as string | undefined
          if (!v) return <span className="muted">—</span>
          return row.serverShutdownDateCitation ? (
            <a className="link" href={row.serverShutdownDateCitation} target="_blank" rel="noreferrer">
              {v}
            </a>
          ) : (
            v
          )
        }
      },
      {
        accessorKey: 'details',
        header: 'Details',
        enableSorting: false,
        cell: (info) => {
          const row = info.row.original
          const v = (info.getValue() as string | undefined) ?? ''
          const text = v.length > 140 ? `${v.slice(0, 140)}…` : v
          if (!text) return <span className="muted">—</span>
          return row.detailsCitation ? (
            <a className="textLink wrap" href={row.detailsCitation} target="_blank" rel="noreferrer" title={v}>
              {text}
            </a>
          ) : (
            <span className="wrap" title={v}>
              {text}
            </span>
          )
        }
      },
      {
        id: 'sources',
        header: 'Sources',
        enableSorting: false,
        cell: (info) => {
          const r = info.row.original
          const links: { label: string; href?: string }[] = [
            { label: 'Title', href: r.titleCitation },
            { label: 'Reason', href: r.reasonCitation },
            { label: 'Date', href: r.serverShutdownDateCitation },
            { label: 'Details', href: r.detailsCitation }
          ]

          const platformLinks = Object.entries(r.platformCitations)
            .filter(([, href]) => Boolean(href))
            .map(([platform, href]) => ({ label: platform, href }))

          const all = [...links, ...platformLinks].filter((l) => l.href)

          if (!all.length) return <span className="muted">—</span>

          return (
            <div className="links">
              {all.map((l) => (
                <a key={`${r.id}-${l.label}`} className="link" href={l.href} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
          )
        }
      },
      {
        accessorKey: 'hasShutdownDate',
        header: 'Has shutdown date',
        enableHiding: true,
        filterFn: boolEqualsFilterFn,
        enableSorting: false
      }
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    filterFns: {
      platformFilterFn,
      inSetFilterFn,
      boolEqualsFilterFn
    },
    state: {
      globalFilter,
      columnFilters,
      sorting
    },
    globalFilterFn: (row, _columnId, value) => {
      const q = String(value ?? '').trim().toLowerCase()
      if (!q) return true
      const r = row.original
      const haystack = [
        r.title,
        r.reason,
        r.serverShutdownDate ?? '',
        r.details ?? '',
        r.platforms.join(' ')
      ]
        .join(' | ')
        .toLowerCase()
      return haystack.includes(q)
    },
    onGlobalFilterChange: onGlobalFilterChange,
    onColumnFiltersChange: onColumnFiltersChange,
    onSortingChange: onSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  return (
    <div className="tableWrap">
      <table>
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers
                .filter((h) => h.column.getIsVisible())
                .map((h) => (
                  <th key={h.id} colSpan={h.colSpan}>
                    {h.isPlaceholder ? null : (
                      <div
                        className={h.column.getCanSort() ? 'sortBtn' : undefined}
                        onClick={h.column.getToggleSortingHandler()}
                        title={h.column.getCanSort() ? 'Click to sort' : undefined}
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === 'asc' ? ' ▲' : h.column.getIsSorted() === 'desc' ? ' ▼' : ''}
                      </div>
                    )}
                  </th>
                ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row
                .getVisibleCells()
                .filter((c) => c.column.getIsVisible())
                .map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

