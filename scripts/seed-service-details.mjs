import { createClient } from '@sanity/client'
import { randomUUID } from 'node:crypto'
import details from './service-details.json' with { type: 'json' }

const write = process.argv.includes('--write')
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2025-01-01',
  token: process.env.SANITY_WRITE_TOKEN,
  useCdn: false,
})

const normalise = (title) => title.trim().toLowerCase()
const slugify = (title) =>
  title.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const withKeys = (points) => points.map((point) => ({ _type: 'servicePoint', _key: randomUUID().slice(0, 12), ...point }))

const byTitle = new Map(Object.entries(details).map(([title, content]) => [normalise(title), content]))
const services = await client.fetch(`*[_type == "service"]{ _id, title, slug }`)

for (const service of services) {
  const content = byTitle.get(normalise(service.title))
  if (!content) {
    console.log(`skipped (no copy written for it): ${service.title}`)
    continue
  }
  const fields = {
    painPoints: withKeys(content.painPoints),
    fixes: withKeys(content.fixes),
    risks: withKeys(content.risks),
    ...(service.slug?.current ? {} : { slug: { _type: 'slug', current: slugify(service.title) } }),
  }
  console.log(`${write ? 'updating' : 'would update'}: ${service.title}`)
  if (write) await client.patch(service._id).set(fields).commit()
}

if (!write) console.log('\nDry run. Add --write to save these changes to Sanity.')
