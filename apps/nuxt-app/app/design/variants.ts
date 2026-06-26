// Component variant helpers — UnoCSS shortcuts replace CVA.
// All variant class strings are statically defined and reference the shared
// @mymind/ui preset shortcuts so UnoCSS can scan them.

export type CardType =
  | 'article' | 'image' | 'note' | 'product' | 'book'
  | 'video' | 'social' | 'movie' | 'audio'

export function cardSurface(): string {
  return 'card-surface'
}

export function cardBadge(type: CardType = 'article'): string {
  return `card-badge-${type}`
}

export function cardTag(): string {
  return 'card-tag'
}

export function filterPill(active = false): string {
  return active ? 'filter-pill-active' : 'filter-pill-inactive'
}

export type ButtonVariant = 'solid' | 'subtle' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export function actionButton(
  variant: ButtonVariant = 'solid',
  size: ButtonSize = 'md'
): string {
  return `btn-${variant} btn-${size}`
}

export function panel(): string {
  return 'panel'
}

export function inputBox(size: 'sm' | 'md' = 'md'): string {
  return `input-base input-${size}`
}

export function iconButton(): string {
  return 'btn-icon'
}

// Re-export types for consumers that imported VariantProps from CVA previously
export type CardBadgeVariants = { type?: CardType }
export type ActionButtonVariants = { variant?: ButtonVariant; size?: ButtonSize }
