import { TypedName } from '@/components/site/typed-name'

// The logo is the name, typed out in a terminal face (see TypedName).
export function BrandMark({ name }: { name: string }) {
  return (
    <span className="brand">
      <TypedName name={name} />
    </span>
  )
}
