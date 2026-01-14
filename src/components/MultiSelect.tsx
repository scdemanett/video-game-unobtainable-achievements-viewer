import React from 'react'

type Option = { value: string; label?: string }

export default function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder
}: {
  label: string
  options: Option[]
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
}) {
  const id = React.useId()
  const [q, setQ] = React.useState('')

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return options
    return options.filter((o) => (o.label ?? o.value).toLowerCase().includes(query))
  }, [options, q])

  const summaryText = React.useMemo(() => {
    if (!value.length) return placeholder ?? `Any ${label.toLowerCase()}`
    if (value.length <= 2) return value.join(', ')
    return `${value.slice(0, 2).join(', ')} +${value.length - 2}`
  }, [label, placeholder, value])

  return (
    <div className="field">
      <label className="muted" htmlFor={id} style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>
        {label}
      </label>

      <details className="dropdown">
        <summary className="dropdownSummary" aria-label={`${label} filter`}>
          <span className={value.length ? undefined : 'muted'}>{summaryText}</span>
          <span className="muted" style={{ marginLeft: 'auto' }}>
            ▾
          </span>
        </summary>

        <div className="dropdownPanel" role="group" aria-label={label}>
          <input
            id={id}
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Filter ${label.toLowerCase()}…`}
          />

          <div className="dropdownActions">
            <button className="btn btnSmall" type="button" onClick={() => onChange([])} disabled={!value.length}>
              Clear
            </button>
            <div className="muted" style={{ fontSize: 11 }}>
              {value.length} selected
            </div>
          </div>

          <div className="dropdownList">
            {filtered.length === 0 ? (
              <div className="muted" style={{ padding: 10, fontSize: 12 }}>
                No matches
              </div>
            ) : (
              filtered.map((o) => {
                const checked = value.includes(o.value)
                return (
                  <label key={o.value} className="dropdownItem">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value)
                        onChange(next)
                      }}
                    />
                    <span>{o.label ?? o.value}</span>
                  </label>
                )
              })
            )}
          </div>
        </div>
      </details>
    </div>
  )
}

