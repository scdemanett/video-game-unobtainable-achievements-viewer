import React from 'react'
import type { ColumnFiltersState, SortingState } from '@tanstack/react-table'
import DataTable from './components/DataTable'
import MultiSelect from './components/MultiSelect'
import { loadExtractData } from './data/load'
import type { GameRow } from './types'
import { normalizeExtractData, uniqSorted } from './utils/normalize'

export default function App() {
  const [rows, setRows] = React.useState<GameRow[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)

  const [globalFilter, setGlobalFilter] = React.useState('')
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([{ id: 'title', desc: false }])

  const [selectedPlatforms, setSelectedPlatforms] = React.useState<string[]>([])
  const [selectedReasons, setSelectedReasons] = React.useState<string[]>([])
  const [onlyWithShutdownDate, setOnlyWithShutdownDate] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    loadExtractData()
      .then((payload) => {
        if (cancelled) return
        setRows(normalizeExtractData(payload))
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const platformOptions = React.useMemo(() => {
    const all = rows.flatMap((r) => r.platforms)
    return uniqSorted(all).map((p) => ({ value: p }))
  }, [rows])

  const reasonOptions = React.useMemo(() => {
    const all = rows.map((r) => r.reason)
    return uniqSorted(all).map((r) => ({ value: r }))
  }, [rows])

  // Drive TanStack columnFilters from our toolbar state
  React.useEffect(() => {
    const next: ColumnFiltersState = []
    if (selectedPlatforms.length) next.push({ id: 'platforms', value: selectedPlatforms })
    if (selectedReasons.length) next.push({ id: 'reason', value: selectedReasons })
    if (onlyWithShutdownDate) next.push({ id: 'hasShutdownDate', value: true })
    setColumnFilters(next)
  }, [selectedPlatforms, selectedReasons, onlyWithShutdownDate])

  return (
    <div className="container">
      <div className="header">
        <div className="title">
          <h1>Unobtainable Achievements/Trophies Viewer</h1>
          <div className="subtitle">
            Search, sort, and filter unobtainable achievements/trophies across platforms (from the JSON dataset).
          </div>
        </div>
        <div className="subtitle">
          Dataset: <span className="pill">extract-data-2026-01-14.json</span>
        </div>
      </div>

      <div className="panel">
        <div className="toolbar">
          <div className="toolbarCol searchCol">
            <label className="muted" htmlFor="search" style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>
              Search
            </label>
            <input
              id="search"
              className="input"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search title, reason, platforms, date, details…"
            />
          </div>

          <div className="toolbarCol">
            <MultiSelect
              label="Platforms"
              options={platformOptions}
              value={selectedPlatforms}
              onChange={setSelectedPlatforms}
              placeholder="No platforms"
            />
          </div>

          <div className="toolbarCol">
            <MultiSelect
              label="Reasons"
              options={reasonOptions}
              value={selectedReasons}
              onChange={setSelectedReasons}
              placeholder="No reasons"
            />
          </div>

          <div className="toolbarActions">
            <button
              className="btn"
              onClick={() => {
                setGlobalFilter('')
                setSelectedPlatforms([])
                setSelectedReasons([])
                setOnlyWithShutdownDate(false)
                setSorting([{ id: 'title', desc: false }])
              }}
            >
              Reset
            </button>
          </div>

          <div className="toolbarCol filtersCol">
            <label className="muted" style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>
              Filters
            </label>
            <div className="filtersStack">
              <label className="checkRow">
                <input
                  type="checkbox"
                  checked={onlyWithShutdownDate}
                  onChange={(e) => setOnlyWithShutdownDate(e.target.checked)}
                />
                Only with shutdown date
              </label>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 14 }} className="muted">
            Loading dataset…
          </div>
        ) : error ? (
          <div style={{ padding: 14 }}>
            <div style={{ marginBottom: 10 }}>Failed to load dataset:</div>
            <div className="panel" style={{ padding: 12, borderRadius: 10 }}>
              <code>{error}</code>
            </div>
            <div className="footerNote">
              In production builds, this file should be at <code>dist/data/extract-data-2026-01-14.json</code> (and on
              your server at <code>{`${import.meta.env.BASE_URL}data/extract-data-2026-01-14.json`}</code>).
            </div>
          </div>
        ) : (
          <DataTable
            rows={rows}
            globalFilter={globalFilter}
            onGlobalFilterChange={setGlobalFilter}
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        )}
      </div>

      <div className="footerNote">
        Citations are displayed as links in the table. Dates are shown exactly as provided (many entries use free-form
        text like “Late 2024”).
      </div>
    </div>
  )
}

