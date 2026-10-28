'use client'

import { useEffect, useRef, useState } from 'react'

export type ServiceIndexItem = {
  slug: string
  title: string
  groups: { id: string; label: string }[]
}

const sectionId = (slug: string) => `service-${slug}`

export function ServiceIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState(items[0]?.slug)
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slug = entry.target.id.replace('service-', '')
          if (entry.isIntersecting) visible.add(slug)
          else visible.delete(slug)
        }
        const current = items.find((item) => visible.has(item.slug))
        if (current) setActive(current.slug)
      },
      { rootMargin: '-25% 0px -60% 0px' },
    )
    for (const item of items) {
      const section = document.getElementById(sectionId(item.slug))
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [items])

  const activeTitle = items.find((item) => item.slug === active)?.title

  const list = (
    <ul className="border-l border-line-strong">
      {items.map((item) => {
        const current = item.slug === active
        return (
          <li key={item.slug}>
            <a
              href={`#${sectionId(item.slug)}`}
              aria-current={current ? 'location' : undefined}
              onClick={() => menu.current?.removeAttribute('open')}
              className={`-ml-px block border-l-2 py-2 pr-2 pl-4 text-small transition-colors duration-150 ${
                current
                  ? 'border-accent font-medium text-ink'
                  : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              {item.title}
            </a>
            {current && item.groups.length ? (
              <ul className="mb-2 pl-4">
                {item.groups.map((group) => (
                  <li key={group.id}>
                    <a
                      href={`#${group.id}`}
                      onClick={() => menu.current?.removeAttribute('open')}
                      className="block py-1 pl-3 text-caption text-ink-muted transition-colors duration-150 hover:text-accent"
                    >
                      {group.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <nav aria-label="Services" className="hidden lg:sticky lg:top-8 lg:block lg:max-h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto">
        <p className="label mb-4">On this page</p>
        {list}
      </nav>

      <nav aria-label="Services" className="sticky top-0 z-20 -mx-(--gutter) border-b border-line-strong bg-paper/95 backdrop-blur lg:hidden">
        <details ref={menu} className="group/menu">
          <summary className="flex items-center justify-between gap-4 px-(--gutter) py-3 text-small text-ink [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 truncate">
              <span className="label mr-3">Jump to</span>
              {activeTitle}
            </span>
            <span aria-hidden className="text-ink-muted transition-transform duration-200 group-open/menu:rotate-180">
              ▾
            </span>
          </summary>
          <div className="max-h-[60dvh] overflow-y-auto px-(--gutter) pt-1 pb-4">{list}</div>
        </details>
      </nav>
    </>
  )
}
