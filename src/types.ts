export type ExtractData = {
  games: GameEntry[]
}

export type GameEntry = {
  game_title: string
  game_title_citation?: string
  platforms_affected: { value: string; value_citation?: string }[]
  unobtainability_reason: string
  unobtainability_reason_citation?: string
  server_shutdown_date?: string
  server_shutdown_date_citation?: string
  details?: string
  details_citation?: string
}

export type GameRow = {
  id: string
  title: string
  titleCitation?: string
  platforms: string[]
  platformCitations: Record<string, string | undefined>
  reason: string
  reasonCitation?: string
  serverShutdownDate?: string
  serverShutdownDateCitation?: string
  details?: string
  detailsCitation?: string
  hasShutdownDate: boolean
}

