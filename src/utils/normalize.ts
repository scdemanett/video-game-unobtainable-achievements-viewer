import type { ExtractData, GameRow } from '../types'

export function normalizeExtractData(payload: ExtractData): GameRow[] {
  return payload.games.map((g, idx) => {
    const platformCitations: Record<string, string | undefined> = {}
    const platforms = (g.platforms_affected ?? []).map((p) => {
      platformCitations[p.value] = p.value_citation
      return p.value
    })

    const serverShutdownDate = g.server_shutdown_date?.trim()

    return {
      id: `${idx}-${g.game_title}`,
      title: g.game_title,
      titleCitation: g.game_title_citation,
      platforms,
      platformCitations,
      reason: g.unobtainability_reason,
      reasonCitation: g.unobtainability_reason_citation,
      serverShutdownDate: serverShutdownDate || undefined,
      serverShutdownDateCitation: g.server_shutdown_date_citation,
      details: g.details,
      detailsCitation: g.details_citation,
      hasShutdownDate: Boolean(serverShutdownDate && serverShutdownDate.length > 0)
    }
  })
}

export function uniqSorted(values: string[]): string[] {
  return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b)
  )
}

