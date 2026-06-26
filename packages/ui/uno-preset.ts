import type { Preset } from 'unocss'

// Xerox-PARC / early-computing design tokens.
// These are the values from nuxt-app/assets/css/main.css translated into a
// UnoCSS preset so every frontend (Nuxt, Next, Redwood) shares them without
// running a separate Tailwind instance. Apps import this preset and get the
// full design system; changing a value here restyles all three.

const colors = {
  paper: '#d9d4c6',
  surface: '#f5f2e9',
  'surface-2': '#e7e2d4',
  ink: '#1b1813',
  line: '#1b1813',
  muted: '#6a6353',
  faint: '#8c8472',
  accent: '#b8341d',
  't-article': '#2f5d8a',
  't-image': '#2e7d5b',
  't-note': '#b5852a',
  't-product': '#a23b6e',
  't-book': '#6b4ea3',
  't-video': '#b23a2e',
  't-social': '#2b7d92',
  't-movie': '#4a4f8c',
  't-audio': '#2e8a7a',
}

const fontMono = 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace'

export const mymindPreset = (): Preset => ({
  name: '@mymind/ui/preset',

  theme: {
    colors,
    fontFamily: {
      sans: fontMono,
      mono: fontMono,
    },
    boxShadow: {
      'hard-sm': '2px 2px 0 0 #1b1813',
      'hard': '4px 4px 0 0 #1b1813',
      'hard-lg': '7px 7px 0 0 #1b1813',
    },
    borderRadius: {
      DEFAULT: '0',
      none: '0',
    },
  },

  shortcuts: [
    // ── Card surface ──────────────────────────────────────────────────────
    ['card-surface',
      'relative overflow-hidden cursor-pointer rounded-none border-2 border-line bg-surface text-ink ' +
      'transition-[transform,box-shadow] duration-150 ease-out ' +
      'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard'],

    // ── Type badges ───────────────────────────────────────────────────────
    ['card-badge', 'inline-flex items-center gap-1 mb-1.5 text-[10px] font-medium uppercase tracking-wider'],
    ['card-badge-article', 'card-badge text-t-article'],
    ['card-badge-image', 'card-badge text-t-image'],
    ['card-badge-note', 'card-badge text-t-note'],
    ['card-badge-product', 'card-badge text-t-product'],
    ['card-badge-book', 'card-badge text-t-book'],
    ['card-badge-video', 'card-badge text-t-video'],
    ['card-badge-social', 'card-badge text-t-social'],
    ['card-badge-movie', 'card-badge text-t-movie'],
    ['card-badge-audio', 'card-badge text-t-audio'],

    // ── Tags ──────────────────────────────────────────────────────────────
    ['card-tag', 'text-[10px] px-1.5 py-0.5 rounded-none border border-line/30 bg-surface-2 text-muted'],

    // ── Filter / tab pills ────────────────────────────────────────────────
    ['filter-pill', 'shrink-0 text-xs px-3 py-1.5 rounded-none border-2 border-line transition-colors'],
    ['filter-pill-active', 'filter-pill bg-ink text-paper'],
    ['filter-pill-inactive', 'filter-pill bg-surface text-ink hover:bg-surface-2'],

    // ── Buttons ───────────────────────────────────────────────────────────
    ['btn-base',
      'inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-line font-medium ' +
      'transition-[transform,box-shadow,background-color] duration-100 ' +
      'active:translate-x-px active:translate-y-px active:shadow-none ' +
      'disabled:opacity-40 disabled:pointer-events-none'],
    ['btn-solid', 'btn-base bg-ink text-paper hover:shadow-hard-sm hover:-translate-x-0.5 hover:-translate-y-0.5'],
    ['btn-subtle', 'btn-base bg-surface text-ink hover:bg-surface-2'],
    ['btn-danger', 'btn-base bg-surface text-accent hover:bg-accent hover:text-paper'],
    ['btn-sm', 'text-xs px-2.5 py-1'],
    ['btn-md', 'text-xs px-3 py-1.5'],
    ['btn-lg', 'text-sm px-5 py-2.5'],

    // ── Icon button ───────────────────────────────────────────────────────
    ['btn-icon', 'inline-flex items-center justify-center p-2 rounded-none border-2 border-transparent text-muted transition-colors hover:border-line hover:text-ink'],

    // ── Panel ─────────────────────────────────────────────────────────────
    ['panel', 'rounded-none border-2 border-line bg-surface text-ink'],

    // ── Input ─────────────────────────────────────────────────────────────
    ['input-base', 'w-full rounded-none border-2 border-line bg-surface-2 text-ink placeholder:text-faint outline-none transition-colors focus:border-accent'],
    ['input-sm', 'text-xs px-2.5 py-1.5'],
    ['input-md', 'text-sm px-3 py-2'],
  ],
})
