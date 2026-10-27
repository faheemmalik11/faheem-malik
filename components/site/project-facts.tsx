import type { ReactNode } from 'react'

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

function TechTokens({ items }: { items: string[] }) {
  const shown = items.slice(0, TECH_LIMIT)
  const more = items.length - shown.length
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Built with">
      {shown.map((tech) => (
        <li
          key={tech}
          className="rounded-[3px] border border-line-strong px-2 py-0.5 font-mono text-[11.5px] leading-[1.4] text-ink"
        >
          {tech}
        </li>
      ))}
      {more > 0 ? <li className="font-mono text-[11.5px] text-ink-subtle">+{more} more</li> : null}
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
  if (project.techStack?.length) rows.push({ label: 'Built with', value: <TechTokens items={project.techStack} /> })
  if (!rows.length) return null

  return (
    <dl className="mt-8 border-t border-line">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[8rem_1fr] gap-x-4 border-b border-line py-2.5">
          <dt className="label self-center">{row.label}</dt>
          <dd className="meta text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
