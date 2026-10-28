'use client'

import type { ReactNode } from 'react'

const WIDGET_JS = 'https://assets.calendly.com/assets/external/widget.js'
const WIDGET_CSS = 'https://assets.calendly.com/assets/external/widget.css'

type CalendlyWindow = Window & { Calendly?: { initPopupWidget: (options: { url: string }) => void } }

let loading: Promise<void> | null = null

function loadWidget() {
  if (loading) return loading
  loading = new Promise<void>((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = WIDGET_CSS
    document.head.appendChild(css)

    const script = document.createElement('script')
    script.src = WIDGET_JS
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      // Allow a retry on the next interaction.
      loading = null
      reject(new Error('Calendly widget failed to load'))
    }
    document.head.appendChild(script)
  })
  return loading
}

// A plain external link first: if the widget is blocked or slow, the click simply opens
// the scheduling page in a new tab.
export function CalendlyButton({
  url,
  className,
  cue,
  children,
}: {
  url?: string
  className?: string
  cue?: boolean
  children: ReactNode
}) {
  if (!url) return null

  const preload = () => {
    loadWidget().catch(() => {})
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={className}
      data-cue={cue ? '' : undefined}
      onMouseEnter={preload}
      onFocus={preload}
      onClick={(event) => {
        const calendly = (window as CalendlyWindow).Calendly
        if (calendly) {
          event.preventDefault()
          calendly.initPopupWidget({ url })
        } else {
          preload()
        }
      }}
    >
      {children}
    </a>
  )
}
