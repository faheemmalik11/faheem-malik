// The skills shown in the home page orbit, innermost first. A curated subset of the visible
// Sanity skills, matched by name; a name that is no longer published simply drops out.
export const skillRings = [
  {
    key: 'inner',
    label: 'Banking, documents and AI',
    names: ['Open Banking APIs', 'AI Document Processing', 'OpenAI API', 'Webhooks & Third-Party APIs'],
  },
  {
    key: 'middle',
    label: 'Application',
    names: ['TypeScript', 'Next.js', 'React', 'Node.js', 'NestJS', 'Tailwind CSS'],
  },
  {
    key: 'outer',
    label: 'Data and infrastructure',
    names: ['PostgreSQL', 'Redis', 'Supabase', 'MongoDB', 'AWS', 'Cloudflare', 'Docker', 'Git & GitHub'],
  },
] as const

export function orbitSkillNames(published: string[]): string[] {
  const available = new Set(published)
  return skillRings.flatMap((ring) => ring.names.filter((name) => available.has(name)))
}
