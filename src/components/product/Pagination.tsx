import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  page: number
  total: number
  busy: boolean
  onPage: (value: number) => void
}

export default function Pagination({ page, total, busy, onPage }: Props) {
  const pages = [...new Set([1, page - 1, page, page + 1, total])].filter(
    (n) => n >= 1 && n <= total,
  )
  function button(n: number, label: string, children: ReactNode, numbered = false) {
    const current = numbered && n === page
    return (
      <button
        type="button"
        aria-label={label}
        aria-current={current ? 'page' : undefined}
        disabled={busy || current || n < 1 || n > total}
        onClick={() => onPage(n)}
        className={`action min-h-10 min-w-10 rounded-lg px-2 ${current ? 'bg-primary text-white' : 'bg-tint enabled:hover:bg-line disabled:opacity-50'}`}
      >
        {children}
      </button>
    )
  }
  return (
    <nav
      aria-label="Product pages"
      className="panel mt-6 flex flex-wrap items-center justify-center gap-3 p-4 text-xs text-muted sm:justify-between"
    >
      <span>
        Page {page} of {total}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {button(
          page - 1,
          'Previous',
          <>
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="hidden md:inline">Previous</span>
          </>,
        )}
        {pages.map((n, i) => (
          <span key={n} className="hidden items-center gap-2 min-[27rem]:inline-flex">
            {n - (pages[i - 1] ?? n) > 1 && <span aria-hidden="true">…</span>}
            {button(n, 'Page ' + n, n, true)}
          </span>
        ))}
        {button(
          page + 1,
          'Next',
          <>
            <span className="hidden md:inline">Next</span>
            <ChevronRight size={16} aria-hidden="true" />
          </>,
        )}
      </div>
    </nav>
  )
}
