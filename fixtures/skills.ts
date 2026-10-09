import type { Skill } from '@/sanity/lib/types'

// Supporting information only, grouped by category. The content model has no
// proficiency field by design, so there is nothing to score here.
export const devSkills: Skill[] = [
  { _id: 'dev-skill-ts', name: 'TypeScript', category: 'backend' },
  { _id: 'dev-skill-go', name: 'Go', category: 'backend' },
  { _id: 'dev-skill-python', name: 'Python', category: 'backend' },
  { _id: 'dev-skill-node', name: 'Node.js', category: 'backend' },
  { _id: 'dev-skill-postgres', name: 'PostgreSQL', category: 'database' },
  { _id: 'dev-skill-redis', name: 'Redis', category: 'database' },
  { _id: 'dev-skill-sqlite', name: 'SQLite', category: 'database' },
  { _id: 'dev-skill-docker', name: 'Docker', category: 'devops' },
  { _id: 'dev-skill-terraform', name: 'Terraform', category: 'devops' },
  { _id: 'dev-skill-grafana', name: 'Grafana', category: 'devops' },
  { _id: 'dev-skill-react', name: 'React', category: 'frontend' },
  { _id: 'dev-skill-rn', name: 'React Native', category: 'mobile' },
]
