import type { SocialLink } from '@/sanity/lib/types'

const platformLabels: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  medium: 'Medium',
  twitter: 'X',
  upwork: 'Upwork',
  dribbble: 'Dribbble',
  behance: 'Behance',
  youtube: 'YouTube',
  email: 'Email',
}

/** The author's own label wins; otherwise the platform's proper name, never its raw key. */
export function socialLinkLabel(link: SocialLink) {
  return link.label ?? platformLabels[link.platform] ?? link.platform
}
