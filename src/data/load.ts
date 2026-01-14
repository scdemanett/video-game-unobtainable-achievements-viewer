import type { ExtractData } from '../types'

export async function loadExtractData(path = 'data/extract-data-2026-01-14.json'): Promise<ExtractData> {
  // import.meta.env.BASE_URL is a *path* (e.g. "/unobtainable-achievements-viewer/"), but URL() needs an absolute base.
  const base = new URL(import.meta.env.BASE_URL, window.location.origin)
  const url = new URL(path, base).toString()
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) {
    throw new Error(`Failed to load dataset: ${res.status} ${res.statusText}`)
  }
  return (await res.json()) as ExtractData
}

