export interface SearchResult {
  readonly source: string
  readonly title: string
  readonly content: string
  readonly url: string
  readonly metadata: Readonly<Record<string, unknown>>
  readonly timestamp: string
}
