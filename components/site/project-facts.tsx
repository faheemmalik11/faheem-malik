import type { ReactNode } from 'react'

import { skillIconPath } from '@/lib/skill-icons'
import type { ProjectCard } from '@/sanity/lib/types'

const TECH_LIMIT = 6
const CONTRIBUTION_ITEMS = 3

/** The part of a role that says what was built: "Lead: a, b, c" becomes "A, b, c". */
export function contributionOf(role?: string) {
  if (!role) return null
  const afterTitle = role.includes(':') ? role.slice(role.indexOf(':') + 1) : role
  const items = afterTitle
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, CONTRIBUTION_ITEMS)
  if (!items.length) return null
  const text = items.join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Tools as separate names: entries pasted as "Next.js, NestJS," become one name each. */
export function techList(techStack?: string[]) {
  return (techStack ?? []).flatMap((entry) => entry.split(',')).map((name) => name.trim()).filter(Boolean)
}

export function TechTokens({ items, limit = TECH_LIMIT }: { items: string[]; limit?: number }) {
  const shown = items.slice(0, limit)
  const more = items.length - shown.length
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Built with">
      {shown.map((tech) => {
        const icon = skillIconPath(tech)
        return (
          <li
            key={tech}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-line-strong px-2 py-0.5 font-mono text-caption leading-[1.4] text-ink"
          >
            {icon ? (
              <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-3 shrink-0 text-ink-subtle">
                <path d={icon} />
              </svg>
            ) : null}
            {tech}
          </li>
        )
      })}
      {more > 0 ? <li className="font-mono text-caption text-ink-muted">+{more} more</li> : null}
    </ul>
  )
}

/** The ruled fact list under a project's summary. Absent fields produce no row. */
export function ProjectFacts({ project }: { project: ProjectCard }) {
  const year = project.completedAt ? new Date(project.completedAt).getUTCFullYear() : null
  const contribution = contributionOf(project.role)
  const rows: Array<{ label: string; value: ReactNode }> = []
  if (year && !Number.isNaN(year)) rows.push({ label: 'Year', value: String(year) })
  if (contribution) rows.push({ label: 'My contribution', value: contribution })
  if (techList(project.techStack).length) rows.push({ label: 'Built with', value: <TechTokens items={techList(project.techStack)} /> })
  if (!rows.length) return null

  return (
    <dl className="mt-8 border-t border-line">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[8rem_1fr] gap-x-4 border-b border-line py-2.5">
          <dt className="label">{row.label}</dt>
          <dd className="text-small text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
