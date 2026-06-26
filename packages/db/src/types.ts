export type CardType =
  | 'article' | 'image' | 'note' | 'product' | 'book'
  | 'video' | 'social' | 'movie' | 'audio'

export interface Card {
  id: string
  user_id: string
  type: CardType
  title: string | null
  content: string | null
  url: string | null
  image_url: string | null
  tags: string[]
  metadata: Record<string, unknown>
  embedding?: number[] | null
  created_at: string
  updated_at: string
  deleted_at: string | null
  archived_at: string | null
}

export interface Space {
  id: string
  name: string
  query: string | null
  is_smart: boolean
  owner: string | null
}

export interface EnrichInput {
  url?: string | null
  title?: string | null
  text?: string | null
  type: CardType | string
}

export interface EnrichResult {
  title: string
  tags: string[]
  summary: string
}
